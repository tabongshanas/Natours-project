const User = require('../models/userModel');
const AppError = require('../utilities/appError');
const catchAsync = require('../utilities/catchAsyncError');
const Tour = require('./../models/tourModel');
const Booking = require('../models/bookingModel');

exports.getOverview = catchAsync(async (req, res, next) => {
    // 1. Get all tour data from collection
    const tours = await Tour.find();

    // 2. Build template

    // 3. render template

    res.status(200).render('overview', {
        title: 'All Tours',
        tours
    });
})

exports.getTours = catchAsync(async (req, res, next) => {
    // 1. Get the data, fot the requires tour (including reviews & guides)
    const tour = await Tour.findOne({ slug: req.params.slug }).populate({
        path: 'reviews',
        fields: 'review rating user'
    })
    // 2. Build template
    // Render template using data fron 1.

    if (!tour) {
        return next(new AppError('There is no tour with that name', 404))
    }

    res.status(200).render('tour', {
        title: `${tour.name} Tour`,
        tour
    });
})

exports.getLoginForm = (req, res) => {
    res.status(200).render('login', {
        title: 'Log into your account'
    })
}

exports.getSignupForm = (req, res) => {
    res.status(200).render('signup', {
        title: 'Sign into your account'
    })
}

exports.getTest = (req, res) => {
    res.status(200).render('test', {
        title: 'test into your account'
    })
}

exports.getAccount = (req, res) => {
    res.status(200).render('account', {
        title: 'Tour account'
    })
}

exports.updateUserData = catchAsync(async (req, res, next) => {
    const updatedUser = await User.findByIdAndUpdate(req.user.id, {
        name: req.body.name,
        email: req.body.email
    },
    {
        new: true,
        runValidators: true
    });

    res.status(200).render('account', {
        title: 'Tour account',
        user: updatedUser
    })
})

exports.getMyTours = catchAsync(async (req, res, next) => {
    // 1. find all bookings
    const booknings = await Booking.find({ user: req.user.id })

    // 2. find tours with the returned IDs
    const tourIDs = booknings.map((el) => el.tour);
    const tours = await Tour.find({ _id: { $in: tourIDs } });

    res.status(200).render('overview', {
        title: 'My tours',
        tours
    })
});