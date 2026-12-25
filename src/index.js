#!/usr/bin/env node
import {ensureConfigFile ,getApiKey} from "./utils/config.utils.js";
import {HumanMessage} from "langchain";
import graph from "./ai/graph.js"
import rl from "./utils/rl.utils.js"

await ensureConfigFile()
await getApiKey()

let messages = []


while(true){
    const userInput = await rl.question("Enter your Input:")

    const response = await graph.invoke({
        messages:[...messages,new HumanMessage(userInput)]
    })
    messages = response.messages
}