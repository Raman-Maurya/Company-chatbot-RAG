import Groq from "groq-sdk";
import readline from 'node:readline/promises';
import dotenv from 'dotenv';
import { vectorStore } from "./prepare.js";
dotenv.config();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function chat(){  

    //user input7
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout})

    while(true){
        const question = await rl.question('You: ');

        if(question === 'bye'){
            r1.close();
            break;
        }

        //retrieval, 
        //we have provided embedding to our vector store so this fx can make the input vector then search the similar texts

       const relevantChunks = await vectorStore.similaritySearch(question, 3) //3 similar chunks dedo
        //console.log(relevantChunks);
       // make single string from all three chunks

       const context = relevantChunks.map(chunk => chunk.pageContent).join('\n\n');

        //now prepare system prompt for LLM
const SYSTEM_PROMPT = `You are a helpful assistant for question-answering tasks. 
Use the retrieved context below to answer the question clearly and concisely. 
Do not repeat information or give multiple versions of the same answer. 
If the context does not contain the answer, say "I don't know."`;


        const userQuery = `Question: ${question}
       Relevant context: ${context}
       Answer:`


 const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: 'system',
                    content: SYSTEM_PROMPT,
                },
                {
                    role: 'user',
                    content: userQuery,
                },
            ],
            model: 'llama-3.3-70b-versatile',
            n:1,
            
        });
        console.log(`Assistant: ${completion.choices[0].message.content}`);


    
    }
 rl.close();

// console.log(response.output_text);

}
chat();