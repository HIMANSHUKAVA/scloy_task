import {
  Createpurchaseorder,
  ViewPurchase,
  ViewPurchaseByid,
  UpdatePO,
  CancelPo,
  ReciveOrder,
  Updatequantity,
} from "../Model_API/purchase.js";

// 1. Create Purchase Order
export async function CreatePOController(req, res) {
  try {
    const result = await Createpurchaseorder(req.body);

    return res.status(201).json({
      message: "Purchase Order Created Successfully",
      data: result,
    });
  } catch (error) {
    // Duplicate key error from MongoDB
    if (error.code === 11000 || error.statusCode === 409) {
      return res.status(409).json({
        message:
          "Purchase Order Number already exists. Please use a different PO Number.",
      });
    }

    return res.status(500).json({
      message: error.message || "Internal Server Error",
    });
  }
}

// 2. View All Purchase Orders
export async function ViewPOController(req, res) {
  try {
    const result = await ViewPurchase();

    res.status(200).json({
      message: "Purchase Orders Fetched Successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

// 3. View Purchase Order By ID
export async function ViewPOByIdController(req, res) {
  try {
    const result = await ViewPurchaseByid(req.params.id);

    if (!result) {
      return res.status(404).json({
        message: "Purchase Order Not Found",
      });
    }

    res.status(200).json({
      message: "Purchase Order Found",
      data: result,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

// 4. Update Purchase Order
export async function UpdatePOController(req, res) {
  try {
    const result = await UpdatePO(req.params.id, req.body);

    if (!result) {
      return res.status(404).json({
        message: "Purchase Order Not Found or Cannot Update",
      });
    }

    res.status(200).json({
      message: "Purchase Order Updated Successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

// 5. Cancel Purchase Order
export async function CancelPOController(req, res) {
  try {
    const result = await CancelPo(req.params.id);

    if (!result) {
      return res.status(404).json({
        message: "Purchase Order Not Found or Cannot Cancel",
      });
    }

    res.status(200).json({
      message: "Purchase Order Cancelled Successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

// 6. Receive Stock
export async function ReceiveStockController(req, res) {
  try {
    const result = await ReciveOrder(req.params.id, req.body);

    res.status(200).json({
      message: "Stock Received Successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function updateproductquantity(req, resp) {
  const id = req.params.id;

  try {
    const result = await Updatequantity(id, req.body);

    resp.status(201).json({
      message: "quantity updated",
      deta: result,
    });
  } catch (error) {
    resp.status(500).json({ message: error.message });
  }
}
