import Document from "../models/documentModel.js"
import { parsePDF } from "../utils/pdfParser.js"
import { chunkByWords } from "../utils/chunks.js"
import { embedText } from "../utils/embedder.js"
import { storeEmbeddings } from "../utils/pinecone.js"

 const uploadDocument = async (req, res) => {
  try {
    const file = req.file
    if (!file) {
      return res.status(400).json({ message: "File not uploaded" })
    }

    // Step 1 - Save document with pending status
    const document = await Document.create({
      userId: req.user.id,
      fileName: file.originalname,
      fileSize: file.size,
      status: "pending",
      noOfChunks: 0
    })

    // Step 2 - Parse PDF
    const text = await parsePDF(file.buffer)
    console.log("Text length:", text.length)

    // Step 3 - Chunk text
    const chunks = chunkByWords(text)
    console.log("Chunks:", chunks.length)

    // Step 4 - Generate embeddings for all chunks
    const embeddings = await Promise.all(chunks.map(chunk => embedText(chunk)))
    console.log("Embeddings:", embeddings.length)

    // Step 5 - Store in Pinecone
    await storeEmbeddings(document._id.toString(), chunks, embeddings)

    // Step 6 - Update document status
    await Document.findByIdAndUpdate(document._id, {
      status: "completed",
      noOfChunks: chunks.length
    })

    return res.status(201).json({
      message: "Document uploaded and processed successfully",
      documentId: document._id,
      totalChunks: chunks.length
    })

  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

export default  uploadDocument;
export const getDocuments = async (req, res) => {
  try {
    const documents = await Document.find({ userId: req.user.id })
    return res.status(200).json(documents)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

export const deleteDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id)
    if (!document) {
      return res.status(404).json({ message: "Document not found" })
    }
    if (document.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: "Not authorized" })
    }
    await Document.findByIdAndDelete(req.params.id)
    return res.status(200).json({ message: "Document deleted successfully" })
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}