import dotenv from "dotenv";
import { verifyCloudinaryConfig } from "../utils/cloudinaryStorage.js";

dotenv.config();

try {
  const result = await verifyCloudinaryConfig();
  console.log(JSON.stringify(result, null, 2));
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
