import Chat from "../models/chatHistory.js"
import { embedText } from "../utils/embedder.js"
import { queryEmbeddings } from "../utils/pinecone.js"
import { generateAnswer } from "../utils/llm.js"



export const askQuestion = async (req, res) => {
  try {
    const { documentId, question } = req.body

    if (!documentId || !question) {
      return res.status(400).json({ message: "documentId and question are required" })
    }

    // Step 1 - Embed the question
    const questionEmbedding = await embedText(question)

    // Step 2 - Query Pinecone for similar chunks
    const matches = await queryEmbeddings(documentId, Array.from(questionEmbedding), 5)

    console.log("Matches found:", matches.length)

    // Step 3 - Build context from matches
    const retrievedContext = matches.map(match => match.metadata.text).join("\n\n")

    console.log("Context length:", retrievedContext.length)

    // Step 4 - Build prompt
   const prompt = `
You are a helpful assistant for document Q&A. Answer the question based on the context below.
If the question is casual or conversational (like greetings or acknowledgements), 
respond naturally without referring to the document.
If the question is about the document but answer is not in context, 
say "I don't have enough information in this document to answer this."

Context:
${retrievedContext}

Question: ${question}

Answer:
`

    // Step 5 - Generate answer
    const answer = await generateAnswer(prompt)

    // Step 6 - Save to MongoDB
    await Chat.create({
      userId: req.user.id,
      documentId,
      questions: [question],
      answer: [answer]
    })

    return res.status(200).json({ question, answer })

  } catch (error) {
    console.error("Chat error full:", error)
    return res.status(500).json({ message: error.message })
  }
}

export const getChatHistory = async (req, res) => {
  try {
    const chats = await Chat.find({
      userId: req.user.id,
      documentId: req.params.documentId
    }).sort({ createdAt: -1 })

    return res.status(200).json(chats)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}
