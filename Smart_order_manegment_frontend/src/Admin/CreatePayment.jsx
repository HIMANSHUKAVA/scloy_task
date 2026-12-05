import axios from "axios";
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Divider from "@mui/material/Divider";
import Chip from "@mui/material/Chip";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import InputAdornment from "@mui/material/InputAdornment";
import CircularProgress from "@mui/material/CircularProgress";

import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import PaymentsIcon from "@mui/icons-material/Payments";
import StoreIcon from "@mui/icons-material/Store";

import Swal from "sweetalert2";
import AdminDrawer from "./AdminDrawer";
import PageHeader from "../ReuseComponent/PageHeader";

export default function CreatePayment() {
  const [deta, setdeta] = useState(null);
  const [loading, setLoading] = useState(true);

  const [paymentType, setPaymentType] = useState("Partial Payment");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [notes, setNotes] = useState("");

  const navigate = useNavigate();
  const { id } = useParams();

  const api_url = import.meta.env.VITE_API_URL;

  const location = useLocation();

  const isFromOrder = location.state?.from === "view payment";

  // Fetch Purchase Order
  useEffect(() => {
    const fetchPurchaseOrder = async () => {
      setLoading(true);

      try {
        const res = await axios.get(
          `${api_url}/purchase/viewpurchaseorder/${id}`,
          {
            withCredentials: true,
          },
        );

        setdeta(res.data.data);
      } catch (error) {
        console.error("Error fetching purchase order:", error);

        Swal.fire({
          title: "Error",
          text:
            error.response?.data?.message || "Unable to load purchase order.",
          icon: "error",
          confirmButtonColor: "#4F46E5",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchPurchaseOrder();
  }, [id, api_url]);

  // Loading
  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <CircularProgress />
        <Typography color="text.secondary">
          Loading Purchase Order...
        </Typography>
      </Box>
    );
  }

  // Data Not Found
  if (!deta) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography variant="h6" fontWeight={700}>
          Purchase Order Not Found
        </Typography>

        <Button
          variant="contained"
          onClick={() => navigate(-1)}
          sx={{ mt: 2, textTransform: "none" }}
        >
          Go Back
        </Button>
      </Box>
    );
  }

  // Payment Calculations
  const totalAmount = Number(deta.Grand_Total || 0);
  const totalPaid = Number(deta.Total_Paid || 0);

  const remainingAmount =
    deta.Remaining_Amount !== undefined
      ? Number(deta.Remaining_Amount)
      : Math.max(0, totalAmount - totalPaid);

  const currentAmount =
    paymentType === "Full Payment"
      ? remainingAmount
      : Number(paymentAmount || 0);

  const afterPayment = Math.max(0, remainingAmount - currentAmount);

  const wholesaler = deta.Wholesaler_ID || {};

  // Currency Format
  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString("en-IN");
  };

  // Handle Payment
  const handlpayment = async () => {
    if (remainingAmount <= 0) {
      return Swal.fire({
        title: "Already Paid",
        text: "There is no remaining amount for this purchase order.",
        icon: "info",
        confirmButtonColor: "#4F46E5",
      });
    }

    if (!Number.isFinite(currentAmount) || currentAmount <= 0) {
      return Swal.fire({
        title: "Invalid Amount",
        text: "Please enter a valid payment amount.",
        icon: "warning",
        confirmButtonColor: "#4F46E5",
      });
    }

    if (currentAmount > remainingAmount) {
      return Swal.fire({
        title: "Amount Exceeded",
        text: "Payment amount cannot exceed the remaining amount.",
        icon: "warning",
        confirmButtonColor: "#4F46E5",
      });
    }

    const confirm = await Swal.fire({
      title: "Confirm Payment?",
      text: `Are you sure you want to pay ₹${formatAmount(currentAmount)}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Pay Now",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#4F46E5",
      cancelButtonColor: "#64748B",
    });

    if (!confirm.isConfirmed) return;

    const payment = {
      Purchase_Order_ID: id,
      Wholesaler_ID: wholesaler._id,
      Amount: currentAmount,
      Payment_Method: paymentMethod,
      Payment_Date: Date.now(),
      Payment_Status: "Success",
      Paid_By: localStorage.getItem("userId"),
      Notes: notes,
    };

    try {
      const res = await axios.post(
        `${api_url}/sellarpayment/admin/createsellarpayment`,
        payment,
        {
          withCredentials: true,
        },
      );

      await Swal.fire({
        title: "Payment Successful!",
        text: res.data.message || "Payment recorded successfully.",
        icon: "success",
        confirmButtonText: "Done",
        confirmButtonColor: "#4F46E5",
      });

      navigate("/admin/home");
    } catch (error) {
      Swal.fire({
        title: "Payment Failed!",
        text:
          error.response?.data?.message ||
          "Something went wrong. Please try again.",
        icon: "error",
        confirmButtonColor: "#DC2626",
      });
    }
  };

  return (
    <AdminDrawer>
      <Box
        sx={{
          p: { xs: 2, md: 4 },
          bgcolor: "#f5f7fb",
          minHeight: "100vh",
        }}
      >
        <PageHeader
          backPath={
            isFromOrder
              ? "/admin/viewallpaymentbyadmin"
              : "/admin/viewsellarpayment"
          }
          breadcrumbs={
            isFromOrder
              ? [
                  { label: "Dashboard", path: "/admin/home" },
                  { label: "purchase order", path: "/admin/viewpurchaseorder" },
                  {
                    label: "view payment history",
                    path: "/admin/viewallpaymentbyadmin",
                  },

                  { label: "payment gatway" },
                ]
              : [
                  { label: "Dashboard", path: "/admin/home" },
                  { label: "purchase order", path: "/admin/viewpurchaseorder" },
                  {
                    label: "view suplier wise payment",
                    path: "/admin/viewsellarpayment",
                  },

                  { label: "Payment Gatway" },
                ]
          }
        />
        {/* Header */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          sx={{
            alignItems: { xs: "flex-start", sm: "center" },
            justifyContent: "space-between",
          }}
          spacing={2}
          mb={3}
        >
          <Box>
            <Typography variant="h5" fontWeight={700}>
              Purchase Payment
            </Typography>

            <Typography color="text.secondary" mt={0.5}>
              Manage supplier payments and outstanding balances
            </Typography>
          </Box>

          <Chip
            label={deta.Payment_Status || "Unpaid"}
            color={
              deta.Payment_Status === "Paid"
                ? "success"
                : deta.Payment_Status === "Partially Paid"
                  ? "warning"
                  : "error"
            }
          />
        </Stack>

        {/* Purchase Order Details */}
        <Card sx={{ borderRadius: 3, mb: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: "center" }}
              mb={2}
            >
              <ReceiptLongIcon color="primary" />

              <Typography fontWeight={700} variant="h6">
                Purchase Order Details
              </Typography>
            </Stack>

            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Typography color="text.secondary" variant="body2">
                  PO Number
                </Typography>

                <Typography fontWeight={600}>{deta.PO_Number}</Typography>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Typography color="text.secondary" variant="body2">
                  Order Date
                </Typography>

                <Typography fontWeight={600}>
                  {deta.Order_Date
                    ? new Date(deta.Order_Date).toLocaleDateString("en-IN")
                    : "-"}
                </Typography>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Typography color="text.secondary" variant="body2">
                  Expected Delivery
                </Typography>

                <Typography fontWeight={600}>
                  {deta.Expected_Delivery_Date
                    ? new Date(deta.Expected_Delivery_Date).toLocaleDateString(
                        "en-IN",
                      )
                    : "-"}
                </Typography>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Typography color="text.secondary" variant="body2">
                  Order Status
                </Typography>

                <Chip label={deta.Status || "-"} size="small" color="info" />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Supplier Details */}
        <Card sx={{ borderRadius: 3, mb: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: "center" }}
              mb={2}
            >
              <StoreIcon color="primary" />

              <Typography fontWeight={700} variant="h6">
                Supplier Details
              </Typography>
            </Stack>

            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Typography color="text.secondary" variant="body2">
                  Supplier Name
                </Typography>

                <Typography fontWeight={600}>
                  {wholesaler.Wholesaler_Name || "-"}
                </Typography>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Typography color="text.secondary" variant="body2">
                  Company Name
                </Typography>

                <Typography fontWeight={600}>
                  {wholesaler.Company_Name || "-"}
                </Typography>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Typography color="text.secondary" variant="body2">
                  Mobile Number
                </Typography>

                <Typography fontWeight={600}>
                  {wholesaler.Mobile_number || "-"}
                </Typography>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Typography color="text.secondary" variant="body2">
                  Email
                </Typography>

                <Typography fontWeight={600}>
                  {wholesaler.Email || "-"}
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Product Details */}
        <Card sx={{ borderRadius: 3, mb: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={700} mb={2}>
              Purchase Items
            </Typography>

            <Box sx={{ overflowX: "auto" }}>
              <Table sx={{ minWidth: 600 }}>
                <TableHead sx={{ bgcolor: "#f5f7fb" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Product Name</TableCell>

                    <TableCell align="center" sx={{ fontWeight: 700 }}>
                      Quantity
                    </TableCell>

                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                      Purchase Price
                    </TableCell>

                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                      Total
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {(deta.Products || []).map((item, index) => (
                    <TableRow key={item._id || index}>
                      <TableCell>
                        <Typography fontWeight={600}>
                          {item.Product_Name}
                        </Typography>
                      </TableCell>

                      <TableCell align="center">{item.Quantity}</TableCell>

                      <TableCell align="right">
                        ₹{formatAmount(item.Purchase_Price)}
                      </TableCell>

                      <TableCell align="right">
                        ₹{formatAmount(item.Total)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>

            <Stack sx={{ alignItems: "flex-end" }} spacing={1} mt={3}>
              <Typography>Subtotal: ₹{formatAmount(deta.Subtotal)}</Typography>

              <Typography>Tax ({deta.Tax || 0}%)</Typography>

              <Divider sx={{ width: 220 }} />

              <Typography variant="h6" fontWeight={700} color="primary">
                Grand Total: ₹{formatAmount(totalAmount)}
              </Typography>
            </Stack>
          </CardContent>
        </Card>

        {/* Payment Summary */}
        <Grid container spacing={2} mb={3}>
          {[
            {
              title: "Grand Total",
              amount: totalAmount,
              color: "#2563eb",
            },
            {
              title: "Already Paid",
              amount: totalPaid,
              color: "#16a34a",
            },
            {
              title: "Pending Amount",
              amount: remainingAmount,
              color: "#ea580c",
            },
          ].map((item) => (
            <Grid size={{ xs: 12, sm: 4 }} key={item.title}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: 3,
                  border: "1px solid #e5e7eb",
                  borderLeft: `4px solid ${item.color}`,
                }}
              >
                <Typography color="text.secondary" variant="body2">
                  {item.title}
                </Typography>

                <Typography variant="h5" fontWeight={700} mt={1}>
                  ₹{formatAmount(item.amount)}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>

        {/* Payment Form */}
        <Card sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: "center" }}
              mb={2}
            >
              <PaymentsIcon color="primary" />

              <Typography variant="h6" fontWeight={700}>
                Make Payment
              </Typography>
            </Stack>

            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  select
                  fullWidth
                  label="Payment Type"
                  value={paymentType}
                  onChange={(e) => {
                    setPaymentType(e.target.value);
                    setPaymentAmount("");
                  }}
                >
                  <MenuItem value="Full Payment">Full Payment</MenuItem>

                  <MenuItem value="Partial Payment">Partial Payment</MenuItem>
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  type="number"
                  label="Payment Amount"
                  value={
                    paymentType === "Full Payment"
                      ? remainingAmount
                      : paymentAmount
                  }
                  disabled={paymentType === "Full Payment"}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">₹</InputAdornment>
                      ),
                    },
                    htmlInput: {
                      min: 1,
                      max: remainingAmount,
                    },
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  select
                  fullWidth
                  label="Payment Method"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <MenuItem value="UPI">UPI</MenuItem>
                  <MenuItem value="Cash">Cash</MenuItem>
                  <MenuItem value="Bank Transfer">Bank Transfer</MenuItem>
                  <MenuItem value="Cheque">Cheque</MenuItem>
                </TextField>
              </Grid>

              <Grid size={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Payment Notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Enter payment remarks..."
                />
              </Grid>

              <Grid size={12}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    bgcolor: "#f5f7fb",
                    borderRadius: 2,
                  }}
                >
                  <Stack
                    direction="row"
                    sx={{ justifyContent: "space-between" }}
                    mb={1}
                    gap={2}
                  >
                    <Typography color="text.secondary">
                      Remaining After This Payment
                    </Typography>

                    <Typography fontWeight={700}>
                      ₹{formatAmount(afterPayment)}
                    </Typography>
                  </Stack>

                  <Chip
                    size="small"
                    color={
                      currentAmount > 0 && afterPayment === 0
                        ? "success"
                        : "warning"
                    }
                    label={
                      currentAmount > 0 && afterPayment === 0
                        ? "Full Payment"
                        : "Partial Payment"
                    }
                  />

                  <Box sx={{ mt: 2 }}>
                    <Button
                      onClick={handlpayment}
                      variant="contained"
                      disabled={remainingAmount <= 0}
                      sx={{
                        px: 4,
                        py: 1.2,
                        borderRadius: 2,
                        textTransform: "none",
                        fontWeight: 600,
                        fontSize: "15px",
                        backgroundColor: "#4F46E5",
                        color: "#fff",
                        boxShadow: "0 3px 8px rgba(79, 70, 229, 0.2)",
                        transition: "all 0.3s ease",

                        "&:hover": {
                          backgroundColor: "#3730A3",
                          boxShadow: "0 5px 14px rgba(79, 70, 229, 0.3)",
                          transform: "translateY(-2px)",
                        },

                        "&:active": {
                          transform: "scale(0.97)",
                        },
                      }}
                    >
                      Payment
                    </Button>
                  </Box>
                </Paper>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Box>
    </AdminDrawer>
  );
}
