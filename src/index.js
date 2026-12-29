#!/usr/bin/env node
import { ensureConfigFile ,getApiKey } from "./utils/config.utils.js";
import { HumanMessage,SystemMessage } from "langchain";
import graph from "./ai/graph.js"
import rl from "./utils/rl.utils.js"

await ensureConfigFile()
await getApiKey()

let messages = [
    new SystemMessage(`
        #Important to follow
        -Do  not try again id the user denies any action Until user ask you to do that again
        `)
]


while(true){
    const userInput = await rl.question("Enter your Input:")

    const response = await graph.invoke({
        messages:[...messages,new HumanMessage(userInput)]
    })
    messages = response.messages
}