import apiKeyModel from "../models/apiKeyModel.js";
import crypto from "crypto";
class ApiKeyService {
  static findById = async (key) => {
    // const newKey = await apiKeyModel.create({ key: crypto.randomBytes(64).toString('hex'), status: true, permissions: ['0000'] })
    console.log(
      "await apiKeyModel.findOne({ key, status: true }).lean()",
      await apiKeyModel.findOne({ key, status: true }).lean(),
    );
    return await apiKeyModel.findOne({ key, status: true }).lean();
  };
}

export default ApiKeyService;
