// utils/readFile.js
import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf';

export const readPdf = async (filePath) => {
  const loader = new PDFLoader(filePath);
  const docs = await loader.load();
  return docs.map(doc => doc.pageContent).join('\n\n');
};