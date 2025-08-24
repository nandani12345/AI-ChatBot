// utils/loader.js
import { Document } from 'langchain/document';
import { readPdf } from './readFile.js';

export const loadTextFromPDF = async (filePath) => {
  const text = await readPdf(filePath);
  return new Document({
    pageContent: text,
    metadata: { source: filePath }
  });
};

export const loadTextFromTextarea = (text) => {
  return new Document({
    pageContent: text,
    metadata: { source: 'textarea' }
  });
};