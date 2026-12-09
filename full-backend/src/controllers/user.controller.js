import {asyncHandlers} from "../utils/asyncHandlers.js"
import { ApiErrors } from "../utils/ApiErrors.js"
import { User } from "../models/user.model.js"
import { uploadOnCloudinary } from "../utils/cloudinary.js"
import {ApiResponse} from "../utils/ApiResponse.js"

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
    
    if(userExist) throw new ApiErrors(409, "user with username or email already exists");


    // study req.files
    console.log(req.files)

    // handle images 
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



export {registerUser}