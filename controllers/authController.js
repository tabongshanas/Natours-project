const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const User = require('./../models/userModel');
const catchAsync = require('./../utilities/catchAsyncError');
const appError = require('./../utilities/appError');
const Email = require('./../utilities/email');

// function to create a JWT
const createJWT = async (id) => {
    return await jwt.sign({ id }, process.env.JWT_SECRET_STRING, {
        expiresIn: process.env.JWT_EXPIREIN
    })
}

exports.signup = catchAsync(async (req, res, next) => {
    const newUser = await User.create({
        name: req.body.name,
        email: req.body.email,
        role: req.body.role,
        photo: req.body.photo,
        password: req.body.password,
        confirmPassword: req.body.confirmPassword,
    })

    // if problem comes in thfuture of signing up, this code is the problem
    const url = `${req.protocol}://${req.get('host')}/me`;
    await new Email(newUser, url).sendWelcome();

    const token = await createJWT(newUser._id);

    const cookieOption = {
        maxAge: new Date(Date.now() + process.env.JWT_COOKIE_EXPIRES_IN * 24 * 60 * 60 * 1000),
        httpOnly: true
    }

    if (process.env.NODE_ENV === 'production') cookieOption.secure = true;

    res.cookie('jwt', token, cookieOption)

    // remove pwd from the output
    newUser.password = undefined;

    res.status(201).json({
        status: 'success',
        token,
        data: {
            user: newUser
        }
    })
})

exports.logout = (req, res) => {
    res.cookie('jwt', 'loggedout', {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true
    });

    res.status(200).json({ status: 'success' })
}

exports.login = catchAsync(async (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return next(new appError('Please provide your email and password', 400));
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password, user.password))) {
        return next(new appError('User not found in the database. Please try signing up', 401));
    }

    const loginData = await User.findOne({ email }).select('name email photo');

    const token = await createJWT(user._id);

    res.status(200).json({
        status: 'success',
        token,
        data: {
            loginData
        }
    })
})

exports.protect = catchAsync(async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies.jwt) {
        token = req.cookies.jwt
    }

    if (!token) {
        return next(new appError('You are not logged in! Please log in to get access.', 401))
    }
    
    const decoded = await jwt.verify(token, process.env.JWT_SECRET_STRING);
    const freshUser = await User.findById(decoded.id);

    // checking if the user still exist in the database
    if (!freshUser) {
        return next(new appError('The user belonging to this token dos no longer exist.', 401));
    }

    // chicking if the user has changed his/her pwd
    if (freshUser.changedPasswordAfter(decoded.iat)) {
        return next(new appError('User recently changed password! Please log in again', 401));
    }

    // ACCESS TO PROTECTED ROUTES
    req.user = freshUser;
    res.locals.user = freshUser;
    
    next();
})


// only for log in user, no error will occur
exports.isLoggedIn = async (req, res, next) => {
    try {
        if (req.cookies.jwt) {
            const decoded = await jwt.verify(req.cookies.jwt, process.env.JWT_SECRET_STRING);
            const freshUser = await User.findById(decoded.id);
            if (!freshUser) {
                return next();
            }
    
            if (freshUser.changedPasswordAfter(decoded.iat)) {
                return next();
            }
    
            // There is a login user
            res.locals.user = freshUser
            return next();
        }
    } catch (err) {
        return next();
    }

    next();
}

exports.restrictTo = (...roles) => {
    // roles is an array
    // console.log(roles);
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return next(new appError('You do not have permision to prform this operation', 403))
        }

        next();
    }

}

exports.forgotPassword = catchAsync(async (req, res, next) => {
    // 1. get user base on posted email
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
        return next(new appError('There is no user with this email address', 404))
    }

    // 2. genrate the random reset token
    const resetToken = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    // 3. send it to user's email
    
    try {
        const resetURL = `${req.protocol}://${req.get('host')}/api/v1/users/resetPassword/${resetToken}`;
        const message = `Forgot your password? Submit a PATCH request with your new password and passwordConfirm to: ${resetURL}\nIf you didn't forget your password, please ignore this email`;
  
        await new Email(user, resetURL).sendPasswordReset();

        res.status(200).json({
            status: 'success',
            message: 'Token sent to email'
        })

    } catch (err) {
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;
        await user.save({ validateBeforeSave: false });

        return next(new appError('There was an error sending the email. Try again later!', 500))
    }

})

exports.resetPassword = catchAsync(async (req, res, next) => {
    // 1. get user base on the token
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

    const user = await User.findOne({ 
        passwordResetToken: hashedToken, 
        passwordResetExpires: { $gt: Date.now() } 
    })

    // 2. if token has not expirea, and there is user, set new password
    if (!user) {
        return next(new appError('Token is invalid or has expired', 400))
    }

    user.password = req.body.password;
    user.confirmPassword = req.body.confirmPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.passwordChangedAt = Date.now();

    await user.save();

    // 3. update changedPasswordAt property for the user
    

    // 4. log the user in, send JWT
    const token = await createJWT(user._id)

    const cookieOption = {
        maxAge: new Date(Date.now() + process.env.JWT_COOKIE_EXPIRES_IN * 24 * 60 * 60 * 1000),
        httpOnly: true
    }

    if (process.env.NODE_ENV === 'production') cookieOption.secure = true;

    res.cookie('jwt', token, cookieOption)

    // remove pwd from the output
    user.password = undefined;

    res.status(200).json({
        status: 'success',
        token
    })
})

exports.updatePassword = catchAsync(async (req, res, next) => {
    // 1. get current user
    const user = await User.findById(req.user._id).select('+password');

    // 2. check if the pwd is correct
    if (!(await user.comparePassword(req.body.currentPassword, user.password))) {
        return next(new appError('The current password you provide is NOT correct', 401))
    }

    // 3. if supplied is correct, update user
    user.password = req.body.password;
    user.confirmPassword = req.body.confirmPassword;
    await user.save();
    // user.findByIdAndUpdate will NOT work here bcs validation do no run

    // 4. login the user
    const token = await createJWT(user._id)

    const cookieOption = {
        maxAge: new Date(Date.now() + process.env.JWT_COOKIE_EXPIRES_IN * 24 * 60 * 60 * 1000),
        httpOnly: true
    }

    if (process.env.NODE_ENV === 'production') cookieOption.secure = true;

    res.cookie('jwt', token, cookieOption)

    // remove pwd from the output
    user.password = undefined;

    res.status(200).json({
        status: 'success',
        token
    })
})
