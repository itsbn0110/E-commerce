import { model, Schema } from "mongoose";

const DOCUMENT_NAME = "Discount";
const COLLECTION_NAME = "Discounts";

const discountSchema = new Schema(
  {
    discount_name: { type: String, required: true },
    discount_description: { type: String, required: true },
    discount_type: { type: String, default: "fixed_amount" }, // percentage
    discount_code: { type: String, required: true }, // discount code
    discount_value: { type: Number, required: true },
    discount_start_date: { type: Date, required: true },
    discount_end_date: { type: Date, required: true },
    discount_max_uses: { type: Number, required: true }, // so luong toi da duoc ap dung
    discount_uses_count: { type: Number, default: 0 }, // so luong discount da duoc su dung
    discount_users_used: { type: Array, default: [] }, // ai la nguoi su dung
    discount_max_uses_per_user: { type: Number, required: true }, // so luong discount toi da mot user duoc ap dung
    discount_min_order_value: { type: Number, required: true }, // gia tri don hang toi thieu duoc ap dung discount
    discount_shop_id: { type: Schema.Types.ObjectId, ref: "Shop" },

    discount_is_active: { type: Boolean, default: true },
    discount_applies_to: {
      type: String,
      required: true,
      enum: ["all", "specific"],
    },
    discount_product_ids: { type: Array, default: [] }, // cac mat hang duoc ap dung
  },
  {
    timestamps: true,
    collection: COLLECTION_NAME,
  },
);

export default model(DOCUMENT_NAME, discountSchema);
