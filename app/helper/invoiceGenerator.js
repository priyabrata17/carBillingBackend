const counterModel = require("../model/counterModel");

const getFinancialYear = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth() + 1;

  if (month >= 4) {
    return `${year.toString().slice(-2)}-${(year + 1).toString().slice(-2)}`;
  } else {
    return `${(year - 1).toString().slice(-2)}-${year.toString().slice(-2)}`;
  }
};

const getNextSerial = async (financialYear) => {
  try {
    const counter = await counterModel.findOneAndUpdate(
      {
        name: `INV-${financialYear}`,
      },
      {
        $inc: {seq: 1}
      },
      {new: true, upsert: true}
    );

    return counter.seq;
  } catch (error) {
    throw new Error(error.message);
  }
};

const getInvoiceNum = async () => {
  try {
    const finYear = getFinancialYear();
    const seq = await getNextSerial(finYear);
    const formattedSeq = seq.toString().padStart(4,"0");
    const shopCode = "INV";

    return(`${shopCode}-${finYear}-${formattedSeq}`);
  } catch (error) {
    throw new Error(error.message);
  }
}

module.exports = getInvoiceNum;