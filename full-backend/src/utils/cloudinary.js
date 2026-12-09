// Here we take file which is on the server, we first store file to the server then 
// we'll upload it to the cloudinary: as production level practice


import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

// Configuration
cloudinary.config({ 
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
    api_key: process.env.CLOUDINARY_API_KEY, 
    api_secret: process.env.CLOUDINARY_API_SECRETS // Click 'View API Keys' above to copy your API secret
});

const uploadOnCloudinary = async (localFilePath) =>{
    try{
        if (!localFilePath) return null;
        
        // upload the file on cloudinary
        const uploadResult = await cloudinary.uploader.upload(localFilePath, {resource_type: "auto"});

        // file has been uploaded successfully
        console.log(`cloudinary uploaded Result: ${JSON.stringify(uploadResult, null, 2)}`);
        console.log(`\n url: ${uploadResult.url}`)

        // unlink or delete the images after uploading to cloudinary
        fs.unlinkSync(localFilePath);

        return uploadResult;
    }
    catch(error){
        fs.unlinkSync(localFilePath); // remove the locally save temp. file as operation got failed

        console.log(`unable to upload file on cloudinary: ${error}`)
    }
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