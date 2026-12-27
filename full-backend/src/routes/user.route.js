import {Router} from "express";
import { 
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
    getWatchHistory 
} from "../controllers/user.controller.js"
import {upload} from "../middlewares/multer.middleware.js"
import { authenticateUser } from "../middlewares/auth.middleware.js";

const router = Router();


// Register User
router.route("/register").post(
    // Middleware for storing images from form data
    upload.fields([
        {
            name: "avatar",
            maxCount: 1
        },
        {
            name: "coverImage",
            maxCount: 1
        }
    ]),
    registerUser);

// Login User
router.route("/login").post(loginUser);

/*      SECURED ROUTES  */

// Logout User
router.route("/logout").post(authenticateUser, logoutUser)

// Refresh ACCESS TOKEN
router.route("/refresh-token").post(refreshAccessToken);

// Change current Password
router.route("/change-password").patch(authenticateUser, changeCurrentPassword)

// Get current user
router.route("/get-me").post(authenticateUser, getCurrentUser)

// Update User Account details
router.route("/update-account").patch(authenticateUser, updateAccountDetails)

// update User avatar
router.route("/avatar").patch(
    authenticateUser,
    upload.single("avatar"),
    updateUserAvatar
)

// update user Cover Image
router.route("/cover-image").patch(
    authenticateUser,
    upload.single("coverImage"),
    updateUserCoverImage
)

// check channel's profile
router.route("/channel/:username").get(authenticateUser, getUserChannelProfile)


// get Watch history
router.route("/watch-history").get(authenticateUser, getWatchHistory);

export default router;