import { SuccessResponse } from "../core/successResponse";

class CheckoutController {
  checkoutReview = async (req, res, next) => {
    new SuccessResponse({
      message: "Checkout Review Successed",
      metadata: await CheckoutService.checkoutReview({
        cartId: req.body.cart_id,
        userId: req.user.userId,
        shop_order_ids: req.body.shop_order_ids,
      }),
    }).send(res);
  };
}

export default new CheckoutController();
