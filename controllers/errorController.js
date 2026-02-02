const AppError = require('./../utilities/appError');

const handleCastErrorDB = (err) => {
    const message = `Invalid ${err.path}: ${err.vaue}.`
    return new AppError(message, 400);
}

const handleDuplicateFieldsDB = (err) => {
    const value = err.errmsg.match(/([""])(\\?.)*?\1/)[0];
    const message = `Duplicate field values: ${value}. Please use another value`
    return new AppError(message, 400);
}

const handleValidationErrorDB = (err) => {
    const errors = Object.values(err.error).map(el => el.message);
    const message = `Invalide input data ${errors.join('. ')}`;
    return new AppError(message, 400);
}

const handleJWTErrorDB = () => {
    const message = `Invalide token. Please log in again`;
    return new AppError(message, 400);
}

const handleTokenExpiredError = () => new AppError('Your token has expired! Please log in again', 401)

const sendDevError = (err, req, res) => {
    if (req.originalUrl.startsWith('/api')) {
        res.status(err.statusCode).json({
            status: err.status,
            error: err,
            message: err.message,
            stack: err.stack
        });

    }

    console.log('ERROR 💥', err)

    // render webpage
    res.status(err.statusCode).render('error', {
        title: 'Something went wrong',
        msg: err.message
    })
    

}

const sendProdError = (err, req, res) => {
    if (req.originalUrl.startsWith('/api')){
        if (err.isOperqtional) {
            return res.status(err.statusCode).json({
                status: err.status,
                message: err.message
            });
        }

        return res.status(err.statusCode).render('error', {
            title: 'Something went wrong',
            msg: err.message
        })
    } 
    // render web page
    if (err.isOperqtional) {
        return res.status(err.statusCode).json({
            status: err.status,
            message: err.message
        });
        
    }

    // programming or unknow errors
    return res.status(err.statusCode).render('error', {
        title: 'Something went wrong',
        msg: 'Please try again later'
    })
        
    
}

module.exports = (err, req, res, next) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'fail';

    if (process.env.NODE_ENV === 'development') {
        sendDevError(err, req, res);

    } else if (process.env.NODE_ENV === 'production') {
        let error = { ...err }
        error.message = err.message;

        if (err.name === 'CastError') error = handleCastErrorDB(error)
        if (err.code === 1100) error = handleDuplicateFieldsDB(error)
        if (err.name === 'ValidationError') error = handleValidationErrorDB(error)
        if (err.name === 'JsonWebTokenError') error = handleJWTErrorDB()
        if (err.name === 'TokenExpiredError') error = handleTokenExpiredError()

        sendProdError(error, req, res);
    }

}