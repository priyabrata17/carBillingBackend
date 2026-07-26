const mongoose = require("mongoose");

const InvoiceSchema = new mongoose.Schema(
  {
    carId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Inventory",
      required: true,
    },
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
    },

    customerName: {
      type: String,
      required: true,
      trim: true,
    },

    customerPhone: {
      type: String,
      required: true,
    },

    customerAddress: {
      type: String,
      required: true,
    },

    carRegistrationNumber: {
      type: String,
      required: true,
    },

    carBrand: {
      type: String,
      required: true,
    },

    carModel: {
      type: String,
      required: true,
    },

    carVariant: {
      type: String,
      required: true,
    },

    carYear: {
      type: String,
      required: true,
    },

    carKilometersDriven: {
      type: Number,
      required: true,
      min: 0,
    },

    sellingPrice: {
      type: Number,
      required: true,
    },

    gstPercent: {
      type: Number,
      default: 0,
    },

    gstAmount: {
      type: Number,
      default: 0,
    },

    discount: {
      type: Number,
      default: 0,
    },

    finalAmount: {
      type: Number,
      required: true,
    },

    paymentMade: {
      type: Number,
      required: true,
    },

    balanceDue: {
      type: Number,
      default: 0,
    },

    paymentStatus: {
      type: String,
      enum: ["Paid", "Partial", "Pending"],
      default: "Pending",
    },

    paymentMode: {
      type: String,
      enum: ["Online", "Cash", "Cash+Online"],
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Invoice", InvoiceSchema);
