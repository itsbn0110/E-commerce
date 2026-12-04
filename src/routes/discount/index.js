import { Router } from "express";
import { asyncHandler } from "../../helpers/asyncHandler.js";
import { authenticationV2 } from "../../auth/authUtils.js";
import discountController from "../../controllers/discountController.js";

const router = Router();

router.get(
  "/get-all-discount",
  asyncHandler(discountController.getAllDiscountCodesByShop),
);

router.get(
  "/get-all-discount-with-products",
  asyncHandler(discountController.getAllDiscountsCodeWithProducts),
);

router.get(
  "/get-discount-amount",
  asyncHandler(discountController.getDiscountAmount),
);

router.post(
  "/create-discount",
  asyncHandler(discountController.createDiscountCode),
);

router.put(
  "/update-discount/:discount_id",
  asyncHandler(discountController.updateDiscountCode),
);

router.delete(
  "/delete-discount/:discount_id",
  asyncHandler(discountController.deleteDiscountCode),
);

router.post(
  "/cancel-discount",
  asyncHandler(discountController.cancelDiscountCode),
);

// authentication
router.use(authenticationV2);

//

export default router;
