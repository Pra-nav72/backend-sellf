import { ApiErrors } from "../utils/ApiErrors.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandlers } from "../utils/asyncHandlers.js"

const healthCheck = asyncHandlers(async (req, res)=>{
    return res.status(200).json(new ApiResponse(200, {}, "Everything is ok!"))
});

export {
    healthCheck
}