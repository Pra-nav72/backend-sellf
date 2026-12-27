import {asyncHandlers} from "../utils/asyncHandlers.js"
import { ApiErrors } from "../utils/ApiErrors.js"
import { User } from "../models/user.model.js"
import { uploadOnCloudinary } from "../utils/cloudinary.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {CookieOptions} from "../constants.js"
import jwt from "jsonwebtoken"
import mongoose from "mongoose"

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
    if([username, fullname, password, email].some(
        (field) => typeof field !== "string" || !field.trim()
    )){
        throw new ApiErrors(400, "all fields are required");
    }

    const normalizedUsername = username.trim().toLowerCase();
    const normalizedFullname = fullname.trim().toLowerCase();
    const normalizedEmail = email.trim().toLowerCase();

    // check if user exists either by username or email 
    const userExist = await User.findOne({
        $or: [{username: normalizedUsername}, {email: normalizedEmail}]
    });
    
    if(userExist) throw new ApiErrors(409, "username or email already exists");

    // handle images: we've named 'avatar' as filename in middleware route 
    const avatarLocalPath = req.files?.avatar?.[0]?.path;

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

    if(!avatar?.url) throw new ApiErrors(500, "Unable to upload avatar image");


    // create the database entry
    const newUser = await User.create({
        username: normalizedUsername,
        fullname: normalizedFullname,
        email: normalizedEmail,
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
            "user logged in successfully"
        )
    )

})

const logoutUser = asyncHandlers(async (req, res)=>{
    // for logout: remove refresh & access tokens from DB and Cookies

    // finding user using req.user added through middleware after verifying accessToken 
    await User.findByIdAndUpdate(
        req.user._id, 
        {$unset: {refreshToken: 1}}
    )

    // remove tokens from the cookie
    return res.status(200)
    .clearCookie("accessToken", CookieOptions)
    .clearCookie("refreshToken", CookieOptions)
    .json(new ApiResponse(200, {}, "User logged out successfully!"))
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
            throw new ApiErrors(401, "Refresh token is expired or used!")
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

const changeCurrentPassword = asyncHandlers(async(req, res)=>{
    const {oldPassword, newPassword} = req.body;
    if(typeof oldPassword !== "string" || !oldPassword ||
        typeof newPassword !== "string" || !newPassword){
        throw new ApiErrors(400, "Old and new passwords are required!");
    }

    const user = await User.findById(req.user?._id)
    if(!user) throw new ApiErrors(404, "User not found!");

    const isPasswordValid = await user.isPasswordCorrect(oldPassword)
    if(!isPasswordValid) throw new ApiErrors(400, "Invalid old password!");

    user.password = newPassword
    await user.save()

    return res.status(200).json(new ApiResponse(200, {}, "Password changed successfully!"))
})

const getCurrentUser = asyncHandlers(async(req, res)=>{
    return res.status(200)
    .json(new ApiResponse(200, 
        req.user, 
        "current user fetched successfully")
    )
})

const updateAccountDetails = asyncHandlers(async (req, res)=>{
    const {fullname, email} = req.body;
    if(fullname === undefined && email === undefined){
        throw new ApiErrors(400, "At least one field required!");
    }

    const updates = {};
    if(fullname !== undefined){
        if(typeof fullname !== "string" || !fullname.trim()){
            throw new ApiErrors(400, "Fullname cannot be empty!");
        }
        updates.fullname = fullname.trim().toLowerCase();
    }

    if(email !== undefined){
        if(typeof email !== "string" || !email.trim()){
            throw new ApiErrors(400, "Email cannot be empty!");
        }

        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await User.findOne({
            email: normalizedEmail,
            _id: {$ne: req.user._id}
        });
        if(existingUser){
            throw new ApiErrors(409, "Email already in use");
        }
        updates.email = normalizedEmail;
    }

    const updatedUser = await User.findByIdAndUpdate(
        req.user._id,
        {$set: updates},
        {new: true, runValidators: true}
    ).select("-password -refreshToken");

    if(!updatedUser) throw new ApiErrors(404, "User not found!");

    return res.status(200).json(new ApiResponse(
        200,
        {user: updatedUser},
        "Account details updated successfully!"
    ));
})

const updateUserAvatar = asyncHandlers(async (req, res)=>{
    const avatarLocalpath = req.file?.path;

    if(!avatarLocalpath) throw new ApiErrors(400, "Avatar image file is missing");

    const avatar = await uploadOnCloudinary(avatarLocalpath);

    if(!avatar?.url) throw new ApiErrors(500, "Unable to upload avatar image");

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {$set:{avatar: avatar.url}},
        {new: true}
    ).select("-password -refreshToken")

    if(!user) throw new ApiErrors(404, "User not found!");

    return res.status(200)
    .json(new ApiResponse(
        200,
        user,
        "User avatar image updated successfully!"
    ))
})

const updateUserCoverImage = asyncHandlers(async (req, res)=>{
    const coverImageLocalpath = req.file?.path;

    if(!coverImageLocalpath) throw new ApiErrors(400, "Cover image file is missing");

    const coverImage = await uploadOnCloudinary(coverImageLocalpath);

    if(!coverImage?.url) throw new ApiErrors(500, "Unable to upload cover image");

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {$set:{coverImage: coverImage.url}},
        {new: true}
    ).select("-password -refreshToken")

    if(!user) throw new ApiErrors(404, "User not found!");

    return res.status(200)
    .json(new ApiResponse(
        200,
        user,
        "User cover image updated successfully!"
    ))
})

const getUserChannelProfile = asyncHandlers(async(req, res)=>{
    // when user clicks on the channel profile, url paramenter appended with channel's username
    const {username} = req.params;

    if(!username?.trim()) throw new ApiErrors(400, "empty username parameters");

    // use aggregation pipeline to find the user using username and add extra fields to user such as total Subscriber Count, total channel it subscribed to, and if you are subscribed to this channel or not

    // TO UNDERSTAND this: go to './about.txt' at line 82
    const channel = await User.aggregate([
        {
            // all usernames stored in lower-case in DB
            $match: {username: username?.toLowerCase()}
        },
        {
            // find all the subscriber in Subscription collection/Model
            $lookup:{
                from: "subscriptions", // Subscription❌ ---> subscriptions✅
                // in DB, the collection name is in lowerCase with 's' at the end (plural)
                localField: "_id",
                foreignField: "channel", // all the docs which has 'channel'/user
                as: "subscribers"   // returns an ARRAY of objects
            }
        },
        {
            // find all the channels that 'username' has subscribed to in Subscription Model
            $lookup:{
                from: "subscriptions", // Subscription❌ ---> subscriptions✅
                localField: "_id",
                foreignField: "subscriber", // channels that I've subcribed
                as: "channelSubscribedTo"   // returns an ARRAY of objects
            }
        },
        {
            // add the extra fields(subscription details) to User model
            $addFields:{
                subscribersCount:{ $size: "$subscribers" }, // line 322
                channelsSubscribedToCount: { $size: "$channelSubscribedTo" }, // line 331
                // check if you are a subscriber of the channel or not.
                // if your _id(bcoz this is authenticated route) is in object subscribers
                isSubscribed: {
                    $cond:{
                        if:{$in: [req.user?._id, "$subscribers.subscriber"]}, // $in used with object/array
                        then: true,
                        else: false
                    }
                }
            }
        },
        {
            // project the requied fields as output
            $project:{
                fullname: 1,
                username: 1,
                subscribersCount: 1,
                channelsSubscribedToCount: 1,
                isSubscribed: 1,
                avatar: 1,
                coverImage: 1,
                email: 1,
            }
        }
    ])

    if(!channel?.length) throw new ApiErrors(404, "Channel does not exist!");

    // check channel value: 
    console.log(channel)// returns array

    return res.status(200)
    .json(new ApiResponse(
        200,
        channel[0],
        "User channel fetched successfully"
    ))
})

const getWatchHistory = asyncHandlers(async (req, res)=>{
    const user = await User.aggregate([
        {
            $match: {  // converting string to objectId(req.user._id)
                _id: new mongoose.Types.ObjectId(req.user._id)
            }
        },
        {
            $lookup:{
                from: "videos", // Video ---> videos in mongoDB collection
                localField: "watchHistory",
                foreignField: "_id",
                as: "watchHistory",
                // create a sub-pipeline for fetching video uploader details(Video modlel)
                pipeline: [ // owner field
                    {
                        $lookup:{
                            from: "users",
                            localField: "owner",
                            foreignField: "_id",
                            as: "owner",
                            pipeline: [ // only display certian uploader details not all
                                {
                                    $project:{
                                        fullname: 1,
                                        username: 1,
                                        avatar: 1,
                                        createdAt: 1,

                                    }
                                }
                            ]
                        }
                    },
                    {
                        // This is converting array into object for sending data to frontend to ease the implementation
                        // we override the 'owner' field (created 'as' in $lookup)
                        $addFields:{
                            owner:{
                                $first: "$owner" // first object from the array owner, line:399
                            }
                        }
                    }
                ]
            }
        }
    ])

    return res.status(200)
    .json(new ApiResponse(
        200,
        user[0].watchHistory,
        "Watch history fetched successfully"     
    ))
})

export {
    registerUser, 
    loginUser, 
    logoutUser, 
    refreshAccessToken, 
    changeCurrentPassword, 
    getCurrentUser,
    updateAccountDetails,
    updateUserAvatar,
    updateUserCoverImage,
    getUserChannelProfile,
    getWatchHistory,
}