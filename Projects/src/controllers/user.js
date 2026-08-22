const crypto = require('crypto');
const User = require('../models/user');
const {createUserToken, validateUser} = require('../services/auth')

async function handleUserSignup(req, res) {
    const {username, email, password } = req.body;

    if(!username || !email || !password) throw new Error("all fields required!");
    
    // salt: for password verification while login
    const salt = crypto.randomBytes(16).toString();
    // hash password
    const hashedPassword = crypto.createHmac('sha256', salt).update(password).digest('hex');

    const isUserExist = await User.findOne({email});

    if(isUserExist){
        return res.status(400).json({message: "user already exist"});
    }
    const user = await User.create({username, email, salt, password: hashedPassword});

    const token = createUserToken(user);
    return res.status(201).cookie('token', token).redirect('/')

}

async function handleUserSignin(req, res) {
    const {email, password} = req.body;

    if(!email || !password) throw new Error("all fields required!");
    
    // find user
    const user = await User.findOne({email});
    if(!user) {
        return res.status(404).json({
            message: "user do not exist"
        });
    }

    // create the hashed password and compare with the db user password
    const hashedPassword = crypto.createHmac("sha256", user.salt).update(password).digest('hex');

    if(hashedPassword !== user.password){
        return res.status(400).json({
            message: "wrong credentials!",
            password: password
        })
    }
    // password and email matched
    const token = createUserToken(user);
    return res.cookie("token", token).status(200).redirect('/');
}

function handleUserLogout(req, res) {
    return res.clearCookie('token').redirect('/user/signin');
}
module.exports = {handleUserSignup, handleUserSignin, handleUserLogout}