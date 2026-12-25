// Here we take file which is on the server, we first store file to the server then 
// we'll upload it to the cloudinary: as production level practice


import { v2 as cloudinary } from "cloudinary";
import fs from "node:fs/promises";

// Configuration
cloudinary.config({ 
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
    api_key: process.env.CLOUDINARY_API_KEY, 
    api_secret: process.env.CLOUDINARY_API_SECRETS // Click 'View API Keys' above to copy your API secret
});

const uploadOnCloudinary = async (localFilePath) =>{
    if (!localFilePath) return null;

    let uploadResult;
    try {
        uploadResult = await cloudinary.uploader.upload(localFilePath, {resource_type: "auto"});
    } catch (error) {
        try {
            await fs.unlink(localFilePath);
        } catch (cleanupError) {
            if (cleanupError.code !== "ENOENT") {
                console.error("Unable to remove temporary upload:", cleanupError);
            }
        }
        throw error;
    }

    await fs.unlink(localFilePath);
    return uploadResult;
}

export {uploadOnCloudinary}






// async function () {

//     // Configuration
//     cloudinary.config({ 
//         cloud_name: 'xkag5ks4', 
//         api_key: '412812483672623', 
//         api_secret: '<your_api_secret>' // Click 'View API Keys' above to copy your API secret
//     });
// }