const app = require('./app');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const PORT = process.env.PORT || 3000;

const DB = process.env.DB_STRING.replace('<PASSWORD>', process.env.DB_PASSWORD);

mongoose.connect(DB, {
    useNewUrlParser: true,
    useCreateIndex: true,
    useFindAndModify: false 
}).then(() => {
    console.log('Database has been connected...')
})

process.on('uncaughtException', (err, req, res) => {
    console.log('Your server has shut down...: '+ err.message);

    process.exit(1);

    // res.status(500).json({
    //     status: 'fail',
    //     message: "There was a problem with the server, please try AGAIN later!"
    // })
})

// app.listen(PORT, () => { 
//     console.log(`Listening on port ${PORT}...`)
// })