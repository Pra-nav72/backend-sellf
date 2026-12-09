import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN
}));

// data from body as json, unlimited data can crash server
app.use(express.json({limit: "12kb"}));

// data from url
app.use(express.urlencoded({extended: true, limit: "12kb"}));

// to store static files or images or icons on server
app.use(express.static("public"));

// to get or set cookies
app.use(cookieParser());




// import Routes
import userRouter from "./routes/user.route.js"



// implement Routes
app.use("/api/v1/users", userRouter);


export {app};