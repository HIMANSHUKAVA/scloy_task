import React, { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import ProtectedRoute from "./Component/ProtectedRoute";
import AuthRedirect from "./Component/AuthRedirect";
import ScrollToTop from "./Component/ScrollToTop";
import Myreview from "./Pages/Myreview";
import Allreview from "./Admin/Allreview";
import Forgetemail from "./Component/Forgetemail";
import Otp from "./Component/Otp";
import Resetpass from "./Component/Resetpass";
import Addcoupan from "./Admin/Addcoupan";
import Viewcoupan from "./Admin/Viewcoupan";
import Viewsinglecoupan from "./Admin/Viewsinglecoupan";
import Returnform from "./Pages/Returnform";
import ViewReturn from "./Pages/ViewReturn";
import Viewreturn from "./Admin/Viewreturn";
import Viewrefund from "./Admin/Viewrefund";
import EditUser from "./Pages/EditUser";

import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import axiosInstance from "./axiosInstance";
import Addwehouse from "./Admin/Addwehouse";
import Viewwerhouse from "./Admin/Viewwerhouse";
import Inventory from "./Wholesellar/Inventory";

// Public Pages
const Ragister = lazy(() => import("./Component/Ragister"));
const Login = lazy(() => import("./Component/Login"));
const Home = lazy(() => import("./Pages/Home"));
const About = lazy(() => import("./Pages/About"));
const Contect = lazy(() => import("./Pages/Contect"));
const Drawers1 = lazy(() => import("./Component/Drawers1"));

// User Pages
const ViewProduct = lazy(() => import("./Pages/ViewProduct"));
const SingleViewByUser = lazy(() => import("./Pages/SingleViewByUser"));
const Myorder = lazy(() => import("./Pages/Myorder"));
const Wishlist = lazy(() => import("./Pages/Wishlist"));
const Cart = lazy(() => import("./Pages/Cart"));
const Payment = lazy(() => import("./Pages/Payment"));
const Checkout = lazy(() => import("./Pages/Checkout"));

// Admin Pages
const AdminHome = lazy(() => import("./Admin/AdminHome"));
const AdminDrawer = lazy(() => import("./Admin/AdminDrawer"));
const Addproduct = lazy(() => import("./Admin/Addproduct"));
const Viewproduct = lazy(() => import("./Admin/Viewproduct"));
const Editproduct = lazy(() => import("./Admin/Editproduct"));
const Singleview = lazy(() => import("./Admin/Singleview"));
const ViewOrder = lazy(() => import("./Admin/ViewOrder"));
const ContectView = lazy(() => import("./Admin/ContectView"));
const Users = lazy(() => import("./Admin/Users"));
const Notification = lazy(() => import("./Admin/Notification"));
const Editadmin = lazy(() => import("./Admin/Editadmin"));
const Paymentview = lazy(() => import("./Admin/Paymentview"));
const CreatePayment = lazy(() => import("./Admin/CreatePayment"));
const ViewSellarPayment = lazy(() => import("./Admin/ViewSellarPayment"));
const ViewPaymentsellar = lazy(() => import("./Admin/ViewPaymentsellar"));
const Invoice = lazy(() => import("./Admin/Invoice"));


// Wholeseller Pages
const Add = lazy(() => import("./Wholesellar/Add"));
const Viewsellar = lazy(() => import("./Wholesellar/Viewsellar"));
const Addpurchaseorder = lazy(() => import("./Wholesellar/Addpurchaseorder"));
const ReciveStock = lazy(() => import("./Wholesellar/ReciveStock"));
const Viewpurchase = lazy(() => import("./Wholesellar/Viewpurchase"));
const EditPurchae = lazy(() => import("./Wholesellar/EditPurchae"));

// Expense Pages
const Addexpens = lazy(() => import("./Admin/Addexpens"));
const Viewexpenses = lazy(() => import("./Admin/Viewexpenses"));
const Editexpense = lazy(() => import("./Admin/Editexpense"));

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />

      <Suspense
        fallback={
          <div
            style={{
              minHeight: "100vh",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              fontSize: "18px",
              fontWeight: "600",
            }}
          >
            Loading Page...
          </div>
        }
      >
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<AuthRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/ragister" element={<Ragister />} />
          <Route path="/drawer" element={<Drawers1 />} />
          <Route path="/admindrawer" element={<AdminDrawer />} />
          <Route path="/forget" element={<Forgetemail />} />
          <Route path="/otp/:email" element={<Otp />} />
          <Route path="/reset/pass" element={<Resetpass />} />

          {/* User Protected Routes */}
          <Route element={<ProtectedRoute allowedRole="User" />}>
            <Route path="/home" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/contect" element={<Contect />} />
            <Route path="/view-product" element={<ViewProduct />} />
            <Route path="/view-single/:id" element={<SingleViewByUser />} />
            <Route path="/user/myorder" element={<Myorder />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/user/payment/:id" element={<Payment />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/user/review" element={<Myreview />} />
            <Route path="/user/return-refund/:id" element={<Returnform />} />
            <Route path="/user/viewreturn" element={<ViewReturn />} />
            <Route path="/user/profile-edit/:id" element={<EditUser />} />
          </Route>

          {/* Admin Protected Routes */}
          <Route element={<ProtectedRoute allowedRole="Admin" />}>
            <Route path="/admin/home" element={<AdminHome />} />
            <Route path="/admin/add-product" element={<Addproduct />} />
            <Route path="/admin/view-product" element={<Viewproduct />} />
            <Route path="/admin/edit-product/:id" element={<Editproduct />} />
            <Route path="/admin/single/view/:id" element={<Singleview />} />
            <Route path="/admin/vieworder" element={<ViewOrder />} />
            <Route path="/admin/contectsreq" element={<ContectView />} />
            <Route path="/admin/viewuser" element={<Users />} />
            <Route path="/admin/notification" element={<Notification />} />
            <Route path="/admin/viewreview" element={<Allreview />} />
            <Route path="/admin/addcoupan" element={<Addcoupan />} />
            <Route path="/admin/addwholesaller" element={<Add />} />
            <Route path="/admin/viewsellar" element={<Viewsellar />} />
            <Route path="/admin/viewcoupan" element={<Viewcoupan />} />
            <Route path="/admin/addwerehouse" element={<Addwehouse/>}/>
            <Route path="/admin/viewwerhouse" element={<Viewwerhouse/>}/>
            <Route path="/admin/stockwise" element={<Inventory/>}/>
            <Route
              path="/admin/viewsingle/:id"
              element={<Viewsinglecoupan />}
            />
            <Route path="/admin/viewrequestbyadmin" element={<Viewreturn />} />
            <Route path="/admin/viewrefund" element={<Viewrefund />} />

            <Route path="/admin/viewinvoice" element={<Invoice />} />

            <Route
              path="/admin/addpurchaseorder"
              element={<Addpurchaseorder />}
            />
            <Route path="/admin/recivestock" element={<ReciveStock />} />
            <Route path="/admin/viewpurchaseorder" element={<Viewpurchase />} />
            <Route
              path="/admin/editpurchaseorder/:id"
              element={<EditPurchae />}
            />

            <Route path="/admin/edit" element={<Editadmin />} />
            <Route path="/admin/viewpayment" element={<Paymentview />} />

            <Route
              path="/admin/createpaymentorder/:id"
              element={<CreatePayment />}
            />

            <Route
              path="/admin/viewsellarpayment"
              element={<ViewSellarPayment />}
            />

            <Route
              path="/admin/viewallpaymentbyadmin"
              element={<ViewPaymentsellar />}
            />

            {/* Expense Routes */}
            <Route path="/admin/expense" element={<Viewexpenses />} />
            <Route path="/admin/add-expense" element={<Addexpens />} />
            <Route path="/admin/edit-expense/:id" element={<Editexpense />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
