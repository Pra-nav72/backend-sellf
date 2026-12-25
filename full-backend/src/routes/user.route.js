import {Router} from "express";
import { registerUser, loginUser, logoutUser, refreshAccessToken, changeCurrentPassword, getCurrentUser, updateAccountDetails, updateUserAvatar, updateUserCoverImage } from "../controllers/user.controller.js"
import {upload} from "../middlewares/multer.middlerware.js"
import { authenticateUser } from "../middlewares/auth.middleware.js";

const router = Router();


// Register User
router.route("/register").post(
    // middlerware for storing images from form data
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
router.route("/modify-details").patch(authenticateUser, updateAccountDetails)

// update User avatar
router.route("/change-avatar").patch(
    upload.single("avatar"),
    authenticateUser,
    updateUserAvatar
)

// update user Cover Image
router.route("/change-cover-image").patch(
    upload.single("coverImage"),
    authenticateUser,
    updateUserCoverImage
)

export default router;