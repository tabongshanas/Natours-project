const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const multer = require('multer');
const sharp = require('sharp');

const User = require('./../models/userModel');
const catchAsync = require('./../utilities/catchAsyncError');
const appError = require('./../utilities/appError');
const sendEmail = require('./../utilities/email');

// const multerStorage = multer.diskStorage({
//     destination: (req, file, cb) => {
//         cb(null, 'public/img/users');
//     },
//     filename: (req, file, cb) => {
//         const ext = file.mimetype.split('/')[1];
//         cb(null, `user-${req.user.id}-${Date.now()}.${ext}`)
//     }
// });

const multerStorage = multer.memoryStorage();

const multerFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image')) {
        cb(null, true)
    } else {
        cb(new appError('Not an image! Please upload an image', 400), false);
    }
}

const upload = multer({
    storage: multerStorage,
    fileFilter: multerFilter
});

exports.uploadUserPhoto = upload.single('photo');

exports.resizeUserPhoto = catchAsync(async (req, res, next) => {
    if (!req.file) return next();

    req.file.filename = `user-${req.user.id}-${Date.now()}.jpeg`;

    await sharp(req.file.buffer)
        .resize(500, 500)
        .toFormat('jpeg')
        .jpeg({ quality: 90 })
        .toFile(`public/img/users/${req.file.filename}`);

    next();
})

// function to create a JWT
const createJWT = async (id) => {
    return await jwt.sign({ id }, process.env.JWT_SECRET_STRING, {
        expiresIn: process.env.JWT_EXPIREIN
    })
}

// use to filter data from the update user data
const filterObj = (obj, ...allowedFiled) => {
    const newObj = {};
    Object.keys(obj).forEach(el => {
        if (allowedFiled.includes(el)) newObj[el] = obj[el];
    });

    return newObj;
}

exports.getAllUser = async (req, res, next) => {
    const users = await User.find();

    res.status(200).json({
        status: 'success',
        result: users.length,
        data: {
            users
        }
    })
}

exports.getUser = async (req, res, next) => {
    res.status(200).json({
        status: 'success',
        data: "get a user"
    })
}

exports.createUser = async (req, res, next) => {
    res.status(200).json({
        status: 'success',
        data: "create user"
    })
}

exports.updateUser = async (req, res, next) => {
    res.status(200).json({
        status: 'success',
        data: "update user"
    })
}

exports.deleteUser = async (req, res, next) => {
    res.status(200).json({
        status: 'success',
        data: "delete user"
    })
}

exports.updateMe = catchAsync(async (req, res, next) => {
    // 1. create error if user POSTs password data
    if (req.body.password || req.body.passwordConfirm) {
        return next(new appError('This route is not for password update. Please user /updatePassword', 400))
    }

    // 2. update user doc
    const filteredBody = filterObj(req.body, 'name', 'email');
    if (req.file) filteredBody.photo = req.file.filename;

    const updateUser = await User.findByIdAndUpdate(req.user.id, filteredBody, {
        new: true,
        runValidators: true
    })

    res.status(200).json({
        status: 'success',
        data: {
            user: updateUser
        }
    })
})

exports.deleteMe = catchAsync(async (req, res, next) => {
    await User.findByIdAndUpdate(req.user.id, { active: false });

    res.status(204).json({
        status: 'success',
        data: null
    })
})