import express from "express"
import { askQuestion, getChatHistory } from "../controllers/chatControllers.js"
import protect from "../middlewares/protect.js"

const router = express.Router()

router.post("/ask", protect, askQuestion)
router.get("/history/:documentId", protect, getChatHistory)

export default router