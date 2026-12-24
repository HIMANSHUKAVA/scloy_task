import {
  CancelRequest,
  createorder,
  GetAllOderByadmin,
  getmyorders,
  GetSingleOrderAdmin,
  GstSingleOrder,
  HandlCartapi,
  updateorderstatus,
  AddProductToOrder,
  EditUnpaidOrder,
} from "../Model_API/Orders.js";
import { io } from "../app.js";
import order_model from "../Model/OrdersModel.js";
import { generetnotification } from "../Model_API/notificationapi.js";

export async function create_order_user(req, resp) {
  const { id, quantity, taxAmount } = req.body;
  const userid = req.user.user_id;

  try {
    const result = await createorder({ id, quantity, taxAmount }, userid);

    // console.log("ORDER RESULT:", result);

    resp.status(201).json({
      message: "Order Created Successfully",
      deta: result.order,
      payment: result.payment,
    });
  } catch (error) {
    // console.log("ORDER ERROR:", error);

    return resp.status(500).json({
      message: error.message,
    });
  }
}
export async function fetchorders(req, resp) {
  const userid = req.user.user_id;
  try {
    const result = await getmyorders(userid);
    if (result) {
      resp.status(200).json({
        message: "fetch deta successfully",
        deta: result,
      });
    }
  } catch (error) {
    resp.status(500).json({
      message: "order get occured problem",
    });
  }
}

export async function findsingleorder(req, resp) {
  try {
    const orderid = req.params.id;
    const userid = req.user.user_id;

    const result = await GstSingleOrder(orderid, userid);

    return resp.status(200).json({
      message: "Order fetched successfully",
      deta: result.order,
      payment: result.payment,
    });
  } catch (error) {
    return resp.status(500).json({
      message: error.message,
    });
  }
}

export async function orderstatus(req, resp) {
  try {
    const id = req.params.id;
    const status = req.body.status;
    const adminId = req.user.user_id;

    const result = await updateorderstatus(id, status, adminId);

    return resp.status(200).json({
      message: "Order status updated successfully",
      deta: result,
    });
  } catch (error) {
    return resp.status(400).json({
      message: error.message,
    });
  }
}

export async function Getallorderadmin(req, resp) {
  try {
    const result = await GetAllOderByadmin();
    if (result) {
      resp.status(200).json({
        message: "fetch deta successfully",
        deta: result,
      });
    }
  } catch (error) {
    resp.status(500).json({
      message: "order get occured problem",
    });
  }
}

export async function cancelrequest(req, resp) {
  const orderid = req.params.id;
  const userid = req.user.user_id;
  const reason = req.body.reason;

  try {
    const result = await CancelRequest(userid, orderid, reason);

    if (
      result.orderStatus === "Out for Delivery" ||
      result.orderStatus === "Delivered"
    ) {
      return resp.status(400).json({
        message: "Order cannot be cancelled at this stage",
      });
    }

    return resp.status(200).json({
      deta: result,
      message: "Cancellation request sent successfully",
    });
  } catch (error) {
    const statusCode = error.message === "Order not found" ? 404 : 400;

    return resp.status(statusCode).json({
      message: error.message,
    });
  }
}

export async function aproverd_request(req, resp) {
  const orderid = req.params.id;
  const adminid = req.user.user_id;

  try {
    const result = await Aproved_Request(orderid, adminid);

    if (!result) {
      return resp.status(404).json({
        message: "Order not found or request already processed",
      });
    }

    return resp.status(200).json({
      deta: result,
      message: "Cancellation request approved successfully",
    });
  } catch (error) {
    return resp.status(500).json({
      message: error.message,
    });
  }
}

export async function reject(req, resp) {
  try {
    const result = Rejectcancelrequest(req.params.id, req.user.user_id);

    if (result) {
      return resp.json({
        message: "request rejectd",
        deta: result,
      });
    }
  } catch (error) {
    return resp.status(500).json({
      message: error.message,
    });
  }
}

export async function orderchart(req, resp) {
  try {
    const orderstatus = await order_model.aggregate([
      {
        $group: {
          _id: {
            month: { $month: "$createdAt" },
            year: { $year: "$createdAt" },
          },

          totalorders: { $sum: 1 },

          pendingOrders: {
            $sum: {
              $cond: [{ $eq: ["$orderStatus", "Pending"] }, 1, 0],
            },
          },

          deliveredOrders: {
            $sum: {
              $cond: [{ $eq: ["$orderStatus", "Delivered"] }, 1, 0],
            },
          },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
    ]);

    return resp.status(200).json({
      success: true,
      data: orderstatus,
    });
  } catch (error) {
    return resp.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

export async function createcartcontroller(req, resp) {
  try {
    // console.log("REQUEST BODY:", req.body);
    // console.log("PRODUCTS:", req.body.products);

    const result = await HandlCartapi(req.body, req.user.user_id);

    return resp.status(201).json({
      message: "Cart order created successfully",
      data: result,
    });
  } catch (error) {
    // console.log("CART ORDER ERROR:", error);

    return resp.status(400).json({
      message: error.message,
    });
  }
}

export async function GetAllSingleorder(req, resp) {
  try {
    const orderid = req.params.id;

    const result = await GetSingleOrderAdmin(orderid);

    return resp.status(200).json({
      message: "Order fetched successfully",
      deta: result.order,
      payment: result.payment,
    });
  } catch (error) {
    return resp.status(500).json({
      message: error.message,
    });
  }
}


export async function add_product_to_order(req, resp) {
  try {
    const orderid = req.params.id;
    const userid = req.user.user_id;
    const { products } = req.body;

    const result = await AddProductToOrder(orderid, userid, products);

    return resp.status(200).json({
      success: true,
      message: "Products added to order successfully",
      order: result.order,
      payment: result.payment,
    });
  } catch (error) {
    return resp.status(400).json({
      success: false,
      message: error.message,
    });
  }
}


export async function edit_order_user(req, resp) {
  try {
    const orderid = req.params.id;
    const userid = req.user.user_id;
    const { products } = req.body;

    const result = await EditUnpaidOrder(orderid, userid, products);

    return resp.status(200).json({
      success: true,
      message: "Order updated successfully",
      order: result.order,
      payment: result.payment,
    });
  } catch (error) {
    return resp.status(400).json({
      success: false,
      message: error.message,
    });
  }
}
