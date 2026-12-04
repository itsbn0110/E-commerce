import { BadRequestError } from "../core/errorResponse";
import DiscountService from "./discountService";
/**
 * {
 *  cartId: "cartId",
 *  userId: "userId",
 *  shop_order_ids: [
 *    {
 *      shopId,
 *      shop_discount: [discountId1, discountId2],
 *      item_products: [
 *      {
 *        productId: "productId",
 *        quantity: 2,
 *        price
 *      },
 *      {
 *        productId: "productId2",
 *        quantity: 1,
 *        price
 *      },
 *      ]
 *   },
 *
 *  ]
 *
 * }
 */
export default class CheckoutService {
  static async checkoutReview({ cartId, userId, shop_order_ids }) {
    const foundCart = await cartModel.findOne({
      _id: convertIdToMongooseObjectId(cartId),
      cart_userId: convertIdToMongooseObjectId(userId),
      cart_state: "active",
    });

    if (!foundCart) {
      throw new NotFoundError("Cart not found");
    }

    const checkout_order = {
        totalPrice: 0,
        feeShip: 0,
        totalDiscount: 0,
        totalPayment: 0,
      },
      shop_order_ids_new = [];

    // tinh tong bill
    for (let i = 0; i < shop_order_ids.length; i++) {
      const shop_order = shop_order_ids[i];
      const { shopId, item_products, shop_discounts } = shop_order;
      // check Product available
      const productFromServer =
        await ProductRepository.checkProductByServer(item_products);
      if (!productFromServer[0]) throw new BadRequestError("Order invalid");

      // tong tien don hang
      const checkoutPrice = productFromServer.reduce((total, product) => {
        return total + product.price * product.quantity;
      }, 0);

      // tong tien truoc khi xu li
      checkout_order.totalPrice += checkoutPrice;

      const itemCheckout = {
        shopId,
        shop_discounts,
        priceRaw: checkoutPrice,
        priceAfterDiscount: checkoutPrice,
        item_products: productFromServer,
      };

      if (shop_discounts && shop_discounts.length > 0) {
        const { totalOrderValue = 0, discountAmount = 0 } =
          await DiscountService.getDiscountAmount({
            code: shop_discounts[0],
            shopId,
            userId,
            products: productFromServer,
          });
        checkout_order.totalDiscount += discountAmount;
        if (discountAmount > 0) {
          itemCheckout.priceAfterDiscount = checkoutPrice - discountAmount;
        }
      }

      checkout_order.totalPayment += itemCheckout.priceAfterDiscount;

      shop_order_ids_new.push(itemCheckout);
    }

    return {
      shop_order_ids,
      shop_order_ids_new,
      checkout_order,
    };
  }

  static async orderByUser({
    shop_order_ids,
    cartId,
    userId,
    user_address = {},
    user_payment = {},
  }) {
    const { shop_order_ids_new, checkout_order } =
      await CheckoutService.checkoutReview({
        cartId,
        userId,
        shop_order_ids,
      });

    // check lai mot lan nua xem co vuot ton kho hay khong
    const products = shop_order_ids_new.flatMap(
      (shop_order) => shop_order.item_products,
    );

    for (let i = 0; i < products.length; i++) {
      const { productId, quantity } = products[i];
    }
  }
}
