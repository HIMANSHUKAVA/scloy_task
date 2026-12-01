import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import Divider from "@mui/material/Divider";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import Alert from "@mui/material/Alert";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import LockIcon from "@mui/icons-material/Lock";
import SecurityIcon from "@mui/icons-material/Security";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import PaymentsIcon from "@mui/icons-material/Payments";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";

import Drawers1 from "../Component/Drawers1";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";

export default function Payment() {
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [order, setOrder] = useState(null);
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);

  const { id } = useParams();
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  // Fetch Order and Payment Details
  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);

        const res = await axios.get(
          `http://localhost:5600/order/user/single-order/${id.trim()}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        setOrder(res.data.deta);
        setPayment(res.data.payment);
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Unable to Load Order",
          text:
            error.response?.data?.message ||
            "Something went wrong while loading payment details.",
          confirmButtonColor: "#4f46e5",
        }).then(() => navigate("/user/myorders"));
      } finally {
        setLoading(false);
      }
    };

    if (id && token) {
      fetchDetails();
    }
  }, [id, token, navigate]);

  const paymentOptions = [
    {
      value: "UPI",
      label: "UPI Payment",
      description: "Google Pay, PhonePe, Paytm",
      icon: <AccountBalanceWalletIcon />,
    },
    {
      value: "Card",
      label: "Credit / Debit Card",
      description: "Visa, Mastercard, RuPay",
      icon: <CreditCardIcon />,
    },
    {
      value: "Net Banking",
      label: "Net Banking",
      description: "Pay using your bank account",
      icon: <AccountBalanceIcon />,
    },
  ];

  // Payment Success
  const handlpaymentsuccess = async () => {
    if (!payment?._id || !order?._id) return;

    const result = await Swal.fire({
      title: "Confirm Payment?",
      html: `You are about to pay <b>₹${Number(order.grandTotal).toLocaleString("en-IN")}</b> using <b>${paymentMethod}</b>.`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Pay Now",
      cancelButtonText: "Go Back",
      confirmButtonColor: "#4f46e5",
      cancelButtonColor: "#64748b",
    });

    if (!result.isConfirmed) return;

    setPaymentLoading(true);

    try {
      const res = await axios.put(
        `http://localhost:5600/payment/user/updatepaymentstatus/${payment._id}`,
        {
          Payment_Status: "Paid",
          Payment_Method: paymentMethod,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setPayment(
        res.data.deta || {
          ...payment,
          Payment_Status: "Paid",
          Payment_Method: paymentMethod,
        },
      );

      await Swal.fire({
        icon: "success",
        title: "Payment Successful!",
        text:
          res.data.message || "Your payment has been completed successfully.",
        confirmButtonText: "Continue",
        confirmButtonColor: "#16a34a",
      });

      if (result.isConfirmed) {
        try {
          const invoiceRes = await axios.get(
            `http://localhost:5600/pdf/user/${order._id}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              responseType: "blob",
            },
          );

          const pdfBlob = new Blob([invoiceRes.data], {
            type: "application/pdf",
          });

          const pdfUrl = window.URL.createObjectURL(pdfBlob);

          window.open(pdfUrl, "_blank");
        } catch (error) {
          console.log(error);
          Swal.fire("Error", "Invoice open nahi ho paya", "error");
        }
      }

      navigate("/home");

      navigate("/home");
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Payment Failed!",
        text:
          error.response?.data?.message ||
          "Unable to complete payment. Please try again.",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setPaymentLoading(false);
    }
  };

  // Cancel Payment
  const handleCancelPayment = async () => {
    if (!payment?._id) return;

    const result = await Swal.fire({
      title: "Cancel Payment?",
      text: "Your payment will be marked as failed. You can retry it later.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Cancel Payment",
      cancelButtonText: "Continue Payment",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
    });

    if (!result.isConfirmed) return;

    setCancelLoading(true);

    try {
      const res = await axios.put(
        `http://localhost:5600/payment/user/updatepaymentstatusfailed/${payment._id}`,
        {
          Payment_Status: "Failed",
          Failure_Reason: "Payment cancelled by user",
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      await Swal.fire({
        icon: "success",
        title: "Payment Cancelled",
        text: res.data.message || "Your payment has been cancelled.",
        confirmButtonColor: "#4f46e5",
      });

      navigate("/user/home");
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Unable to Cancel",
        text: error.response?.data?.message || "Something went wrong.",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setCancelLoading(false);
    }
  };

  const formatPrice = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const statusColor = {
    Pending: "warning",
    Paid: "success",
    Failed: "error",
  };

  const isPaid = payment?.Payment_Status === "Paid";
  const isFailed = payment?.Payment_Status === "Failed";

  // Loading Screen
  if (loading) {
    return (
      <Drawers1>
        <Box
          sx={{
            minHeight: "80vh",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <CircularProgress />
          <Typography color="text.secondary">
            Loading payment details...
          </Typography>
        </Box>
      </Drawers1>
    );
  }

  if (!order || !payment) {
    return (
      <Drawers1>
        <Box sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="h6">Payment details not found</Typography>
          <Button
            variant="contained"
            sx={{ mt: 2 }}
            onClick={() => navigate("/user/myorders")}
          >
            Back to My Orders
          </Button>
        </Box>
      </Drawers1>
    );
  }

  return (
    <Drawers1>
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#f5f7fb",
          p: { xs: 2, sm: 3, md: 4 },
        }}
      >
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box
              sx={{
                width: 48,
                height: 48,
                bgcolor: "#eef2ff",
                color: "#4f46e5",
                borderRadius: 2.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <PaymentsIcon fontSize="large" />
            </Box>

            <Box>
              <Typography
                variant="h4"
                fontWeight={800}
                color="#172554"
                sx={{ fontSize: { xs: 25, md: 32 } }}
              >
                Secure Checkout
              </Typography>

              <Typography color="text.secondary" fontSize={14}>
                Complete your payment to process your order.
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 2 }}>
            <LockIcon sx={{ fontSize: 16, color: "#16a34a" }} />
            <Typography variant="caption" color="text.secondary">
              Secure Dummy Payment Simulation
            </Typography>
          </Stack>
        </Box>

        <Grid container spacing={3}>
          {/* Left Payment Section */}
          <Grid item xs={12} md={7}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, sm: 3 },
                borderRadius: 3,
                border: "1px solid #e5e7eb",
                bgcolor: "#fff",
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center" mb={1}>
                <ShoppingBagOutlinedIcon sx={{ color: "#4f46e5" }} />

                <Typography variant="h6" fontWeight={800}>
                  Payment Method
                </Typography>
              </Stack>

              <Typography color="text.secondary" fontSize={14} mb={3}>
                Choose your preferred payment option.
              </Typography>

              {/* Payment Status */}
              <Alert
                severity={isPaid ? "success" : isFailed ? "error" : "warning"}
                sx={{ mb: 3, borderRadius: 2 }}
              >
                Payment Status: {payment.Payment_Status}
              </Alert>

              <RadioGroup
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <Stack spacing={2}>
                  {paymentOptions.map((option) => {
                    const selected = paymentMethod === option.value;

                    return (
                      <Paper
                        key={option.value}
                        variant="outlined"
                        sx={{
                          borderRadius: 2.5,
                          border: selected
                            ? "1.5px solid #4f46e5"
                            : "1px solid #e5e7eb",
                          bgcolor: selected ? "#f5f7ff" : "#fff",
                          transition: "all 0.2s ease",
                          "&:hover": {
                            borderColor: "#818cf8",
                          },
                        }}
                      >
                        <FormControlLabel
                          value={option.value}
                          disabled={isPaid || paymentLoading || cancelLoading}
                          control={
                            <Radio
                              sx={{
                                color: "#94a3b8",
                                "&.Mui-checked": {
                                  color: "#4f46e5",
                                },
                              }}
                            />
                          }
                          sx={{
                            m: 0,
                            p: 2,
                            width: "100%",
                            alignItems: "center",
                          }}
                          label={
                            <Stack
                              direction="row"
                              alignItems="center"
                              spacing={2}
                            >
                              <Box
                                sx={{
                                  width: 46,
                                  height: 46,
                                  borderRadius: 2,
                                  bgcolor: "#eef2ff",
                                  color: "#4f46e5",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                {option.icon}
                              </Box>

                              <Box>
                                <Typography fontWeight={700} color="#1e293b">
                                  {option.label}
                                </Typography>

                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                >
                                  {option.description}
                                </Typography>
                              </Box>
                            </Stack>
                          }
                        />
                      </Paper>
                    );
                  })}
                </Stack>
              </RadioGroup>

              <Divider sx={{ my: 3 }} />

              {/* Selected Payment Details */}
              <Typography fontWeight={800} mb={2}>
                Selected Payment Option
              </Typography>

              <Box
                sx={{
                  p: 2.5,
                  bgcolor: "#f8fafc",
                  borderRadius: 2.5,
                  border: "1px solid #e5e7eb",
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Box>
                    <Typography fontWeight={700}>{paymentMethod}</Typography>

                    <Typography variant="caption" color="text.secondary">
                      Dummy payment mode
                    </Typography>
                  </Box>

                  <Chip
                    label="Selected"
                    color="primary"
                    size="small"
                    variant="outlined"
                  />
                </Stack>
              </Box>

              {/* Payment Buttons */}
              {isPaid ? (
                <Alert severity="success" sx={{ mt: 3 }}>
                  Your payment is already completed successfully.
                </Alert>
              ) : (
                <>
                  <Button
                    fullWidth
                    variant="contained"
                    size="large"
                    onClick={handlpaymentsuccess}
                    disabled={paymentLoading || cancelLoading}
                    endIcon={
                      paymentLoading ? (
                        <CircularProgress size={18} color="inherit" />
                      ) : (
                        <ArrowForwardIcon />
                      )
                    }
                    sx={{
                      mt: 3,
                      py: 1.7,
                      borderRadius: 2,
                      textTransform: "none",
                      fontWeight: 800,
                      fontSize: 15,
                      bgcolor: "#4f46e5",
                      boxShadow: "0 5px 14px rgba(79,70,229,0.2)",
                      "&:hover": {
                        bgcolor: "#4338ca",
                      },
                    }}
                  >
                    {paymentLoading
                      ? "Processing Payment..."
                      : isFailed
                        ? `Retry Payment ₹${formatPrice(order.grandTotal)}`
                        : `Pay Now ₹${formatPrice(order.grandTotal)}`}
                  </Button>

                  <Button
                    fullWidth
                    variant="outlined"
                    color="error"
                    onClick={handleCancelPayment}
                    disabled={paymentLoading || cancelLoading}
                    startIcon={
                      cancelLoading ? (
                        <CircularProgress size={17} />
                      ) : (
                        <CancelOutlinedIcon />
                      )
                    }
                    sx={{
                      mt: 1.5,
                      py: 1.4,
                      borderRadius: 2,
                      textTransform: "none",
                      fontWeight: 700,
                    }}
                  >
                    {cancelLoading ? "Cancelling..." : "PAY LATER"}
                  </Button>
                </>
              )}

              <Stack
                direction="row"
                alignItems="center"
                justifyContent="center"
                spacing={1}
                sx={{ mt: 3 }}
              >
                <SecurityIcon sx={{ color: "#16a34a", fontSize: 18 }} />

                <Typography
                  variant="caption"
                  color="text.secondary"
                  textAlign="center"
                >
                  This is a dummy payment. No real money will be charged.
                </Typography>
              </Stack>
            </Paper>
          </Grid>

          {/* Right Order Summary */}
          <Grid item xs={12} md={5}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2.5, sm: 3 },
                borderRadius: 3,
                border: "1px solid #e5e7eb",
                bgcolor: "#fff",
                position: { md: "sticky" },
                top: 20,
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center" mb={3}>
                <ReceiptLongOutlinedIcon sx={{ color: "#4f46e5" }} />

                <Typography variant="h6" fontWeight={800}>
                  Order Summary
                </Typography>
              </Stack>

              {/* Order Number */}
              <Box
                sx={{
                  p: 2.5,
                  borderRadius: 2.5,
                  bgcolor: "#f8fafc",
                  border: "1px solid #e5e7eb",
                  mb: 3,
                }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  fontWeight={700}
                >
                  ORDER NUMBER
                </Typography>

                <Typography
                  fontWeight={800}
                  color="#1e293b"
                  sx={{ wordBreak: "break-word", mt: 0.5 }}
                >
                  {order.orderNumber}
                </Typography>

                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  mt={2}
                >
                  <Typography variant="caption" color="text.secondary">
                    Payment Status
                  </Typography>

                  <Chip
                    label={payment.Payment_Status}
                    size="small"
                    color={statusColor[payment.Payment_Status] || "default"}
                    icon={
                      payment.Payment_Status === "Paid" ? (
                        <CheckCircleOutlineIcon />
                      ) : undefined
                    }
                    sx={{ fontWeight: 700 }}
                  />
                </Stack>
              </Box>

              {/* Products */}
              <Typography fontWeight={700} mb={2}>
                Order Details
              </Typography>

              {order.products?.map((item, index) => (
                <Box
                  key={item.productId || index}
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 2,
                    mb: 2,
                  }}
                >
                  <Box>
                    <Typography fontWeight={700} fontSize={14}>
                      {item.name}
                    </Typography>

                    <Typography variant="caption" color="text.secondary">
                      Quantity: {item.quantity}
                    </Typography>
                  </Box>

                  <Typography fontWeight={700} fontSize={14}>
                    ₹{formatPrice(item.total)}
                  </Typography>
                </Box>
              ))}

              <Divider sx={{ my: 2.5 }} />

              {/* Price Breakdown */}
              <Stack spacing={2}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary" fontSize={14}>
                    Subtotal
                  </Typography>

                  <Typography fontWeight={600}>
                    ₹{formatPrice(order.subtotal)}
                  </Typography>
                </Stack>

                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary" fontSize={14}>
                    Tax
                  </Typography>

                  <Typography fontWeight={600}>
                    ₹{formatPrice(order.taxAmount)}
                  </Typography>
                </Stack>
              </Stack>

              <Divider sx={{ my: 2.5 }} />

              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
              >
                <Typography fontWeight={800} fontSize={16}>
                  Total Amount
                </Typography>

                <Typography variant="h5" fontWeight={900} color="#4f46e5">
                  ₹{formatPrice(order.grandTotal)}
                </Typography>
              </Stack>

              {/* Security Card */}
              <Box
                sx={{
                  mt: 3,
                  p: 2.5,
                  bgcolor: "#f0fdf4",
                  border: "1px solid #dcfce7",
                  borderRadius: 2.5,
                }}
              >
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <SecurityIcon sx={{ color: "#16a34a", fontSize: 25 }} />

                  <Box>
                    <Typography fontWeight={800} fontSize={14} color="#166534">
                      Safe & Secure Checkout
                    </Typography>

                    <Typography variant="caption" color="#166534">
                      Your payment is handled through a dummy simulation.
                    </Typography>
                  </Box>
                </Stack>
              </Box>

              <Button
                fullWidth
                variant="text"
                onClick={() => navigate("/user/myorders")}
                sx={{
                  mt: 2,
                  textTransform: "none",
                  color: "#64748b",
                  fontWeight: 700,
                }}
              >
                Back to My Orders
              </Button>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Drawers1>
  );
}
