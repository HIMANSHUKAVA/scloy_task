import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import http from "http";
import { Server } from "socket.io";

import { GetMongoConnection } from "./config/Dbconnection.js";
import notification_routes from "./Route/notificationroute.js";
import login_router from "./Route/LoginRoute.js";
import product_router from "./Route/Productroute.js";
import order_router from "./Route/OrderRoutes.js";
import wish_route from "./Route/WishliistRoute.js";
import cart_route from "./Route/CartRoute.js";
import contect_router from "./Route/contect_route.js";
import pdf_reouter from "./Route/InvoiceRoute.js";
import whole_route from "./Route/WholeRoute.js";
import purachse_router from "./Route/Purchaseroute.js";
import payment_route from "./Route/paymentroute.js";
import cookieParser from "cookie-parser";
import pay_route from "./Route/sellarpaymentroute.js";
import router from "./Route/notificationroute.js";
import rating_route from "./Route/ratroute.js";
import expense_router from "./Route/expenseroute.js";
import f_router from "./Route/forgetroute.js";
import coupan_route from "./Route/coupanroute.js";
import coupan_model from "./Model/Coupanm.js";
import er_route from "./Route/returnrefundroute.js";
import es_router from "./Route/Waroute.js"
import { loggermidllware } from "./MiddleWare/loginMiddlware.js";
dotenv.config({ quiet: true });

const app = express();

// HTTP Server
const http_server = http.createServer(app);

// Socket.IO
const io = new Server(http_server, {
  cors: {
    origin: [/^http:\/\/localhost:\d+$/, /^http:\/\/127\.0\.0\.1:\d+$/],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  },
});

io.on("connection", (socket) => {
  // console.log("User connected:", socket.id);

  socket.on("disconnect", () => {
    // console.log("User disconnected:", socket.id);
  });
});

export { io };

// console.log(
//   process.env.JWT_SECRET ? "Secret loaded" : "Secret missing"
// );

// CORS Configuration
const allowedOrigins = [
  /^http:\/\/localhost:\d+$/,
  /^http:\/\/127\.0\.0\.1:\d+$/,
];

app.use(cookieParser());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }

      const isAllowed = allowedOrigins.some((pattern) => pattern.test(origin));

      if (isAllowed) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "x-webhook-signature",
      "x-webhook-timestamp",
      "x-webhook-version",
    ],
  }),
);

app.use(loggermidllware);
// Middleware
app.use(
  express.json({
    verify: (req, res, buf) => {
      req.rawBody = buf.toString("utf8");
    },
  }),
);
app.use(express.urlencoded({ extended: true }));

// Static Images
app.use("/uploads", express.static("uploads"));

// Database Connection
await GetMongoConnection();

const count = await coupan_model.countDocuments();
// Routes
app.use("/auth", login_router);
app.use("/view", product_router);
app.use("/order", order_router);
app.use("/wish", wish_route);
app.use("/cart", cart_route);
app.use("/contect", contect_router);
app.use("/pdf", pdf_reouter);
app.use("/notification", notification_routes);
app.use("/sellar", whole_route);
app.use("/purchase", purachse_router);
app.use("/payment", payment_route);
app.use("/sellarpayment", pay_route);
app.use(router);
app.use("/expense", expense_router);
app.use("/rating", rating_route);
app.use("/editauth", f_router);
app.use("/coupan", coupan_route);
app.use("/r", er_route);
app.use("/wp" , es_router)
// Start Server
app.get("/", (req, res) => {
  res.status(200).send("Smart Order Backend Running");
});

http_server.listen(5600, () => {
  // console.log("Server running on port 5600");
});
