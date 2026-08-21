const crypto = require('crypto')
const User = require('../models/user')


async function handleUserSignup(req, res) {
    const {username, email, password } = req.body;

    if(!username || !email || !password) throw new Error("all fields required!");
    
    // hash password
    const hashedPassword = crypto.createHmac('sha256', crypto.randomBytes(16)).update(password).digest('hex');

    const isUserExist = await User.findOne({email});

    if(isUserExist){
        return res.status(400).json({message: "user already exist"});
    }
    const user = await User.create({username, email, password: hashedPassword});

    return res.status(201).json({
        message: "user created successfully",
        user: {
            username: user.username
        }
    })

}

module.exports = {handleUserSignup}