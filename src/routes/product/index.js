import { Router } from "express"
import { asyncHandler } from "../../helpers/asyncHandler.js";
import { authenticationV2 } from "../../auth/authUtils.js";
import productController from "../../controllers/productController.js";

const router = Router();

router.get('/search/:keySearch', asyncHandler(productController.searchProducts))


// authentication
router.use(authenticationV2)

//
router.post('/', asyncHandler(productController.createProduct))
router.patch('/:productId', asyncHandler(productController.updateProduct))

router.post('/publish/:id', asyncHandler(productController.publishProductForShop))
router.post('/unpublish/:id', asyncHandler(productController.unPublishProductForShop))


//query
router.get('/drafts/all', asyncHandler(productController.findAllDraftsForShop))
router.get('/published/all', asyncHandler(productController.findAllPublishedForShop))




export default router