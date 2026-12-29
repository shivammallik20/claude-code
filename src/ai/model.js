import { ChatOpenAI } from "@langchain/openai"

function createModel(apiKey){
    const model = new ChatOpenAI({
        apiKey : apiKey,
        model : "command-a-plus-05-2026",
        configuration:{
            baseURL:"https://api.cohere.ai/compatibility/v1"

        }
    })
    return model
}
export default createModel 