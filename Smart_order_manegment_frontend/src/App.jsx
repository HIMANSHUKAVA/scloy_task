import React from "react";

import Ragister from "./Component/Ragister";
import Login from "./Component/Login";

import { BrowserRouter, Route, Routes } from "react-router-dom";

import Home from "./Pages/Home";
import About from "./Pages/About";
import Contect from "./Pages/Contect";
import Add from "./Wholesellar/Add";
import ProtectedRoute from "./Component/ProtectedRoute";
import AdminHome from "./Admin/AdminHome";
import Orderchart from "./Chart/Orderchart";
import Productchart from "./Chart/Productchart";
import Addproduct from "./Admin/Addproduct";
import Viewproduct from "./Admin/Viewproduct";
import Editproduct from "./Admin/Editproduct";
import ViewProduct from "./Pages/ViewProduct";
import Drawers1 from "./Component/Drawers1";
import Singleview from "./Admin/Singleview";
import AdminDrawer from "./Admin/AdminDrawer";
import SingleViewByUser from "./Pages/SingleViewByUser";
import Myorder from "./Pages/Myorder";
import Wishlist from "./Pages/Wishlist";
import ViewOrder from "./Admin/ViewOrder";
import Cart from "./Pages/Cart";
import ContectView from "./Admin/ContectView";
import Users from "./Admin/Users";
import Notification from "./Admin/Notification";
import Viewsellar from "./Wholesellar/Viewsellar";
import Addpurchaseorder from "./Wholesellar/Addpurchaseorder";
import ReciveStock from "./Wholesellar/ReciveStock";
import Viewpurchase from "./Wholesellar/Viewpurchase";
import EditPurchae from "./Wholesellar/EditPurchae";
import Editadmin from "./Admin/Editadmin";
import Payment from "./Pages/Payment";
import Paymentview from "./Admin/Paymentview";
import Checkout from "./Pages/Checkout";
import CreatePayment from "./Admin/CreatePayment";
import AuthRedirect from "./Component/AuthRedirect";
import ViewSellarPayment from "./Admin/ViewSellarPayment";
import ViewPaymentsellar from "./Admin/ViewPaymentsellar";
import ScrollToTop from "./Component/ScrollToTop";
import Invoice from "./Admin/Invoice";

export default function App() {
  return (
    <BrowserRouter>
    <ScrollToTop/>

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<AuthRedirect />} />
        <Route path="/login" element={<Login />} />
        <Route path="/ragister" element={<Ragister />} />
        <Route path="/drawer" element={<Drawers1 />} />
        <Route path="/admindrawer" element={<AdminDrawer />} />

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
          <Route path="/admin/addwholesaller" element={<Add />} />
          <Route path="/admin/viewsellar" element={<Viewsellar />} />
          <Route path="/admin/viewinvoice" element={<Invoice/>}/>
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
        </Route>

      
      </Routes>
    </BrowserRouter>
  );
}
