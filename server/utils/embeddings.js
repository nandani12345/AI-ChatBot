// utils/embeddings.js
import { GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';

export const getEmbeddings = () => {
  return new GoogleGenerativeAIEmbeddings({
    model: "embedding-001",
  });
};