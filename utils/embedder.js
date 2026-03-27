import dotenv from "dotenv";
dotenv.config();

import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

const EMBEDDING_MODEL_CODE = "gemini-embedding-001"

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms))

const parseRetryDelayMsFromErrorDetails = (err) => {
  const details = err?.errorDetails
  if (!Array.isArray(details)) return null

  // For HTTP 429, Google may include google.rpc.RetryInfo in `errorDetails`.
  const retryInfo = details.find(d => {
    const type = d?.["@type"]
    return typeof type === "string" && type.includes("google.rpc.RetryInfo")
  })

  const rawRetryDelay =
    retryInfo?.metadata?.retryDelay ??
    retryInfo?.metadata?.["retryDelay"] ??
    retryInfo?.retryDelay

  if (rawRetryDelay == null) return null

  const raw = String(rawRetryDelay).trim().toLowerCase()
  // Common formats: "53s", "1200ms"
  const match = raw.match(/^(\d+(?:\.\d+)?)(ms|s)?$/)
  if (!match) return null

  const value = Number(match[1])
  const unit = match[2] ?? "s"
  const unitMs = unit === "ms" ? 1 : 1000

  if (!Number.isFinite(value)) return null
  return Math.max(0, Math.ceil(value * unitMs))
}

async function withGeminiRetry(fn, { modelCode, maxRetries = 3, baseDelayMs = 1000 }) {
  let attempt = 0

  // total attempts = 1 (initial) + maxRetries
  while (true) {
    try {
      return await fn()
    } catch (err) {
      const status = err?.status

      if (status === 404) {
        throw new Error(`Gemini model '${modelCode}' is unavailable (404 Not Found).`)
      }

      if (status !== 429 || attempt >= maxRetries) {
        throw err
      }

      const suggestedMs = parseRetryDelayMsFromErrorDetails(err) ?? baseDelayMs * 2 ** attempt
      console.warn(
        `Gemini 429 rate limit: retrying in ${suggestedMs}ms (attempt ${attempt + 1}/${maxRetries})`
      )
      await delay(suggestedMs)
      attempt++
    }
  }
}

export const embedText = async (text) => {
  await delay(2000) // 2 second wait — rate limit se bachne ke liye
  const model = genAI.getGenerativeModel({ model: EMBEDDING_MODEL_CODE })

  return withGeminiRetry(() => model.embedContent(text), { modelCode: EMBEDDING_MODEL_CODE })
    .then(result => result.embedding.values.slice(0, 2048))
}

export default embedText