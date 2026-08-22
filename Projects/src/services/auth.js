const jwt = require('jsonwebtoken')
const {SECRET_KEY} = require('./config')

function createUserToken(user) {
    const payload = {
        username: user.username,
        id: user._id,
        email: user.email
    }
    const token = jwt.sign(payload, SECRET_KEY, {expiresIn: '7d'});

    return token;
}

function validateUser(token){
    const payload = jwt.verify(token, SECRET_KEY);
    if(!payload){
        throw new Error("Token expired!")
    }
    return payload;
}

module.exports = {createUserToken, validateUser};