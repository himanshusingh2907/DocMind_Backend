import dotenv from "dotenv"
dotenv.config()

import { Pinecone } from "@pinecone-database/pinecone"

const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY })
const index = pc.index("docmind")

export const storeEmbeddings = async (documentId, chunks, embeddings) => {
  try {
    const vectors = chunks.map((chunk, i) => ({
      id: `${documentId}_chunk_${i}`,
      values: Array.from(embeddings[i]),
      metadata: { text: chunk, documentId }
    }))

    console.log("Vectors length:", vectors.length)
    console.log("Sample values length:", vectors[0]?.values?.length)

    await index.upsert(vectors)

    console.log("Upsert successful!")

  } catch (error) {
    console.error("Pinecone upsert error:", error)
    throw error
  }
}

export const queryEmbeddings = async (documentId, queryEmbedding, topK = 5) => {
  try {
    const results = await index.query({
      vector: queryEmbedding,
      topK,
      filter: { documentId },
      includeMetadata: true
    })

    return results.matches

  } catch (error) {
    console.error("Pinecone query error:", error)
    throw error
  }
}