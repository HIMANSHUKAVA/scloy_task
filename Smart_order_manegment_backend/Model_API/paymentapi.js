import payment_model from "../Model/payment.js";
import { GenretInvoice } from "./Invoice.js";

export async function createpayment(payment) {
  const result = payment_model.create(payment);

  return result;
}

export async function viewallpayment() {
  const result = await payment_model
    .find()
    .populate("User_ID", "username email")
    .sort({ createdAt: -1 });

  return result;
}

export async function viewpaymentbyid(id) {
  const result = await payment_model.findById(id);
  return result;
}

export async function updatepayment(id, data) {
  const result = await payment_model.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });

  if (!result) {
    throw new Error("Payment not found");
  }

  // Generate invoice only after successful payment
  if (result.Payment_Status === "Paid") {
    await GenretInvoice(result.Order_ID, result.User_ID);
  }

  return result;
}
