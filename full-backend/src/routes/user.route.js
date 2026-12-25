import {Router} from "express";
import { registerUser, loginUser, logoutUser, refreshAccessToken } from "../controllers/user.controller.js"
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



export default router;