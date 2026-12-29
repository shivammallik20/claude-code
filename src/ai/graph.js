import * as z from "zod"
import { StateGraph } from "@langchain/langgraph"
import createModel from "./model.js"
import { getApiKey } from "../utils/config.utils.js"
import toolsArray from "./tool.js"

const tools = toolsArray.reduce((acc, tool) => {
    acc[tool.name] = tool
    return acc
}, {})

async function LLM_NODE(state) {
    const apiKey = await getApiKey();
    const model = createModel(apiKey).bindTools(toolsArray);

    const response = await model.stream(state.messages)

    let AIMessageChunk = null
    for await (const chunk of response) {
        if (typeof chunk.content === "string") {
            process.stdout.write(chunk.content)
        }

        if (AIMessageChunk) {
            AIMessageChunk = AIMessageChunk.concat(chunk)
        } else {
            AIMessageChunk = chunk
        }
    }
    process.stdout.write("\n")

    return {
        messages: [...state.messages, AIMessageChunk]
    }
}

async function TOOL_NODE(state) {
    const lastMessage = state.messages[state.messages.length - 1];
    const tool_calls = lastMessage.tool_calls || [];

    const response = await Promise.all(tool_calls.map(async (tool_call) => {
        console.log(tool_call, tool_call.args)
        return await tools[tool_call.name].invoke(tool_call)
    }))
    return {
        messages: [...state.messages, ...response]
    }
}

const stateFormate = z.object({
    messages: z.array(z.any())
})

const graph = new StateGraph(stateFormate)
    .addNode("LLM", LLM_NODE)
    .addNode("TOOL", TOOL_NODE)
    .addEdge("__start__", "LLM")
    .addConditionalEdges("LLM", (state) => {
        const lastMessage = state.messages[state.messages.length - 1]
        if (lastMessage?.tool_calls?.length > 0) {
            return "TOOL"
        }
        return "__end__"
    })
    .addEdge("TOOL", "LLM")
    .compile()

export default graph
