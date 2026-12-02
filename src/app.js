import express from "express"
import morgan from "morgan"
import helmet from "helmet";
const app = express()
import instanceMongoDb from "./databases/init.mongo.js";
import { checkOverload } from "./helpers/checkConnect.js";
import router from "./routes/index.js";
// middlewares
app.use(morgan("dev"));
app.use(helmet());
app.use(express.json())
app.use(express.urlencoded({
    extended: true
}))
instanceMongoDb
// checkOverload()

// init routes
app.use(router)

app.use((req, res, next) => {
    const error = new Error('Not Found')
    error.status = 404
    next(error)
})

app.use((err, req, res, next) => {
    const statusCode = err.status || 500
    return res.status(statusCode).json({
        status: 'error',
        code: statusCode,
        message: err.message
    })
})



export default app

