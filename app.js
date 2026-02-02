const express = require('express');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');
const path = require('path');
const cookieParser = require('cookie-parser');
const axios = require("axios");
const cors = require('cors');

const tourRoutes = require('./routes/toursRoutes');
const userRoutes = require('./routes/userRountes');
const reviewRoutes = require('./routes/reviewRoutes');
const errorController = require('./controllers/errorController');
const viewRouter = require('./routes/viewRoute');
const bookingRounte = require('./routes/bookingRounte');

const app = express();

// setting pug
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

// serving static files
app.use(express.static(path.join(__dirname, 'public')));

// app.use(helmet({ contentSecurityPolicy: false }));

app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

app.use(cors({origin: '*'}));

// data sanitization against NoSQL query injection
app.use(mongoSanitize());

// Data sanitization against XSS
app.use(xss());

// prevent parameter pollution: allowing duplicate fileds
app.use(hpp({
    whitelist: [
        'duration', 'ratingsQuanty', 'ratingsAverage', 'maxGroupSize', 'difficulty', 'price'
    ]
}));

if (process.env.NODE_ENV === 'production') {
    app.use(morgan('dev')); 
}

// Test Middleware
app.use((req, res, next) => {
    req.requesTime = new Date().toISOString();
    // console.log(req.cookies)

    next();
})

// limiting the number of require
const limiter = rateLimit({
    max: 100,
    windowMs: 60 * 60 * 1000,
    message: 'Too many request from this IP, please try again in an hour'
})
app.use('/api', limiter);

app.use('/api/v1/tours', tourRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/reviews', reviewRoutes);
app.use('/api/v1/bookings', bookingRounte);

app.use('/', viewRouter);

app.use('/axios', express.static('node_modules/axios'));

app.all('*', (req, res, next) => {
    res.status(404).json({
        status: 'fail',
        message: `The route ${req.originalUrl} is not defined!`
    })
})

app.use(errorController);

app.listen(2003, () => { 
    console.log(`Listening on port 2003...`)
})

module.exports = app;
module.exports = axios;