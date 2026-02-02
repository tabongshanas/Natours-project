const express = require('express');

const viewController = require('./../controllers/viewsController');
const authController = require('./../controllers/authController');
const bookinController = require('./../controllers/bookingController');

const router = express.Router();

// This a middleware for all routes
// router.use(authController.isLoggedIn);

router.get('/', 
    bookinController.createBookingCheckout, 
    authController.isLoggedIn, 
    viewController.getOverview
);
router.get('/tour/:slug',authController.protect, viewController.getTours);
router.get('/login', authController.isLoggedIn, viewController.getLoginForm);
router.get('/logout', authController.isLoggedIn, authController.logout);
router.get('/signup', authController.isLoggedIn, viewController.getSignupForm);

router.get('/me', authController.protect, viewController.getAccount);
router.get('/my-tours', authController.protect, viewController.getMyTours);

router.post('/submit-user-data', 
    authController.protect, 
    viewController.updateUserData)

// is let to creste the update password route and controller

router.get('/test', viewController.getTest)

module.exports = router;