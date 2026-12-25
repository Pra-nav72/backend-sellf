import { ApiErrors } from "../utils/ApiErrors.js";
import { asyncHandlers } from "../utils/asyncHandlers.js";
import {User} from "../models/user.model.js"
import jwt from "jsonwebtoken";

export const authenticateUser = asyncHandlers(async (req, res, next) =>{
    try {
        // token may be in cookie(web application) or headers (Mobile application)
        const token = req.cookies?.accessToken || req.header("Authorization")?.split(" ")[1];
    
        if(!token) throw new ApiErrors(401, "Unauthorized request!");
    
        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    
        const user = await User.findById(decodedToken?._id).select("-password -refreshToken");
    
        if(!user) throw new ApiErrors(401, "Invalid access token!");
        
        req.user = user;
        next();
    } catch (error) {
        throw new ApiErrors(401, error?.message || "Invalid access token!")
    }
})