import { convertIdToMongooseObjectId } from "../utils/index.js";
import cartModel from "../models/cartModel.js";
class CartService {
  static addToCart = async ({ userId, product }) => {
    const foundCart = await cartModel.findOne({
      cart_userId: convertIdToMongooseObjectId(userId),
    });

    if (!foundCart) {
      return await CartService.createCart({ userId, product });
    }
    // có cart rồi nhưng cart chưa có sản phẩm nào
    if (!foundCart.cart_products.length) {
      foundCart.cart_products = [product];
      return await foundCart.save();
    }

    // có cart và sản phẩm trong cart rồi thì update quantity
    return await CartService.updateUserCartQuantity({ userId, product });
  };

  static createCart = async ({ userId, product }) => {
    const query = {
      cart_userId: convertIdToMongooseObjectId(userId),
      cart_state: "active",
    };

    const updateOrInsert = {
      $addToSet: {
        cart_products: product,
      },
      options: { upsert: true, new: true },
    };

    return await cartModel
      .findOneAndUpdate(query, updateOrInsert, options)
      .lean();
  };

  /**
   * updated_shop_order_ids: [{
   *   shopId: "shopId",
   *   item_products: [{
   *    productId: "productId",
   *    quantity: 2,
   *    old_quantity: 1,
   *       shop_id: "shopId",
   *    }]
   * }]
   * }]
   *  */

  static updateCart = async ({ userId, updated_shop_order_ids }) => {
    const foundCart = await cartModel.findOne({
      cart_userId: convertIdToMongooseObjectId(userId),
      cart_state: "active",
    });

    if (!foundCart) {
      throw new NotFoundError("Cart not found");
    }

    const { productId, quantity, old_quantity } = updated_shop_order_ids;

    if (quantity === 0) {
      // remove product from cart
      await CartService.deleteItemUserCart({ userId, productId });
    }

    return await CartService.updateUserCartQuantity({
      userId,
      product: { productId, quantity },
    });
  };

  static updateUserCartQuantity = async ({ userId, product }) => {
    const { productId, quantity } = product;
    const query = {
        cart_userId: convertIdToMongooseObjectId(userId),
        "cart_products.productId": convertIdToMongooseObjectId(productId),
        cart_state: "active",
      },
      updateOrInsert = {
        $inc: {
          "cart_products.$.quantity": quantity,
        },
      },
      options = { new: true, upsert: true };

    return await cartModel.findByIdAndUpdate(query, updateOrInsert, options);
  };

  static deleteItemUserCart = async ({ userId, productId }) => {
    const query = {
        cart_userId: convertIdToMongooseObjectId(userId),
        cart_state: "active",
      },
      update = {
        $pull: {
          cart_products: {
            productId: convertIdToMongooseObjectId(productId),
          },
        },
      };

    const deleteCartItem = await cartModel.updateOne(query, update, {
      new: true,
    });
    return deleteCartItem;
  };
}

export default CartService;
