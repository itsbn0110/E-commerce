import { SuccessResponse } from "../core/successResponse";
import DiscountService from "../services/discountService";

class DiscountController {
  createDiscountCode = async (req, res, next) => {
    new CREATED({
      message: "Created Discount Code Successed",
      metadata: await DiscountService.createDiscountCode(req.body),
    }).send(res);
  };

  updateDiscountCode = async (req, res, next) => {
    new SuccessResponse({
      message: "Updated Discount Code Successed",
      metadata: await DiscountService.updateDiscountCode(
        req.params.discount_id,
        req.body,
      ),
    }).send(res);
  };

  getAllDiscountsCodeWithProducts = async (req, res, next) => {
    new SuccessResponse({
      message: "Get All Discounts Code With Products Successed",
      metadata: await DiscountService.getAllDiscountsCodeWithProducts(
        req.query,
      ),
    }).send(res);
  };

  getAllDiscountCodesByShop = async (req, res, next) => {
    new SuccessResponse({
      message: "Get All Discounts Code By Shop Successed",
      metadata: await DiscountService.getAllDiscountCodesByShop(req.query),
    }).send(res);
  };

  getDiscountAmount = async (req, res, next) => {
    new SuccessResponse({
      message: "Get Discount Amount Successed",
      metadata: await DiscountService.getDiscountAmount(req.body),
    }).send(res);
  };

  deleteDiscountCode = async (req, res, next) => {
    new SuccessResponse({
      message: "Delete Discount Code Successed",
      metadata: await DiscountService.deleteDiscountCode(
        req.params.discount_id,
      ),
    }).send(res);
  };

  cancelDiscountCode = async (req, res, next) => {
    new SuccessResponse({
      message: "Cancel Discount Code Successed",
      metadata: await DiscountService.cancelDiscountCode({
        code: req.params.discount_code,
        ...req.query,
      }),
    }).send(res);
  };
}

export default new DiscountController();
