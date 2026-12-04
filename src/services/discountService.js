import discountModel from "../models/discountModel.js";
import removeUndefindedObject, {
  convertIdToMongooseObjectId,
} from "../utils/index.js";
import updateNestedObjectParser from "../utils/index.js";
import DiscountRepository from "../models/repository/discountRepository.js";
import ProductRepository from "../models/repository/productRepository.js";
class DiscountService {
  static createDiscountCode = async ({
    name,
    description,
    type,
    code,
    value,
    startDate,
    endDate,
    maxUses,
    maxUsesPerUser,
    minOrderValue,
  }) => {
    if (new Date() > new Date(startDate)) {
      throw new BadRequestError("Start date must be in the future");
    }

    if (new Date(startDate) > new Date(endDate)) {
      throw new BadRequestError("Start date must be before end date");
    }

    const foundDiscount = await discountModel.findOne({ discount_code: code });

    if (foundDiscount) {
      throw new BadRequestError("Discount code already exists");
    }

    const newDiscount = await discountModel.create({
      discount_name: name,
      discount_description: description,
      discount_type: type,
      discount_code: code,
      discount_value: value,
      discount_start_date: startDate,
      discount_end_date: endDate,
      discount_max_uses: maxUses,
      discount_max_uses_per_user: maxUsesPerUser,
      discount_min_order_value: minOrderValue,
    });

    return newDiscount;
  };

  static updateDiscountCode = async (discountId, shopId, updateData) => {
    const foundDiscount = await discountModel
      .findById(convertIdToMongooseObjectId(discountId), shopId)
      .lean();

    if (!foundDiscount) {
      throw new NotFoundError("Discount code not found");
    }

    if (foundDiscount.discount_is_active) {
      throw new BadRequestError("Cannot update an active discount code");
    }

    if (updateData.startDate < new Date()) {
      throw new BadRequestError("Start date must be in the future");
    }

    const objectParams = removeUndefindedObject(updateData);
    return await DiscountRepository.updateDiscountById({
      discountId: foundDiscount._id,
      payload: updateNestedObjectParser(objectParams),
    });
  };

  static getAllDiscountsCodeWithProducts = async ({
    code,
    shopId,
    userId,
    limit,
    page,
  }) => {
    const foundDiscount = await discountModel.findOne({
      discount_code: code,
      discount_shop_id: convertIdToMongooseObjectId(shopId),
    });

    if (!foundDiscount) {
      throw new NotFoundError("Discount code not found");
    }

    let products;
    if (foundDiscount.discount_applies_to === "all") {
      products = await ProductRepository.findAllProducts({
        filter: {
          product_shop: convertIdToMongooseObjectId(shopId),
          isPublished: true,
        },
        limit: +limit,
        page: +page,
        select: [
          "product_name",
          "product_price",
          "product_thumb",
          "product_shop",
        ],
      });
    } else {
      products = await ProductRepository.findAllProducts({
        filter: {
          _id: { $in: foundDiscount.discount_product_ids },
          isPublished: true,
        },
        limit: +limit,
        page: +page,
        select: [
          "product_name",
          "product_price",
          "product_thumb",
          "product_shop",
        ],
      });
    }
  };

  static getAllDiscountCodesByShop = async ({ limit, page, shopId }) => {
    const discountCodes = await DiscountRepository.getAllDiscountCodesUnselect({
      limit: +limit,
      page: +page,
      filter: { discount_shop_id: convertIdToMongooseObjectId(shopId) },
      unslect: ["__v", "discount_shop_id"],
      model: discountModel,
    });
    return discountCodes;
  };

  static getDiscountAmount = async ({ code, shopId, userId, products }) => {
    const foundDiscount = await DiscountRepository.checkDiscountCodeExists({
      model: discountModel,
      filter: {
        discount_code: code,
        discount_shop_id: convertIdToMongooseObjectId(shopId),
      },
    });

    if (!foundDiscount) {
      throw new NotFoundError("Discount code not found");
    }

    const {
      discount_is_active,
      discount_max_uses,
      discount_max_uses_per_user,
      discount_users_used,
      discount_type,
      discount_value,
    } = foundDiscount;

    if (!discount_is_active) {
      throw new BadRequestError("Discount code is not active");
    }
    if (!discount_max_uses) {
      throw new BadRequestError("Discount code has reached its maximum uses");
    }

    if (
      new Date() < new Date(foundDiscount.discount_start_date) ||
      new Date() > new Date(foundDiscount.discount_end_date)
    ) {
      throw new BadRequestError("Discount code is not valid at this time");
    }

    let totalOrderValue = 0;
    if (foundDiscount.discount_min_order_value > 0) {
      totalOderValue = products.reduce(
        (total, product) =>
          total + product.product_price * product.product_quantity,
        0,
      );
      if (totalOrderValue < foundDiscount.discount_min_order_value) {
        throw new BadRequestError(
          `Order value must be at least ${foundDiscount.discount_min_order_value} to use this discount code`,
        );
      }
    }

    if (discount_max_uses_per_user > 0) {
      const userUsedDiscount = discount_users_used.find((user) =>
        user.user_id.equals(convertIdToMongooseObjectId(userId)),
      );
      if (
        !userUsedDiscount ||
        userUsedDiscount.used_count >= discount_max_uses_per_user
      ) {
        throw new BadRequestError(
          "You have reached the maximum uses for this discount code",
        );
      }
    }

    const discountAmount =
      discount_type === "percentage"
        ? (totalOrderValue * discount_value) / 100
        : discount_value;
    return {
      totalOrderValue,
      discountAmount,
      finalAmount: totalOrderValue - discountAmount,
    };
  };

  static deleteDiscountCode = async (discountId, shopId) => {
    const deletedDiscount = await discountModel.findOneAndDelete({
      _id: convertIdToMongooseObjectId(discountId),
      discount_shop_id: convertIdToMongooseObjectId(shopId),
    });
    return deletedDiscount;
  };

  static async cancelDiscountCode({ code, shopId, userId }) {
    const foundDiscount = await discountModel.findOne({
      discount_code: code,
      discount_shop_id: convertIdToMongooseObjectId(shopId),
    });
    if (!foundDiscount) {
      throw new NotFoundError("Discount code not found");
    }

    const result = await discountModel.findByIdAndUpdate(
      foundDiscount._id,
      {
        $pull: {
          discount_users_used: { user_id: convertIdToMongooseObjectId(userId) },
        },
        $inc: {
          discount_max_uses: 1,
          discount_uses_count: -1,
        },
      },
      { new: true },
    );

    return result;
  }
}

export default DiscountService;
