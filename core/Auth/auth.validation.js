import Joi from "joi";

const uploadUrl = Joi.string()
  .uri({ scheme: ["https"] })
  .custom((value, helpers) => {
    try {
      const host = new URL(value).hostname;
      if (host === "res.cloudinary.com") {
        return value;
      }
    } catch {
      return helpers.error("string.uri");
    }
    return helpers.message("URL must be a Cloudinary secure URL");
  });

export const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().lowercase().required(),
  password: Joi.string().min(6).required(),
  phone: Joi.string().trim().allow("").optional(),
  location: Joi.string().trim().allow("").optional(),
});

export const doctorRegisterSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().lowercase().required(),
  password: Joi.string().min(6).required(),
  phone: Joi.string().trim().allow("").optional(),
  specialization: Joi.string().trim().required(),
  experience: Joi.number().min(0).required(),
  fees: Joi.number().min(0).optional(),
  qualifications: Joi.string().trim().allow("").optional(),
  clinicName: Joi.string().trim().allow("").optional(),
  location: Joi.string().trim().allow("").optional(),
  licenseNumber: Joi.string().trim().allow("").optional(),
  about: Joi.string().trim().allow("").optional(),
  profileImageUrl: uploadUrl.allow("").optional(),
  documentUrls: Joi.array().items(uploadUrl).max(5).optional(),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

export const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(6).required(),
});

export const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().lowercase().required(),
});

export const resetPasswordSchema = Joi.object({
  newPassword: Joi.string().min(6).required(),
});
