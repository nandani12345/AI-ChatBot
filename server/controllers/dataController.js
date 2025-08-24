// controllers/dataController.js
import { loadTextFromPDF, loadTextFromTextarea } from "../utils/loader.js";
import { splitDocuments } from "../utils/splitter.js";
import { getEmbeddings } from "../utils/embeddings.js";
import { getClient, createCollection, addVectors } from "../utils/qdrant.js";

/**
 * Wait until Qdrant is ready
 * @param {QdrantClient} client
 */
const waitUntilQdrantReady = async (client) => {
  let retries = 10;
  while (retries > 0) {
    try {
      await client.getCollections();
      console.log("✅ Qdrant is ready!");
      return;
    } catch (error) {
      retries--;
      console.log(`🟡 Waiting for Qdrant... (${retries} retries left)`);
      await new Promise((resolve) => setTimeout(resolve, 3000)); // Wait 3s
    }
  }
  throw new Error("Qdrant failed to start after 30 seconds");
};

export const uploadData = async (req, res) => {
  try {
    let documents = [];

    if (req.body.text) {
      documents.push(loadTextFromTextarea(req.body.text));
    } else if (req.file) {
      const doc = await loadTextFromPDF(req.file.path);
      documents.push(doc);
    } else {
      return res.status(400).json({ error: "No data provided." });
    }

    const chunks = await splitDocuments(documents);
    const texts = chunks.map((c) => c.pageContent);

    const embeddingModel = getEmbeddings();
    const embeddings = await embeddingModel.embedDocuments(texts);

    const client = getClient();
    const collectionName = process.env.QDRANT_COLLECTION;

    // ✅ Wait for Qdrant to be ready
    await waitUntilQdrantReady(client);

    // ✅ Now proceed
    await createCollection(client, collectionName);
    await addVectors(client, collectionName, texts, embeddings);

    res.json({ message: "✅ Data uploaded and indexed successfully!" });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ error: "Failed to process data." });
  }
};
