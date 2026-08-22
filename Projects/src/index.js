const express = require('express');
const cookieParser = require('cookie-parser')
const userRoute = require('./routes/user');
const path = require('path')
const {checkForAuthenticationCookie, requireAuthentication}  = require('./middlewares/authorization')

const app = express();

app.use(express.urlencoded({extended: false}));
app.use(express.json());
app.use(cookieParser());

// app.use(checkForAuthenticationCookie('token'));

// static file in public folder
const publicPath = path.join(__dirname, '../public');
app.use(express.static(publicPath));

app.get('/', checkForAuthenticationCookie('token'), (req, res)=>{
    res.sendFile(path.join(publicPath, 'home.html'))
})
app.get('/chat',checkForAuthenticationCookie('token'), requireAuthentication, (req, res)=>{
    res.sendFile(path.join(publicPath, 'chat.html'));
})

app.get('/user/signin', (req, res)=>{
    res.sendFile(path.join(publicPath, "signin.html"))
})
app.get('/user/signup', (req, res)=>{
    res.sendFile(path.join(publicPath, "signup.html"))
})
app.use('/user', userRoute)


module.exports = app;