import {PDFLoader} from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
// import { OpenAIEmbeddings } from "@langchain/openai";
import { HuggingFaceInferenceEmbeddings } from "@langchain/community/embeddings/hf";
import { PineconeStore } from "@langchain/pinecone";
import { Pinecone as PineconeClient } from "@pinecone-database/pinecone";
import dotenv from "dotenv";
dotenv.config();


// const embeddings = new OpenAIEmbeddings({
//   model: "text-embedding-3-large"
// });

const embeddings = new HuggingFaceInferenceEmbeddings({
	apiKey: process.env.HF_API_TOKEN, 
    model: "sentence-transformers/all-MiniLM-L6-v2",
	
}
);


const pinecone = new PineconeClient();
const pineconeIndex = pinecone.Index(process.env.PINECONE_INDEX);

export const vectorStore = await PineconeStore.fromExistingIndex(embeddings, {
  pineconeIndex,
  maxConcurrency: 5,
});



export async function indexTheDocument(filePath) {
    const loader = new PDFLoader(filePath, {splitPages:false}); //without split pages it makes object for every page
    // loader.load() returns a Promise — await it so we log the resolved documents
    const doc = await loader.load(); //sigle object containing all data

    // console.log(doc[0]); //contains everything
    // console.log(doc[0].pageContent);
    
  //  console.log(docs.length);


const splitter = new RecursiveCharacterTextSplitter({
     chunkSize: 500,
     chunkOverlap: 100 })
const texts = await splitter.splitText(doc[0].pageContent)
    
const documents = texts.map((chunk)=>{
    return{
        pageContent: chunk,
        metadata: doc[0].metadata,
    };
})

await vectorStore.addDocuments(documents);
// console.log(texts.length);

}