const express = require('express');
const tourController = require('./../controllers/tourController');
const authController = require('./../controllers/authController');
const reviewController = require('./../controllers/reviewController');

const router = express.Router();

// this middleware would run if there is an id on the request else this middleware wounldn't run
router.param('id', (req, res, next, val) => {
    console.log(`Tour id is ${val}`);
    next();
})

router.route('/')
    .get(authController.protect, tourController.getAllTours)
    .post(tourController.checkBody, tourController.createTour)

router.route('/:id')
    .get(tourController.getTour)
    .patch(
        authController.protect,
        authController.restrictTo('admin', 'lead-guide'),
        tourController.uploadTourImages,
        tourController.resizeTourImages,
        tourController.updateTour
    )
    .delete(authController.protect, 
        authController.restrictTo('admin', 'lead-guide'), 
        tourController.deleteTour)

router.route('/:tourId/reviews')
    .post(authController.protect, 
        authController.restrictTo('user'), 
        reviewController.createReview)

router.route('/doc-stats').get(tourController.getTourStats);

module.exports = router;