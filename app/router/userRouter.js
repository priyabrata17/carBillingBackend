const userController = require("../controller/userController");
const wrapAsync = require("../helper/wrapAsync");
const imageUpload = require("../helper/fileUpload");
const authCheck = require("../middleware/authCheck");

const express = require("express");
const router = express.Router();

router.post(
  "/auth/register",
  // authCheck,
  imageUpload.single("image"),
  wrapAsync(userController.register),
);

router.post("/auth/login", wrapAsync(userController.login));
router.post("/auth/logout", authCheck, wrapAsync(userController.logout));
router.get("/auth/dashboard", authCheck, wrapAsync(userController.dashboard));

router.patch(
  "/auth/update-image",
  authCheck,
  imageUpload.single("image"),
  wrapAsync(userController.updateProfilePic),
);
router.patch(
  "/auth/update-password",
  authCheck,
  wrapAsync(userController.changePassword),
);

module.exports = router;
