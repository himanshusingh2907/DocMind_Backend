import express from "express"
import  upload from "../middlewares/multer.js";
import protect from "../middlewares/protect.js"
import uploadDocument from "../controllers/docController.js"

import { getDocuments, deleteDocument } from "../controllers/docController.js"
const docRouter = express.Router()

docRouter.post('/upload', protect, upload.single('pdf'), uploadDocument)
docRouter.get('/', protect, getDocuments)
docRouter.delete('/:id', protect, deleteDocument)

export default docRouter
