const mongoose = require("mongoose");
const User = require("./userModel");
// const slugify = require('slugify');

const tourSchema = new mongoose.Schema({
    name: {
        type: String,
        unique: true
    },
    description: {
        type: String,
        trim: true
    },
    slug: String,
    priceDiscount: {
        type: Number,
        validate: function(val) {
            return val < this.price
        },
        message: "Discount price ({VALUE}) should be below regular price"
    },
    summary: {
        type: String,
        trim: true,
        required: [true, 'A tour must have a description']
    },
    ratingsAverage: {
        type: Number,
        default: 3
    },
    ratingsQuantity: {
        type: Number
    },
    maxGroupSize: Number,
    images: [String],
    imageCover: String,
    startDates: [Date],
    duration: {},
    duration: Number,
    difficulty: String,
    price: Number,
    createdAt: {
        type: Date,
        default: Date.now(),
        select: false
    },
    startLocation: {
        type: {
            type: String,
            default: 'Point',
            enum: ['Point']
        },
        coordinate: [Number],
        address: String,
        description: String
    },
    locations: [
        {
            type: {
                type: String,
                default: 'Point',
                enum: ['Point']
            },
            coordinate: [Number],
            address: String,
            description: String,
            day: Number
        }
    ],
    guides: [
        {
            type: mongoose.Schema.ObjectId,
            ref: 'User'
        }
    ],
    reviews: [
        {
            type: mongoose.Schema.ObjectId,
            ref: 'user'
        }
    ]

}, {
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
})

tourSchema.virtual('durationWeeks').get(function() {
    return this.duration / 7;
});

// vitual populate
tourSchema.virtual('review', {
    ref: 'Review',
    foreignField: 'tour',
    localField: '_id'
});

tourSchema.pre('save', async function(next) {
    const guidesPromises = this.guides.map(async (id) => await User.findById(id));
    this.guides = await Promise.all(guidesPromises);
    next();
});

// query middleware
// tourSchema.pre('save', function(next) {
//     this.slug = slugify(this.name, { lower: true });
//     next();
// })

tourSchema.pre(/^find/, function(next) {
    this.find({ secretTour: { $ne: true } });

    this.start = Date.now();
    next();
})

tourSchema.post(/^find/, function(doc, next) {
    // console.log(`Query took ${Date.now() - this.start} milliseconds!`);
    next();
});

tourSchema.pre(/^find/, function(next) {
    this.populate({
        path: 'guides',
        select: '-__v -passwordChangedAt'
    });

    next();
})

tourSchema.pre('aggregate', function(next) {
    this.pipeline().unshift({ $match: { secretTour: { $ne: true } } });

    console.log(this.pipeline());
    next();
})

const Tour = mongoose.model('Tour', tourSchema);

module.exports = Tour;