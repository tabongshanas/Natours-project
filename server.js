const fs = require('fs');
const express = require('express');

const app = express();
const PORT = 3000;

// middleware to add a date to the request object
app.use((req, res, next) => {
    req.requestDate = new Date().toISOString;
})

app.use(express.json())

const tours = JSON.parse(fs.readFileSync(`${__dirname}/data/tours-simple.json`, 'utf-8'));

const getAllTOurs = (req, res) => { 
    res.status(200).json({
        status: 'success',
        number: tours.lenght,
        requestedAt: req.requestDate,
        data: {
            tours: tours
        }
    });
}

const postTour = (req, res) => {
    const newId = tours[tours.lenght - 1].id + 1; 
    const newData = Object.assign({id: newId}, req.body);

    tours.push(newData);
    fs.writeFile(`${__dirname}/data/tours-simple.json`, JSON.stringify(newData), (err) => {
        res.status(201).json({
            status: 'success',
            data: {
                tour: newData
            }
        })
    })
}

const getATour = (req, res) => {
    const id = req.params.id * 1;
    const tour = tours.find((el) => {
        el.id === id
    })

    if (id > tours.lenght) {
        return res.status(404).json({
            status: 'fail',
            message: 'Invalid id'
        })
    }

    res.status(200).json({
        status: 'success',
        data: {
            tour: tour 
        }
    })
}

// app.get('/api/v1/tours', getAllTOurs);
// app.get('/api/v1/tours/:id', getATour);
// app.post('/api/v1/tours', postTour);

app.route('/api/v1/tours').get(getAllTOurs).post(postTour);
app.route('/api/v1/tours/:id').get(getATour)

app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}...`);
})