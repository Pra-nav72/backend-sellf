const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username:{
        type: String,
        required: [true,"username is required!"]
    },
    email:{
        type: String,
        required: [true, "email is required!"],
        unique: [true, "email already exist"]
    },
    password:{
        type: String,
        required: [true, "password is required"]
    },
    salt:{
        type: String
    }
}, {timestamps: true});

const User = mongoose.model("user", userSchema);

module.exports = User;