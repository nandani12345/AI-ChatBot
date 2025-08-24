// controllers/chatController.js
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getClient, searchVectors } from "../utils/qdrant.js";

export const chat = async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) return res.status(400).json({ error: "Query is required." });

    // Embed the query using Google's embedding model
    const embeddingModel = new GoogleGenerativeAIEmbeddings({
      model: "embedding-001",
    });
    const queryEmbedding = await embeddingModel.embedQuery(query);

    // Connect to Qdrant and search for relevant context
    const client = getClient();
    const collectionName = process.env.QDRANT_COLLECTION;

    const contexts = await searchVectors(
      client,
      collectionName,
      queryEmbedding,
      3
    );
    const combinedContext = contexts.join("\n\n");

    // Initialize Google Generative AI
    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

    // ✅ Use gemini-1.5-flash (works reliably with current API)
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Create prompt with context
    const prompt = `
Answer based on the context below.
If not found, say "I don't know based on the documents."

Context: ${combinedContext}
Question: ${query}
Answer:
    `.trim();

    // Generate response
    const result = await model.generateContent(prompt);
    const response = await result.response.text();

    // Send response
    res.json({ response });
  } catch (error) {
    console.error("Chat error:", error);
    res.status(500).json({ error: "Failed to generate response." });
  }
};
