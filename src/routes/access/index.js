'use strict'
import { Router } from "express"
import accessController from "../../controllers/accessController.js";

const router = Router();

router.post('/shop/signup', accessController.signUp)

export default router