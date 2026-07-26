const Joi = require("joi");

const createCarValidator = Joi.object({
  brand: Joi.string().trim().required().messages({
    "string.empty": "Brand is required",
    "any.required": "Brand is required",
  }),

  model: Joi.string().trim().required().messages({
    "string.empty": "Model is required",
    "any.required": "Model is required",
  }),

  variant: Joi.string().trim().required(),

  year: Joi.number().integer().required().messages({
    "any.required": "Year is required",
  }),

  registrationNumber: Joi.string().trim().uppercase().required().messages({
    "string.empty": "Registration number is required",
    "any.required": "Registration number is required",
  }),

  taxCover: Joi.string().allow("").optional(),

  fuelType: Joi.string()
    .valid("Petrol", "Diesel", "CNG", "Electric")
    .required(),

  transmission: Joi.string()
    .valid("Manual", "Automatic", "Not-Applicable")
    .required(),

  kilometersDriven: Joi.number().min(0).required(),

  color: Joi.string().trim().required(),

  status: Joi.string().valid("Available", "Sold").default("Available"),

  purchasePrice: Joi.number().min(0).required(),

  sellingPrice: Joi.number().min(0).required(),

  description: Joi.string().max(1000).trim().required(),
});

const updateCarValidator = Joi.object({
  brand: Joi.string(),
  model: Joi.string(),
  variant: Joi.string(),
  year: Joi.number(),
  registrationNumber: Joi.string().uppercase(),
  fuelType: Joi.string().valid(
    "Petrol",
    "Diesel",
    "CNG",
    "Electric",
    "Not-Applicable",
  ),
  transmission: Joi.string().valid("Manual", "Automatic", "Not-Applicable"),
  kilometersDriven: Joi.number().min(0),
  color: Joi.string(),
  status: Joi.string().valid("Available", "Sold"),
  purchasePrice: Joi.number().min(0),
  sellingPrice: Joi.number().min(0),
  description: Joi.string(),
});

const createInvoiceValidator = Joi.object({
  carId: Joi.string().required(),

  customerName: Joi.string().trim().required(),

  customerPhone: Joi.string().trim().required(),

  customerAddress: Joi.string().trim().required(),

  gstPercent: Joi.number().min(0).default(0),

  discount: Joi.number().min(0).default(0),

  paymentMade: Joi.number().min(0).required(),

  paymentMode: Joi.string().valid("Online", "Cash", "Cash+Online").required(),
});

const updateInvoiceValidator = Joi.object({
  additionalPayment: Joi.number().min(0).required(),

  paymentMode: Joi.string().valid("Online", "Cash", "Cash+Online"),
});

module.exports = {
  createCarValidator,
  updateCarValidator,
  createInvoiceValidator,
  updateInvoiceValidator,
};
