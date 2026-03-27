// import multer from "multer"
// import path from "path"

// const storage=multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, "uploads/");
//   },
//   filename: function (req, file, cb) {
//     const uniqueName = Date.now() + path.extname(file.originalname);
//     cb(null, uniqueName);
//   },
// });
// const upload = multer({ storage });

import multer from "multer"
const storage=multer.memoryStorage();


const filter=(req,file,cb)=>{
  if (file.mimetype === 'application/pdf') {
    cb(null,true);

  }
  else {
    cb(new Error("Only PDF files allowed"), false)
  }
}

const upload=multer({storage:storage,fileFilter:filter,limits: { fileSize: 10 * 1024 * 1024 }
})
export default upload;