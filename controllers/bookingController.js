const stripe = require('stripe')(process.env.STIPE_SECRETE_KET);

const Tour = require('../models/tourModel');
const AppError = require('../utilities/appError');
const Booking = require('../models/bookingModel');
const APIFeatures = require('../utilities/APIFeatures');
const catchAsync = require('../utilities/catchAsyncError');
const mongoose = require('mongoose');

exports.getCheckoutSession = catchAsync(async (req, res, next) => {
    // 1. get current book tour
    // there is a problem here, can't get the tour from DB
    const tour = await Tour.findOne({_id: new mongoose.Types.ObjectId(req.params.tourId)});
    console.log(req.params.tourId)
    console.log(tour)

    // 2. create checkout session
    const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        // this is in-secure bcs anyone who knows this structure can create a booking without paying
        success_url: `${req.protocol}://${req.get('host')}/?tour=${req.params.tourId}&user=${req.user.id}&price=${tour.price}`,
        cancel_url: `${req.protocol}://${req.get('host')}/tour/${tour.slug}`,
        customer_email: req.user.email,
        client_reference_id: req.params.tourID,
        line_items: [
            {
                name: `${tour.name} Tour`,
                description: tour.summary,
                images: [
                    `https://www.natours.dev/img/tours/${tour.imageCover}`
                ],
                amount: tour.price * 100,
                currency: 'usd',
                quantity: 1
            }
        ]
    })

    // 3. send to client
    res.status(200).json({
        status: 'success',
        session
    })
})

exports.createBookingCheckout = catchAsync(async (req, res, next) => {
    // all this is temporally bcs is insecure i.e making booking without paying
    const  { tour, user, price } = req.query;

    if (!tour && !user && !price) return next();

    await Booking.create({ tour, user, price });

    // the 'redirect' method make a request with the url pass into the method
    res.redirect(req.originalUrl.split('?')[0]);
})

// DO THE CRUD OPERATIONS FOR THE BOOKING
// THAT'S THE ONLY THIS LEFT