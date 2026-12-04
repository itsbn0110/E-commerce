import { getUnSelectData } from "../../utils/index.js";
import { clothing, furniture, electronic, product } from "../productModel.js";

class ProductRepository {
  static findAllDraftsForShop = async ({ query, limit, skip }) => {
    return await ProductRepository.queryProduct({ query, limit, skip });
  };

  static findAllPublishedForShop = async ({ query, limit, skip }) => {
    return await ProductRepository.queryProduct({ query, limit, skip });
  };

  static findAllProducts = async ({ limit, sort, page, filter, select }) => {
    const skip = limit * (page - 1);
    const sortBy = sort === "ctime" ? { _id: -1 } : { _id: 1 };
    const products = await product
      .find(filter)
      .select(getSelectData(select))
      .sort(sortBy)
      .limit(limit)
      .skip(skip);

    return products;
  };

  static findProduct = async ({ product_id, unSelect = [] }) => {
    return await product
      .findOne({ _id: Types.ObjectId(product_id) })
      .select(getUnSelectData(unSelect));
  };

  static updateProductById = async ({
    productId,
    payload,
    model,
    isNew = true,
  }) => {
    return await model.findByIdAndUpdate(productId, payload, {
      new: isNew,
    });
  };

  static publishProductForShop = async ({ product_shop, product_id }) => {
    const foundProduct = await product.findOne({
      product_shop: new Types.ObjectId(product_shop),
      _id: new Types.ObjectId(product_id),
    });
    if (!foundProduct) return null;
    foundProduct.isDraft = false;
    foundProduct.isPublished = true;

    const { modifiedCount } = await foundProduct.update(foundProduct);

    return modifiedCount;
  };

  static unPublishProductForShop = async ({ product_shop, product_id }) => {
    const foundProduct = await product.findOne({
      product_shop: new Types.ObjectId(product_shop),
      _id: new Types.ObjectId(product_id),
    });
    if (!foundProduct) return null;
    foundProduct.isDraft = true;
    foundProduct.isPublished = false;

    const { modifiedCount } = await foundProduct.update(foundProduct);

    return modifiedCount;
  };

  static searchProducts = async ({ keySearch }) => {
    const regexSearch = new RegExp(keySearch);
    const results = await product
      .find(
        { $text: { $search: regexSearch }, isPublished: true },
        { score: { $meta: "textScore" } },
      )
      .sort({ score: { $meta: "textScore" } })
      .lean();
    return results;
  };

  static queryProduct = async ({ query, limit, skip }) => {
    return product
      .find(query)
      .populate("product_shop", "name email -_id")
      .sort({ updateAt: -1 })
      .limit(limit)
      .skip(skip)
      .lean()
      .exec();
  };

  static checkProductByServer = async (products) => {
    return await Promise.all(
      products.map(async (product) => {
        const foundProduct = await product.findOne({
          _id: new Types.ObjectId(product.productId),
          product_shop: new Types.ObjectId(product.shopId),
        });
        if (foundProduct) {
          return {
            productId: foundProduct._id,
            quantity: product.quantity,
            price: foundProduct.product_price,
          };
        }
      }),
    );
  };
}

export default ProductRepository;
