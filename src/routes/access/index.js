import { Router } from "express"
import accessController from "../../controllers/accessController.js";
import { asyncHandler } from "../../helpers/asyncHandler.js";
// import { authentication } from "../../auth/authUtils.js";
import { authenticationV2 } from "../../auth/authUtils.js";

const router = Router();

router.post('/shop/signup', asyncHandler(accessController.signUp))
router.post('/login', asyncHandler(accessController.login))

// authentication
// router.use(authentication)
router.use(authenticationV2)
router.post('/shop/logout', asyncHandler(accessController.logout))
// router.post('/shop/handleRefreshToken', asyncHandler(accessController.handleRefreshToken))
router.post('/shop/handleRefreshTokenV2', asyncHandler(accessController.handleRefreshTokenV2))



export default router