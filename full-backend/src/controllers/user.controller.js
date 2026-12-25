import {asyncHandlers} from "../utils/asyncHandlers.js"
import { ApiErrors } from "../utils/ApiErrors.js"
import { User } from "../models/user.model.js"
import { uploadOnCloudinary } from "../utils/cloudinary.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {CookieOptions} from "../constants.js"
import jwt from "jsonwebtoken"

/*
    Access Token is short lived and Refresh Token is Long lived
    while coding 'FRONTEND' the programmer should handle, Expired Access Token error
    When the 401 request come with expire/invalid access token
    Then hit another 'api endpoint' like get-me/get-access-token etc along with refreshToken, after verifying it Access Token as well as refresh Token will be regenerated.
*/

// we may need to generate Access & Refresh Token multiple times
const generateAccessAndRefreshTokens = async (userId) => {
    try {
        const user = await User.findById(userId);

        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()

        console.log(accessToken, refreshToken)
        // we need to save the refreshToken in DB
        user.refreshToken = refreshToken;
        // to avoid validation check for other fields like password which is not modified here while saving
        await user.save({validateBeforeSave: false}); 

        return {accessToken, refreshToken}
    } catch (error) {
        throw new ApiErrors(500, error?.message || "Something went wrong while creating Access and Refresh Token!");
    }
}

const registerUser = asyncHandlers (async (req, res)=>{
    const {username, fullname, password, email} = req.body;

    // validations
    if(
        [
            username, fullname, password, email
        ].some((field)=>field?.trim() === "")
    ){
        throw new ApiErrors(400, "all fields are required");
    }


    // check if user exists either by username or email 
    const userExist = await User.findOne({$or: [{username}, {email}]});
    
    if(userExist) throw new ApiErrors(409, "username or email already exists");


    // study req.files
    console.log(req.files)

    // handle images: we've named 'avatar' as filename in middleware route 
    const avatarLocalPath = req.files?.avatar[0]?.path; // multer add 'file' in requests

    let coverImageLocalPath;
    // if coverImage is not uploaded by user, to solve 'undefined' or 'null' error
    if(req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length>0){
        coverImageLocalPath = req.files.coverImage[0].path;
    }

    if(!avatarLocalPath) throw new ApiErrors(400, "avatar file is required");
    if(!coverImageLocalPath) coverImageLocalPath="";

    // upload the images on cloudinary

    const avatar = await uploadOnCloudinary(avatarLocalPath);
    const coverImage = await uploadOnCloudinary(coverImageLocalPath);

    if(!avatar) throw new ApiErrors(400, "avatar file is required");


    // create the database entry
    const newUser = await User.create({
        username: username.toLowerCase(), 
        fullname: fullname.toLowerCase(), 
        email: email.toLowerCase(), 
        password, 
        avatar: avatar.url, 
        coverImage: coverImage?.url || "",
    });

    // check if user created by finding user and removing pass, and refreshToken to show data in frontend
    const user = await User.findById(newUser._id).select("-password -refreshToken");

    if(!user) throw new ApiErrors(500, "unable to register user, try again!");



    return res.status(201).json(
        new ApiResponse(201, user, "user registered successfully")
    )
})

const loginUser = asyncHandlers(async (req, res)=>{
    const {username, email, password} = req.body;

    // Validations
    if(!(username || email) || !password) throw new ApiErrors(400, "all fields are required");

    const user = await User.findOne({$or: [{username}, {email}]});

    if(!user) throw new ApiErrors(404, "user does not exist!");

    // User is mongoose model, that's why custom method can't be accessed by it. (user here is an instance of User found using credentials)
    const isPasswordValid = await user.isPasswordCorrect(password);

    if(!isPasswordValid) throw new ApiErrors(400, "Invalid user credentials!");

    const {accessToken, refreshToken} = await generateAccessAndRefreshTokens(user._id);

    // optional: 'user' here do not have refreshToken but it has password data
    const loggedInUser = await User.findById(user._id).select("-password -refreshToken");

    return res.status(200)
    .cookie("accessToken", accessToken, CookieOptions)
    .cookie("refreshToken", refreshToken, CookieOptions)
    .json(
        new ApiResponse(
            200, 
            // here tokens are send bcoz it may be handled by mobile based frontend
            {user: loggedInUser, accessToken, refreshToken}, 
            "user logged in succesfully"
        )
    )

})

const logoutUser = asyncHandlers(async (req, res)=>{
    // for logout: remove refresh & access tokens from DB and Cookies

    // finding user using req.user added through middleware after verifying accessToken 
    await User.findByIdAndUpdate(
        req.user._id, 
        {$set: {refreshToken: undefined}}, 
        {new: true}  // return the updated data instead of previous outdated/modified
    )

    // remove tokens from the cookie
    return res.status(200)
    .clearCookie("accessToken", CookieOptions)
    .clearCookie("refreshToken", CookieOptions)
    .json(new ApiResponse(200, {}, "User logged out succesfully!"))
})

const refreshAccessToken = asyncHandlers(async(req, res)=>{
    const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if(!incomingRefreshToken) throw new ApiErrors(401, "Unauthorized request!");

    try {
        const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET);
        
        const user = await User.findById(decodedToken?._id).select("-password");
    
        if(!user) throw new ApiErrors(401, "Invalid Access Token");
    
        // match incoming refresh token with DB refresh token
        if(incomingRefreshToken !== user?.refreshToken){
            throw new ApiErrors("Refresh Token is expired or used!")
        }
    
        // REgenerating the access & refresh token after access token expiration
        const {accessToken, refreshToken} = await generateAccessAndRefreshTokens(user._id);
        return res.status(200)
        .cookie("accessToken", accessToken, CookieOptions)
        .cookie("refreshToken", refreshToken, CookieOptions)
        .json( new ApiResponse (200,
            {accessToken, refreshToken},
            "Access Token refreshed!"
        ))
    } catch (error) {
        throw new ApiErrors(401, error?.message || "Something went Wrong while refreshing ACCESS TOKEN")
    }
})


export {registerUser, loginUser, logoutUser, refreshAccessToken}