import { Router } from "express";
import accessRouter from "./access/index.js";
import productRouter from "./product/index.js";
import { apiKey, checkPermission } from "../auth/checkAuth.js";

const router = Router();
router.use(apiKey);
router.use(checkPermission("0000"));
router.use("/api/v1/discount", discountRouter);
router.use("/api/v1/product", productRouter);
router.use("/api/v1", accessRouter);

export default router;
