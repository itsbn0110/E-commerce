'use strict'

import mongoose from "mongoose"
import os from 'os'
const countConnect = () => {
    const numConnection = mongoose.connections.length
    console.log (`Number of connections: ${numConnection}`)
}

const _HEALTH_CHECK = 5000

const checkOverload = () => {
    setInterval(() => {
        const numConnection = mongoose.connections.length
        const numCores = os.cpus().length 
        const memoryUsage = process.memoryUsage().rss
        
        console.log (`Memory usage: ${memoryUsage/1024/1024} MB`)
        console.log (`Active connection: ${numConnection}`)
        
        const maxConnection = numCores * 4
        
        if (numConnection > maxConnection) {
            console.log(`Connection overload detetected!`)
            // notify.send (...)
        }
    }, _HEALTH_CHECK)
}

export {
    countConnect,
    checkOverload
}
