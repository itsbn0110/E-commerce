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
app.use (express.urlencoded({
    extend: true
})) 
instanceMongoDb
// checkOverload()

// init routes
app.use(router)



export default app

