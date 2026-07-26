const userController = require("../controller/userController");
const wrapAsync = require("../helper/wrapAsync");
const imageUpload = require("../helper/fileUpload");
const authCheck = require("../middleware/authCheck");

const express = require("express");
const inventoryController = require("../controller/inventoryController");
const router = express.Router();

router.post(
  "/create/inventory",
  authCheck,
  imageUpload.single("image"),
  wrapAsync(inventoryController.createCar),
);

router.get(
  "/all-inventory",
  authCheck,
  wrapAsync(inventoryController.getAllCars),
);
router.get(
  "/inventory/brands",
  authCheck,
  wrapAsync(inventoryController.getAllBrands),
);

router.get(
  "/inventory/:carId",
  authCheck,
  wrapAsync(inventoryController.getSingleCarDetails),
);

router.patch(
  "/update/inventory/:carId",
  authCheck,
  imageUpload.single("image"),
  wrapAsync(inventoryController.updateCar),
);

router.delete(
  "/delete/inventory/:carId",
  authCheck,
  wrapAsync(inventoryController.deleteCar),
);

module.exports = router;
