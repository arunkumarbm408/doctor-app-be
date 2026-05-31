import Joi from "joi";

export const createPaymentSchema = Joi.object({
  appointmentId: Joi.string().required(),
  amount: Joi.number().min(0).optional(),
  method: Joi.string().default("PhonePe"),
  utrId: Joi.string().trim().allow("").optional(),
});

export const updatePaymentStatusSchema = Joi.object({
  status: Joi.string().valid("Approved", "Rejected").required(),
  adminNote: Joi.string().allow("").optional(),
});

export const createRazorpayOrderSchema = Joi.object({
  appointmentId: Joi.string().required(),
});

export const verifyRazorpayPaymentSchema = Joi.object({
  appointmentId: Joi.string().required(),
  razorpay_order_id: Joi.string().required(),
  razorpay_payment_id: Joi.string().required(),
  razorpay_signature: Joi.string().required(),
});
