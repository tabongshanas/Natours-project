const multer = require('multer');
const sharp = require('sharp');

const Tour = require('./../models/tourModel');
const AppError = require('./../utilities/appError');
const APIFeatures = require('./../utilities/APIFeatures');
const catchAsync = require('./../utilities/catchAsyncError');

const multerStorage = multer.memoryStorage();

const multerFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image')) {
        cb(null, true)
    } else {
        cb(new AppError('Not an image! Please upload an image', 400), false);
    }
}

const upload = multer({
    storage: multerStorage,
    fileFilter: multerFilter
});

exports.uploadTourImages = upload.fields([
    { name: 'imageCover', maxCount: 1 },
    { name: 'images', maxCount: 3 }
])

// many img with same name
// upload.array('images', 5)
// many img with diff name
// upload.fields(name: 'images', maxCount: 5)

exports.resizeTourImages = catchAsync(async (req, res, next) => {

    if (!req.files.imageCover || !req.files.images) return next();

    req.body.imageCover = `tour-${req.params.id}-${Date.now()}-cover.jpeg`
    await sharp(req.files.imageCover[0].buffer)
        .resize(2000, 1333)
        .toFormat('jpeg')
        .jpeg({ quality: 90 })
        .toFile(`public/img/tours/${req.body.imageCover}`);

    // IMAGES
    req.body.images = [];

    await Promise.all(
        req.files.images.map(async (file, i) => {
            const filename = `tour-${req.params.id}-${Date.now()}-${i + 1}.jpeg`;

            await sharp(file.buffer)
            .resize(2000, 1333)
            .toFormat('jpeg')
            .jpeg({ quality: 90 })
            .toFile(`public/img/tours/${filename}`);

            req.body.images.push(filename);
        })
    );

    next();
})

exports.checkBody = async (req, res, next) => {
    if (!req.body.name || !req.body.price) {
        return next(new AppError("Missing name or price", 400));
    }

    next();
}

exports.getAllTours = async (req, res, next) => {
   try {
                                                                 // add this filters later to the APIFeatures
        const tourAPI = new APIFeatures(Tour.find(), req.query).filter()// .sort().fields().paginate();
        
        const data = await tourAPI.query;

        res.status(200).json({
            status: 'success',
            results: data.length,
            data: {
                tours: data
            }
        })

   } catch (err) {
        res.status(404).json({
            status: 'fail',
            message: `Can not get all tours: ${err}`
        })
   }
}

exports.getTour = catchAsync(async (req, res, next) => {
    const data = await Tour.findById(req.params.id).populate('reviews');
    
    if (!data) {
        return next(new AppError(`No tour found with this ID`, 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            tours: data
        }
    })

    // The error is handled in the catchAsync function
})



exports.createTour = catchAsync(async (req, res) => {
    const data = await Tour.create(req.body);

    res.status(201).json({
        status: 'success',
        data: {
            tours: data 
        }
    })

    // The error is handled in the catchAsync function
})

exports.updateTour = async (req, res) => {
    try {
        const data = await Tour.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
            // the runvalidator is to run the schema when the data has been updated
        });

        res.status(200).json({
            status: "success",
            data: {
                tour: data
            }
        })


    } catch (err) {
        res.status(404).json({
            status: 'fail',
            message: `Can not update the tours: ${err}`
        })
    }
}

exports.deleteTour = async (req, res) => {
    try {
        await Tour.findByIdAndDelete(req.params.id);

        res.status(204).json({
            status: "success",
            data: {
                tour: null
            }
        })

    } catch (err) {
        res.status(404).json({
            status: 'fail',
            message: `Can not delete the tours: ${err}`
        })
    }
}

exports.getTourStats = async (req, res) => {
    try {
        const aggregateData = await Tour.aggregate([
            {
                $match: { ratingsAverage: { $gte: 4.5 } }
            },
            {$group: {
                    _id: {$month: '$startDate'},
                    numTourStac: { $sum: 1 },
                    numRatings: { $sum: '$ratingsQuantity' },
                    avgRatings: { $avg: '$ratingsAverage' },
                    numPrice: { $avg: '$price' },
                    minPrice: { $min: '$price' },
                    maxPrice: { $max: '$price' },
                }
            }
        ])

        res.status(200).json({
            status: "success",
            count: aggregateData.length,
            data: {
                tour: aggregateData
            }
        })

    } catch (err) {
        res.status(404).json({
            status: 'fail',
            message: `Error with the match aggregate: ${err}`
        })
    }
}
