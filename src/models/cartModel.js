import { model, Schema, Types } from "mongoose";

const DOCUMENT_NAME = "Cart";
const COLLECTION_NAME = "Carts";

const cartSchema = new Schema(
  {
    cart_state: {
      type: String,
      required: true,
      enum: ["active", "failed", "completed", "pending"],
      default: "active",
    },
    cart_userId: { type: Schema.Types.ObjectId, ref: "User" },
    cart_products: {
      type: Array,
      default: [],
      /**
       * {
       *    productId: { type: Schema.Types.ObjectId, ref: "Product" },
       *    quantity: { type: Number, default: 1 },
       *    name : { type: String, required: true },
       *    price: { type: Number, required: true },
       * }
       */
    },
    cart_count_product: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    collection: COLLECTION_NAME,
  },
);

export default model(DOCUMENT_NAME, cartSchema);
