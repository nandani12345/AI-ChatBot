// utils/splitter.js
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';

export const splitDocuments = async (documents) => {
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
  });
  return await splitter.splitDocuments(documents);
};