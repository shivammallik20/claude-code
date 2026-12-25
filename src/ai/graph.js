import * as z from "zod"
import {StateGraph} from "@langchain/langgarph"
import createModel from "../model.js"
import {getApiKey} from "../utils/config.utils.js"
import toolsArray from "./tool.js"

const tools = toolsArray.reduce((acc,tool)=>{
    acc[tool.name]=tool
    return acc
},{})

async function LLM_NODE(state){
    const apiKey = await getApiKey();
    const model = createModel(apiKey);

    const response = await model.invoke(state.messages)

    console.log(response)

    return{
        messages:[...state.messages,response]
    }
}

async function TOOL_NODE(state){
    const lastMessage = state.message[state.message.length-1]
    const tool_call = lastMessage.tool_call || []

    const response = await Promise.all(tool_call.map(async(tool_call)=>{
        console.log(tool_call,tool_call.args)
        return await tools[tool_call.name].invoke(tool_call)
    }))
    return {
        messages:[...state.message,...response]
    }
}

const stateFormate =z.object({
    messages:z.array(z.any())
})

const graph = new StateGraph(stateFormate)
  .addNode("LLM", LLM_NODE)
  .addEdge("TOOL", TOOL_NODE)
  .addEdge("__start__", "LLM")
  .addConditionalEdges("LLM",(state)=>{
    const lastMessage = state.messages[state.messages.length-1]
    if(lastMessage.tool_call.length>0){
        return "Tool"
    }
    return "__end__"
  })
  .addEdge("TOOL","LLM")
  .compile()

  export default graph