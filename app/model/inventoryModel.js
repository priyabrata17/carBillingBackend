const mongoose = require("mongoose");

const InventorySchema = new mongoose.Schema(
  {
    brand: {
      type: String,
      required: true,
    },

    model: {
      type: String,
      required: true,
    },

    variant: {
      type: String,
      required: true,
    },

    year: {
      type: Number,
      required: true,
    },

    registrationNumber: {
      type: String,
      required: true,
      unique: true,
    },

    fuelType: {
      type: String,
      enum: ["Petrol", "Diesel", "CNG", "Electric", "Not-Applicable"],
      required: true,
    },

    transmission: {
      type: String,
      enum: ["Manual", "Automatic", "Not-Applicable"],
      required: true,
    },

    kilometersDriven: {
      type: Number,
      required: true,
      min: 0,
    },

    taxCover: {
      type: String,
      default: "",
    },

    color: {
      type: String,
      required: true,
    },

    purchasePrice: {
      type: Number,
      required: true,
      min: 0,
    },

    sellingPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: ["Available", "Sold"],
      default: "Available",
    },

    description: {
      type: String,
      required: true,
    },

    image: {
      url: {
        type: String,
        default:
          "https://res.cloudinary.com/dyx9hl2pb/image/upload/v1781113933/No-Image_chtk6o.jpg",
      },
      imageId: {
        type: String,
        default: "n/a",
      },
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Inventory", InventorySchema);
