const invoiceController = require("../controller/invoiceController");
const wrapAsync = require("../helper/wrapAsync");
const authCheck = require("../middleware/authCheck");

const express = require("express");
const router = express.Router();

router.post(
  "/create/invoice",
  authCheck,
  wrapAsync(invoiceController.createInvoice),
);

router.get(
  "/all-invoice",
  authCheck,
  wrapAsync(invoiceController.getAllInvoice),
);

router.get(
  "/invoice/:invoiceId",
  authCheck,
  wrapAsync(invoiceController.singleInvoiceDetails),
);

router.get(
  "/dashboard-summery",
  authCheck,
  wrapAsync(invoiceController.getDashboardSummary),
);

router.patch(
  "/update/invoice/:invoiceId",
  authCheck,
  wrapAsync(invoiceController.updateInvoice),
);

router.delete(
  "/delete/invoice/:invoiceId",
  authCheck,
  wrapAsync(invoiceController.deleteInvoice),
);

module.exports = router;
