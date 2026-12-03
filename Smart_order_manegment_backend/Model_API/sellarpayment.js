import sellar_paymentmodel from "../Model/paymentsellar.js";
import purchase_model from "../Model/purchasemodel.js";

import whole_model from "../Model/whallsellarmodel.js";
export async function createpayment(payment) {
  try {
    const purchase_order = await purchase_model.findById(
      payment.Purchase_Order_ID,
    );

    if (!purchase_order) {
      throw new Error("This purchase order not found");
    }

    if (!Number.isFinite(payment.Amount) || payment.Amount <= 0) {
      throw new Error("Invalid payment amount");
    }

    const previous_payments = await sellar_paymentmodel.find({
      Purchase_Order_ID: payment.Purchase_Order_ID,
      Payment_Status: "Success",
    });

    const total_paid = previous_payments.reduce(
      (sum, item) => sum + item.Amount,
      0,
    );

    const remaining = purchase_order.Grand_Total - total_paid;

    if (payment.Amount > remaining) {
      throw new Error("Payment amount greater than remaining amount");
    }

    const result = await sellar_paymentmodel.create(payment);

    // Calculate updated payment details
    const updated_total_paid = total_paid + payment.Amount;
    const updated_remaining = purchase_order.Grand_Total - updated_total_paid;

    const payment_status =
      updated_remaining <= 0
        ? "Paid"
        : updated_total_paid > 0
          ? "Partially Paid"
          : "Unpaid";

    await purchase_model.findByIdAndUpdate(payment.Purchase_Order_ID, {
      Total_Paid: updated_total_paid,
      Remaining_Amount: updated_remaining,
      Payment_Status: payment_status,
    });

    return result;
  } catch (error) {
    throw new Error(error.message);
  }
}
export async function ViewSellarPayment() {
  const result = sellar_paymentmodel.find();

  return result;
}

export async function updatepaymentstatus(id, status) {
  try {
    const result = await sellar_paymentmodel.findByIdAndUpdate(
      id,
      {
        Payment_Status: status,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!result) {
      throw new Error("Payment not found");
    }

    return result;
  } catch (error) {
    throw new Error(error.message);
  }
}

export async function getpaymentbywholid(id) {
  try {
    const wholesaler = await whole_model.findById(id);

    if (!wholesaler) {
      throw new Error("Wholesaler not found");
    }

    const purchase_order = await purchase_model.find({
      Wholesaler_ID: id,
      Status: { $in: ["Ordered", "Partially Received", "Received" , "Draft"] },
    });

    if (!purchase_order.length) {
      return {
        wholesaler,
        orders: [],
      };
    }

    const success_payment = await Promise.all(
      purchase_order.map(async (order) => {
        const payment = await sellar_paymentmodel.find({
          Purchase_Order_ID: order._id,
          Payment_Status: ["Success"],
        });

        const total_paid = payment.reduce((sum, item) => sum + item.Amount, 0);

        const remaining_amount = order.Grand_Total - total_paid;

        return {
          ...order.toObject(),
          Total_Paid: total_paid,
          Remaining_Amount: remaining_amount,
          Payment_Status:
            total_paid === 0
              ? "Unpaid"
              : remaining_amount > 0
                ? "Partially Paid"
                : "Paid",
        };
      }),
    );

    const pending_orders = success_payment.filter(
      (order) => order.Remaining_Amount > 0,
    );

    return {
      wholesaler,
      orders: pending_orders,
    };
  } catch (error) {
    throw new Error(error.message);
  }
}
