'use strict'
import { Router } from "express"
import accessRouter from "./access/index.js";

const router = Router();

router.use('/api/v1', accessRouter)

export default router