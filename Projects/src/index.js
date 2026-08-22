const express = require('express');
const cookieParser = require('cookie-parser')
const userRoute = require('./routes/user');
const path = require('path')

const app = express();

app.use(express.urlencoded({extended: false}));
app.use(express.json());
app.use(cookieParser());

// static file in public folder
const publicPath = path.join(__dirname, '../public');
app.use(express.static(publicPath));

app.get('/', (req, res)=>{
    res.sendFile(path.join(publicPath, 'home.html'))
})
app.get('/chat', (req, res)=>{
    res.sendFile(path.join(publicPath, 'chat.html'));
})

app.use('/user', userRoute)


module.exports = app;