import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken"; 


const userSchema = new mongoose.Schema({
    username:{
        type: String,
        required: [true, "username is required"],
        unique: [true, "username must be unique"],
        lowercase: true,
        trim: true,
        index: true // if username is searched in db, then index=true
    },
    email:{
        type: String,
        required: [true, "email is required"],
        unique: [true, "email already used"],
        lowercase: true,
        trim: true,
    },
    fullname:{
        type: String,
        required: true,
        trim: true,
        index: true
    },
    avatar:{
        type: String, // cloudinary url where image stored
        required: true
    },
    coverImage:{
        type: String,  // cloudinary url
    },
    
    // array of objects which has Video.models.js id 
    watchHistory:[
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Video" // Video model
        }
    ],
    password:{
        type: String,
        required: [true, "Password is required"]
    },
    refreshToken:{
        type: String
    }
},{timestamps:true});

// I want to use pre before 'saving' data in db, so "save" as 1st arg
// ()=>{} avoid this callback arrow in pre, bcoz arrow func. do not consist 'this' means it do not have any context
// pre should must have the context of above userSchema.    

userSchema.pre("save", async function (){ // since pre is middleware

    // the password should be encrypted when 'password is modified' not any other property
    // if user update its username, email, or anything this should not run

    if(!this.isModified("password")) return;  // if password not modified next(): skip encryption
    this.password = await bcrypt.hash(this.password, 10);
})

// The password is now encrypted then how do we check if user entered correct password while logging in
// That's where, we use mongoose any feature that help us create/inject custom another method/function

userSchema.methods.isPasswordCorrect = async function (password){
    // bcrypt give a method compare  (String: user log in password, Hashed: encrypted password stored in DB)
    return await bcrypt.compare(password, this.password);
}

// Access Token Creation
userSchema.methods.generateAccessToken = function(){
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            username: this.username,
            fullname: this.fullname
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY
        }
    )
}

// Refresh Token Creation
userSchema.methods.generateRefreshToken = function(){
    return jwt.sign(
        {
            _id: this._id,
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY
        }
    )
}

export const User = mongoose.model("User", userSchema);