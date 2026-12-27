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
import userRouter from "./routes/user.routes.js";
import videoRouter from "./routes/video.routes.js";
import tweetRouter from "./routes/tweet.routes.js";
import subscriptionRouter from "./routes/subscription.routes.js";
import playlistRouter from "./routes/playlist.routes.js";
import likeRouter from "./routes/like.routes.js";
import commentRouter from "./routes/comment.routes.js";
import healthCheckRouter from "./routes/healthCheck.routes.js";
import dashboardRouter from "./routes/dashboard.routes.js";



// implement Routes
app.use("/api/v1/healthcheck", healthCheckRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/videos", videoRouter);
app.use("/api/v1/tweets", tweetRouter);
app.use("/api/v1/likes", likeRouter);
app.use("/api/v1/comments", commentRouter);
app.use("/api/v1/subscriptions", subscriptionRouter);
app.use("/api/v1/dashboards", dashboardRouter);
app.use("/api/v1/playlists", playlistRouter);

export {app};