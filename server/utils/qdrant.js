// utils/qdrant.js
import { QdrantClient } from '@qdrant/js-client-rest';

export const getClient = () => {
  return new QdrantClient({
    url: process.env.QDRANT_URL,
  });
};

export const createCollection = async (client, collectionName) => {
  try {
    await client.createCollection(collectionName, {
      vectors: {
        size: 768,
        distance: "Cosine",
      },
    });
    console.log(`✅ Collection '${collectionName}' created.`);
  } catch (error) {
    if (error.status === 409) {
      console.log(`🔁 Collection '${collectionName}' already exists. Skipping creation.`);
    } else {
      console.error('Failed to create collection:', error);
      throw error; // Re-throw unexpected errors
    }
  }
};

export const addVectors = async (client, collectionName, texts, embeddings) => {
  const points = texts.map((text, i) => ({
    id: Date.now() + i,
    vector: embeddings[i],
    payload: { content: text },
  }));

  try {
    await client.upsert(collectionName, { points });
    console.log(`✅ Added ${points.length} vectors to Qdrant.`);
  } catch (error) {
    console.error('Failed to upsert vectors:', error);
    throw error;
  }
};

export const searchVectors = async (client, collectionName, queryEmbedding, limit = 3) => {
  try {
    const results = await client.search(collectionName, {
      vector: queryEmbedding,
      limit,
    });
    return results.map(r => r.payload.content);
  } catch (error) {
    console.error('Search failed:', error);
    throw error;
  }
};