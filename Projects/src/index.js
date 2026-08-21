const express = require('express');
const cookieParser = require('cookie-parser')
const userRoute = require('./routes/user');

const app = express();

app.use(express.urlencoded({extended: false}));
app.use(express.json());
app.use(cookieParser());

app.get('/', (req, res)=>{
    res.send("home page")
})

app.use('/user', userRoute)


module.exports = app;