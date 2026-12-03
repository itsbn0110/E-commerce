import { getUnSelectData } from "../../utils";

class DiscountRepository {
  static updateDiscountById = async ({ discountId, payload, isNew = true }) => {
    return await discountModel.findByIdAndUpdate(discountId, payload, {
      new: isNew,
    });
  };

  static getAllDiscountCodesUnselect = async ({
    limit = 50,
    page = 1,
    sort = "ctime",
    filter = {},
    unslect = [],
    model,
  }) => {
    const skip = limit * (page - 1);
    const sortBy = sort === "ctime" ? { _id: -1 } : { _id: 1 };
    const discountCodes = await model
      .find(filter)
      .select(getUnSelectData(unslect))
      .sort(sortBy)
      .limit(limit)
      .skip(skip);

    return discountCodes;
  };

  static getAllDiscountCodesSelect = async ({
    limit = 50,
    page = 1,
    sort = "ctime",
    filter = {},
    select = [],
    model,
  }) => {
    const skip = limit * (page - 1);
    const sortBy = sort === "ctime" ? { _id: -1 } : { _id: 1 };
    const discountCodes = await model
      .find(filter)
      .select(getSelectData(select))
      .sort(sortBy)
      .limit(limit)
      .skip(skip);

    return discountCodes;
  };

  static checkDiscountCodeExists = async ({ model, filter }) => {
    const foundDiscount = await model.findOne(filter);
    return !!foundDiscount;
  };
}

export default DiscountRepository;
