const InventoryModel = require("../model/inventoryModel");
const { cloudinary } = require("../config/cloudinaryConfig");
const {
  createCarValidator,
  updateCarValidator,
} = require("../helper/schemaValidationJoi");
const { options } = require("joi");
const InvoiceModel = require("../model/invoiceModel");

class InventoryController {
  async createCar(req, res) {
    if (!req.user || req.user.role === "Employee") {
      return res.status(403).json({
        status: false,
        message: "You are not permitted to add any inventory item !!",
      });
    }
    const file = req?.file;
    const { error, value } = createCarValidator.validate(req.body, {
      abortEarly: false,
    });
    if (error) {
      if (file) {
        cloudinary.uploader
          .destroy(file.filename)
          .catch((err) => console.error(err.message));
      }
      return res.status(400).json({
        status: false,
        errors: error.details.map((err) => err.message),
      });
    }

    const existingCar = await InventoryModel.findOne({
      registrationNumber: value.registrationNumber,
    });

    if (existingCar) {
      if (file) {
        cloudinary.uploader
          .destroy(file.filename)
          .catch((err) => console.error(err.message));
      }
      return res.status(409).json({
        status: false,
        message: "This car is already exist in inventory !",
      });
    }

    const newCar = await InventoryModel.create(value);
    if (file) {
      newCar.image = {
        url: file.path,
        imageId: file.filename,
      };
    }

    await newCar.save();
    return res.status(201).json({
      status: true,
      message: "New car added to the inventory",
      data: newCar,
    });
  }

  async getAllCars(req, res) {
    const {
      brand,
      fuelType,
      status,
      variant,
      search,
      sort,
      page = 1,
      limit = 9,
    } = req?.query;

    //search and filter option
    const query = {};
    if (search) {
      query.$or = [
        { model: { $regex: search, $options: "i" } },
        { color: { $regex: search, $options: "i" } },
        { registrationNumber: { $regex: search, $options: "i" } },
      ];
    }
    if (brand) {
      query.brand = brand;
    }
    if (fuelType) {
      query.fuelType = fuelType;
    }
    if (status) {
      query.status = status;
    }
    if (variant) {
      query.variant = variant;
    }

    //sort options
    let sortOption = { createdAt: -1 };
    switch (sort) {
      case "price-low-high":
        sortOption = { sellingPrice: 1 };
        break;

      case "price-high-low":
        sortOption = { sellingPrice: -1 };
        break;

      case "oldest":
        sortOption = { createdAt: 1 };
        break;

      default:
        sortOption = { createdAt: -1 };
    }

    //pagination
    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.max(1, Number(limit) || 9);
    const skip = (pageNumber - 1) * limitNumber;
    const totalCars = await InventoryModel.countDocuments(query);
    const totalPages = Math.ceil(totalCars / limitNumber);
    const allCars = await InventoryModel.find(query, { __v: 0 })
      .sort(sortOption)
      .skip(skip)
      .limit(limitNumber);

    return res.status(200).json({
      status: true,
      message: "Data fetch successfully",
      data: allCars,
      pagination: {
        currentPage: pageNumber,
        limit: limitNumber,
        totalItems: totalCars,
        totalPages,
        totalCars,
        hasNextPage: pageNumber < totalPages,
        hasPreviousPage: pageNumber > 1,
      },
    });
  }

  async getSingleCarDetails(req, res) {
    const existingCar = await InventoryModel.findById(req.params.carId, {
      __v: 0,
    });
    if (!existingCar) {
      return res.status(404).json({
        status: false,
        message: "No car found !!",
      });
    }

    return res.status(200).json({
      status: true,
      message: "Data fetch successfully !!",
      data: existingCar,
    });
  }

  async getAllBrands(req, res) {
    const brands = await InventoryModel.distinct("brand");

    return res.status(200).json({
      status: true,
      data: brands,
    });
  }

  async updateCar(req, res) {
    if (!req.user || req.user.role === "Employee") {
      return res.status(403).json({
        status: false,
        message: "You are not permitted to update inventory items !!",
      });
    }
    const file = req?.file;
    const existingCar = await InventoryModel.findById(req.params.carId);
    if (!existingCar) {
      return res.status(404).json({
        status: false,
        message: "No car found !!",
      });
    }

    const soldCar = await InvoiceModel.findOne({ carId: existingCar._id });
    if (soldCar) {
      return res.status(400).json({
        status: false,
        message: "this car is already sold !",
      });
    }

    const { error, value } = updateCarValidator.validate(req.body, {
      abortEarly: false,
    });

    if (error) {
      if (file) {
        cloudinary.uploader
          .destroy(file.filename)
          .catch((err) => console.error(err.message));
      }
      return res.status(400).json({
        status: false,
        errors: error.details.map((err) => err.message),
      });
    }
    if (
      existingCar.registrationNumber &&
      existingCar.registrationNumber !== value.registrationNumber
    ) {
      const duplicateCar = await InventoryModel.findOne({
        registrationNumber: value.registrationNumber,
      });

      if (duplicateCar) {
        if (file) {
          cloudinary.uploader
            .destroy(file.filename)
            .catch((err) => console.error(err.message));
        }
        return res.status(409).json({
          status: false,
          message: "Registration number already exists !",
        });
      }
    }

    Object.assign(existingCar, value);
    if (file) {
      existingCar.image = {
        url: file.path,
        imageId: file.filename,
      };
    }

    const updatedCar = await existingCar.save();

    return res.status(200).json({
      status: false,
      message: "Car updated successfully",
      data: updatedCar,
    });
  }

  async deleteCar(req, res) {
    if (!req.user || req.user.role === "Employee") {
      return res.status(403).json({
        status: false,
        message: "You are not permitted to delete inventory items !!",
      });
    }
    const existingCar = await InventoryModel.findById(req.params.carId);
    if (!existingCar) {
      return res.status(404).json({
        status: false,
        message: "No car found !!",
      });
    }

    if (existingCar.image.imageId) {
      cloudinary.uploader
        .destroy(existingCar.image.imageId)
        .catch((err) => console.error("Clodinary file delete failed", err));
    }
    await InventoryModel.findByIdAndDelete(req.params.carId);
    return res.status(200).json({
      status: true,
      message: "Car item deleted successfully from inventory",
      data: existingCar,
    });
  }
}

module.exports = new InventoryController();
