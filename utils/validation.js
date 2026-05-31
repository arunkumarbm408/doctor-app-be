import Joi from "joi";

export const cloudinaryUrl = Joi.string()
  .uri({ scheme: ["https"] })
  .custom((value, helpers) => {
    try {
      if (new URL(value).hostname === "res.cloudinary.com") return value;
    } catch {
      return helpers.error("string.uri");
    }
    return helpers.message("URL must be a Cloudinary secure URL");
  });
