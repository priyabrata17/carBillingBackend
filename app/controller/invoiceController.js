const {
  createInvoiceValidator,
  updateInvoiceValidator,
} = require("../helper/schemaValidationJoi");
const BillModel = require("../model/invoiceModel");
const generateInvoice = require("../helper/invoiceGenerator");
const InventoryModel = require("../model/inventoryModel");

class InvoiceController {
  async createInvoice(req, res) {
    const { error, value } = await createInvoiceValidator.validate(req.body);
    if (error) {
      return res.status(400).json({
        status: false,
        message: "Fields missing. Failed to generate bill !!",
        errors: error.details.map((err) => err.message),
      });
    }

    const existingCar = await InventoryModel.findById(value.carId);

    if (!existingCar) {
      return res.status(404).json({
        status: false,
        message: "Car not found !!",
      });
    }

    if (existingCar.status === "Sold") {
      return res.status(409).json({
        status: false,
        message: "This car has already been sold !!",
      });
    }

    let invoiceNumber = await generateInvoice();
    const sellingPrice = existingCar.sellingPrice;
    let gstAmount = (sellingPrice * value.gstPercent) / 100;
    const finalAmount = Math.max(
      0,
      Math.floor(sellingPrice + gstAmount - value.discount),
    );
    let balanceDue = Number((finalAmount - value.paymentMade).toFixed(2));
    let paymentStatus = "Pending";
    if (value.paymentMade >= finalAmount) {
      paymentStatus = "Paid";
    } else if (value.paymentMade > 0) {
      paymentStatus = "Partial";
    }

    if (value.paymentMade > finalAmount) {
      return res.status(400).json({
        status: false,
        message: "Payment can not exceed final amount !!",
      });
    }

    const newInvoice = await BillModel.create({
      ...value,
      invoiceNumber,
      gstAmount,
      finalAmount,
      balanceDue,
      paymentStatus,
      sellingPrice,
      carBrand: existingCar.brand,
      carModel: existingCar.model,
      carVariant: existingCar.variant,
      carYear: existingCar.year,
      carKilometersDriven: existingCar.kilometersDriven,
      carRegistrationNumber: existingCar.registrationNumber,
    });

    await InventoryModel.findByIdAndUpdate(existingCar._id, { status: "Sold" });

    return res.status(201).json({
      status: true,
      message: "Invoice generated successfully",
      data: newInvoice,
    });
  }

  async getAllInvoice(req, res) {
    const {
      search,
      paymentStatus,
      startDate,
      endDate,
      sort,
      page = 1,
      limit = 10,
    } = req?.query;

    const query = {};
    if (search) {
      query.$or = [
        { customerName: { $regex: search, $options: "i" } },
        { customerPhone: { $regex: search, $options: "i" } },
        { invoiceNumber: { $regex: search, $options: "i" } },
        { carRegistrationNumber: { $regex: search, $options: "i" } },
        { carModel: { $regex: search, $options: "i" } },
      ];
    }

    //payment status
    if (paymentStatus) {
      query.paymentStatus = paymentStatus;
    }

    //date range
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        query.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        query.createdAt.$lte = new Date(endDate);
      }
    }

    //sort options
    let sortOption = { createdAt: -1 };

    //pagination
    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.max(1, Number(limit) || 10);
    const skip = (pageNumber - 1) * limitNumber;
    const totalInvoice = await BillModel.countDocuments(query);
    const totalPages = Math.ceil(totalInvoice / limitNumber);

    const allBills = await BillModel.find(query, { __v: 0 })
      .sort(sortOption)
      .limit(limitNumber)
      .skip(skip);

    return res.status(200).json({
      status: true,
      message: "Bills fetched successfully",
      data: allBills,

      pagination: {
        currentPage: pageNumber,
        limit: limitNumber,
        totalPages,
        totalInvoice,
        hasNextPage: pageNumber < totalPages,
        hasPreviousPage: pageNumber > 1,
      },
    });
  }

  async singleInvoiceDetails(req, res) {
    const existingBill = await BillModel.findById(req.params.invoiceId, {
      __v: 0,
      carId: 0,
    });

    if (!existingBill) {
      return res.status(404).json({
        status: false,
        message: "Bill does not exists !!",
      });
    }
    return res.status(200).json({
      status: true,
      message: "Data fetch successfully !!",
      data: existingBill,
    });
  }

  async updateInvoice(req, res) {
    const existingBill = await BillModel.findById(req.params.invoiceId, {
      __v: 0,
    });

    if (!existingBill) {
      return res.status(404).json({
        status: false,
        message: "Bill does not exists !",
      });
    }

    const { error, value } = updateInvoiceValidator.validate(req.body);

    if (error) {
      return res.status(400).json({
        status: false,
        message: error.details.map((err) => err.message),
      });
    }

    //create new variable and insert instead change original if fail orinial values do not change in temp meomory
    const newPaymentMade = existingBill.paymentMade + value.additionalPayment;
    const newBalanceDue = existingBill.finalAmount - newPaymentMade;

    if (newBalanceDue < 0) {
      return res.status(400).json({
        status: false,
        message: "Payment exceeds due amount",
      });
    }
    existingBill.paymentMade = newPaymentMade;
    existingBill.balanceDue = newBalanceDue;
    existingBill.paymentMode = value.paymentMode || existingBill.paymentMode;
    if (existingBill.balanceDue === 0) {
      existingBill.paymentStatus = "Paid";
    } else if (existingBill.paymentMade > 0) {
      existingBill.paymentStatus = "Partial";
    } else {
      existingBill.paymentStatus = "Pending";
    }

    const updatedBill = await existingBill.save();

    return res.status(200).json({
      status: true,
      message: "Bill updated successfully",
      data: updatedBill,
    });
  }

  async deleteInvoice(req, res) {
    const existingBill = await BillModel.findById(req.params.invoiceId, {
      __v: 0,
    });

    if (!existingBill) {
      return res.status(404).json({
        status: false,
        message: "Bill does not exists !!",
      });
    }

    await BillModel.findByIdAndDelete(req.params.invoiceId);

    return res.status(200).json({
      status: true,
      message: "Bill deleted successfully",
      data: existingBill,
    });
  }

  async getDashboardSummary(req, res) {
    const totalCars = await InventoryModel.countDocuments();

    const availableCars = await InventoryModel.countDocuments({
      status: "Available",
    });

    const soldCars = await InventoryModel.countDocuments({
      status: "Sold",
    });

    const totalBills = await BillModel.countDocuments();

    const bills = await BillModel.find();

    const totalRevenue = bills.reduce((sum, bill) => sum + bill.finalAmount, 0);

    const cashRecived = bills.reduce((sum, bill) => sum + bill.paymentMade, 0);

    const pendingPayments = bills.reduce(
      (sum, bill) => sum + bill.balanceDue,
      0,
    );

    const pendingCustomers = await BillModel.countDocuments({
      balanceDue: { $gt: 0 },
    });

    return res.status(200).json({
      status: true,
      data: {
        totalCars,
        availableCars,
        soldCars,
        totalBills,
        totalRevenue,
        cashRecived,
        pendingPayments,
        pendingCustomers,
      },
    });
  }
}

module.exports = new InvoiceController();
