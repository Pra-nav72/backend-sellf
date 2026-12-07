import "dotenv/config";
import connectDB from "./db/index.js";
import { app } from "./app.js";

connectDB()
.then(()=>{
    app.listen(process.env.PORT || 8000, ()=>console.log(`server started at PORT : ${process.env.PORT}`));
})
.catch((err)=>console.log("Database connection Failed!! ", err));