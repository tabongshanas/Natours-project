class AppError extends Error {
    constructor (message, statusCOde) {
        super(message);

        this.statusCOde = statusCOde;
        this.status = `${statusCOde}`.startsWith('4') ? 'fail' : 'error';

        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = AppError;