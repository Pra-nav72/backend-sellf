import multer from "multer";
import crypto from "node:crypto";
import path from "node:path";

// copied from multer npm page: https://www.npmjs.com/package/multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./public/temp")
  },
  filename: function (req, file, cb) {
    cb(null, `${crypto.randomUUID()}${path.extname(file.originalname)}`)
  }
})

export const upload = multer({ storage })

// now we can use 'upload' as middleware
// e.g. app.get('/profile', upload.single('filename'), handleREQUEST)
// req.file is filename
// req.body will only holds text fields, if any exists

// upload.array('photos', 12) is an array of photos file