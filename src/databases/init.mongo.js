'use strict'
import mongoose from 'mongoose'
import config from '../configs/mongoConfig.js'
const connectionString =`mongodb://${config.host}:${config.port}/${config.name}`

console.log('connectionString', connectionString)

class Database {
    constructor(){
        this.connect()
    }

    // connect 
    connect(type ='mongodb') {
        if (1 === 1) {
            mongoose.set('debug',true)
            mongoose.set('debug', {color: true})
        }

        mongoose.connect(connectionString).then (_ => console.log('Connected MongoDb Successed'))
        .catch (err => console.log (`Error Connect`))
    }

    static getInstance() {
        if (!Database.instance) {
            Database.instance = new Database()
        }
        return Database.instance
    }

}

const instanceMongoDb = Database.getInstance()

export default instanceMongoDb
