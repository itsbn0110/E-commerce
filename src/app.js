import express from "express"
import morgan from "morgan"
import helmet from "helmet";
const app = express()

// middlewares
app.use(morgan("dev"));
app.use(helmet());




// init routes
app.get('/', (req, res, next) => {
    return res.status(200).json({
        message: 'hello world'
    })
})



export default app

