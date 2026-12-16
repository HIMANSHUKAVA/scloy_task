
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
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";

import Swal from "sweetalert2";
import AdminDrawer from "./AdminDrawer";
import PageHeader from "../ReuseComponent/PageHeader";

export default function CreatePayment() {
  const [deta, setdeta] = useState(null);
  const [loading, setLoading] = useState(true);

  const [paymentType, setPaymentType] = useState("Partial Payment");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Bank Transfer");
  const [notes, setNotes] = useState("");

  // Cashgram details
  const [paymentId, setPaymentId] = useState("");
  const [cashgramId, setCashgramId] = useState("");
  const [cashgramLink, setCashgramLink] = useState("");

  // Payment status
  const [paymentStatus, setPaymentStatus] = useState("");
  const [paying, setPaying] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();

  const api_url = import.meta.env.VITE_API_URL;

  const isFromOrder = location.state?.from === "view payment";

  // --------------------------------
  // FETCH PURCHASE ORDER
  // --------------------------------

  useEffect(() => {
    const fetchPurchaseOrder = async () => {
      setLoading(true);

      try {
        const res = await axios.get(
          `${api_url}/purchase/viewpurchaseorder/${id}`,
          {
            withCredentials: true,
          }
        );

        setdeta(res.data.data);
      } catch (error) {
        console.error("Purchase Order Error:", error);

        Swal.fire({
          title: "Error",
          text:
            error.response?.data?.message ||
            "Unable to load purchase order.",
          icon: "error",
          confirmButtonColor: "#4F46E5",
        });
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPurchaseOrder();
    } else {
      setLoading(false);
    }
  }, [id, api_url]);

  // --------------------------------
  // CURRENCY FORMAT
  // --------------------------------

  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });
  };

  // --------------------------------
  // LOADING
  // --------------------------------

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

  // --------------------------------
  // DATA NOT FOUND
  // --------------------------------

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

  // --------------------------------
  // PAYMENT CALCULATIONS
  // --------------------------------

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

  const afterPayment = Math.max(
    0,
    remainingAmount - currentAmount
  );

  const wholesaler = deta.Wholesaler_ID || {};

  // --------------------------------
  // CREATE CASHGRAM
  // --------------------------------

  const handleCreateCashgram = async () => {
    if (remainingAmount <= 0) {
      return Swal.fire({
        title: "Already Paid",
        text: "No remaining amount for this purchase order.",
        icon: "info",
        confirmButtonColor: "#4F46E5",
      });
    }

    if (!Number.isFinite(currentAmount) || currentAmount < 1) {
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
        text: "Payment amount cannot exceed remaining amount.",
        icon: "warning",
        confirmButtonColor: "#4F46E5",
      });
    }

    if (!wholesaler._id) {
      return Swal.fire({
        title: "Wholesaler Not Found",
        text: "Purchase order does not contain wholesaler details.",
        icon: "error",
        confirmButtonColor: "#4F46E5",
      });
    }

    if (!wholesaler.Mobile_number) {
      return Swal.fire({
        title: "Mobile Number Required",
        text: "Please add a mobile number to the wholesaler record.",
        icon: "warning",
        confirmButtonColor: "#4F46E5",
      });
    }

    const confirm = await Swal.fire({
      title: "Create Cashgram?",
      html: `
        <div style="text-align:left">
          <p><b>Supplier:</b> ${String(
            wholesaler.Wholesaler_Name || "-"
          )}</p>
          <p><b>Amount:</b> ₹${formatAmount(currentAmount)}</p>
          <p><b>Payment Method:</b> ${paymentMethod}</p>
          <p><b>Mobile:</b> ${String(
            wholesaler.Mobile_number || "-"
          )}</p>
        </div>
      `,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Create Cashgram",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#4F46E5",
      cancelButtonColor: "#64748B",
    });

    if (!confirm.isConfirmed) return;

    setPaying(true);

    const payment = {
      Purchase_Order_ID: id,
      Wholesaler_ID: wholesaler._id,
      Amount: currentAmount,
      Payment_Method: paymentMethod,
      Notes: notes,
    };

    try {
      const res = await axios.post(
        `${api_url}/sellarpayment/admin/createsellarpayment`,
        payment,
        {
          withCredentials: true,
        }
      );

      const responseData = res.data.data || {};

      const createdPayment = responseData.payment;

      if (!createdPayment?._id) {
        throw new Error(
          "Payment record was not returned by the server."
        );
      }

      setPaymentId(createdPayment._id);
      setCashgramId(
        responseData.cashgramId ||
        createdPayment.Transaction_ID ||
        ""
      );
      setCashgramLink(responseData.cashgramLink || "");
      setPaymentStatus(
        createdPayment.Payment_Status || "Pending"
      );

      await Swal.fire({
        title: "Cashgram Created",
        text: responseData.message ||
          "Cashgram request has been submitted.",
        icon: "success",
        confirmButtonColor: "#4F46E5",
      });
    } catch (error) {
      console.error("Cashgram Creation Error:", error);
      // console.log("Backend Response:", error.response?.data);

      Swal.fire({
        title: "Cashgram Creation Failed",
        text:
          error.response?.data?.message ||
          error.message ||
          "Unable to create Cashgram.",
        icon: "error",
        confirmButtonColor: "#DC2626",
      });
    } finally {
      setPaying(false);
    }
  };

  // --------------------------------
  // VERIFY CASHGRAM
  // --------------------------------

  const handleVerifyCashgram = async () => {
    if (!paymentId) {
      return Swal.fire({
        title: "Payment Not Found",
        text: "Please create a Cashgram first.",
        icon: "warning",
        confirmButtonColor: "#4F46E5",
      });
    }

    setVerifying(true);

    try {
      const res = await axios.get(
        `${api_url}/sellarpayment/admin/verifycashfree/${paymentId}`,
        {
          withCredentials: true,
        }
      );

      const responseData = res.data.data || {};
      const paymentData = responseData.payment || responseData;

      const status = paymentData.Payment_Status;

      setPaymentStatus(status || "Pending");

      if (status === "Success") {
        await Swal.fire({
          title: "Payment Successful",
          text: "Cashgram has been redeemed successfully.",
          icon: "success",
          confirmButtonColor: "#4F46E5",
        });

        window.location.reload();
      } else if (status === "Failed") {
        Swal.fire({
          title: "Payment Failed",
          text: "Cashgram payment was not completed.",
          icon: "error",
          confirmButtonColor: "#DC2626",
        });
      } else {
        Swal.fire({
          title: "Payment Pending",
          text:
            "Cashgram has not been redeemed yet. Verify again after the wholesaler completes payment.",
          icon: "info",
          confirmButtonColor: "#4F46E5",
        });
      }
    } catch (error) {
      console.error("Cashgram Verification Error:", error);
      // console.log("Backend Response:", error.response?.data);

      Swal.fire({
        title: "Verification Failed",
        text:
          error.response?.data?.message ||
          "Unable to verify Cashgram.",
        icon: "error",
        confirmButtonColor: "#DC2626",
      });
    } finally {
      setVerifying(false);
    }
  };

  // --------------------------------
  // COPY CASHGRAM LINK
  // --------------------------------

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(cashgramLink);

      Swal.fire({
        title: "Copied",
        text: "Cashgram link copied successfully.",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Copy Error:", error);

      Swal.fire({
        title: "Copy Failed",
        text: "Unable to copy the link. Please copy it manually.",
        icon: "error",
      });
    }
  };

  // --------------------------------
  // OPEN CASHGRAM LINK
  // --------------------------------

  const handleOpenCashgram = () => {
    if (cashgramLink) {
      window.open(cashgramLink, "_blank", "noopener,noreferrer");
    }
  };

  // --------------------------------
  // UI
  // --------------------------------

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
                  { label: "Purchase Order", path: "/admin/viewpurchaseorder" },
                  {
                    label: "View Payment History",
                    path: "/admin/viewallpaymentbyadmin",
                  },
                  { label: "Cashgram Payment" },
                ]
              : [
                  { label: "Dashboard", path: "/admin/home" },
                  { label: "Purchase Order", path: "/admin/viewpurchaseorder" },
                  {
                    label: "Supplier Payment",
                    path: "/admin/viewsellarpayment",
                  },
                  { label: "Cashgram Payment" },
                ]
          }
        />

        {/* HEADER */}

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
              Create and verify supplier Cashgram payments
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

        {/* PURCHASE ORDER DETAILS */}

        <Card sx={{ borderRadius: 3, mb: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Stack direction="row" spacing={1} alignItems="center" mb={2}>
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
                <Typography fontWeight={600}>
                  {deta.PO_Number}
                </Typography>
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
                    ? new Date(
                        deta.Expected_Delivery_Date
                      ).toLocaleDateString("en-IN")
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

        {/* SUPPLIER DETAILS */}

        <Card sx={{ borderRadius: 3, mb: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Stack direction="row" spacing={1} alignItems="center" mb={2}>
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

        {/* PURCHASE ITEMS */}

        <Card sx={{ borderRadius: 3, mb: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={700} mb={2}>
              Purchase Items
            </Typography>

            <Box sx={{ overflowX: "auto" }}>
              <Table sx={{ minWidth: 600 }}>
                <TableHead sx={{ bgcolor: "#f5f7fb" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>
                      Product Name
                    </TableCell>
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

                      <TableCell align="center">
                        {item.Quantity}
                      </TableCell>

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

            <Stack alignItems="flex-end" spacing={1} mt={3}>
              <Typography>
                Subtotal: ₹{formatAmount(deta.Subtotal)}
              </Typography>

              <Typography>
                Tax ({deta.Tax || 0}%): ₹
                {formatAmount(
                  (Number(deta.Subtotal || 0) *
                    Number(deta.Tax || 0)) /
                    100
                )}
              </Typography>

              <Divider sx={{ width: 220 }} />

              <Typography variant="h6" fontWeight={700} color="primary">
                Grand Total: ₹{formatAmount(totalAmount)}
              </Typography>
            </Stack>
          </CardContent>
        </Card>

        {/* PAYMENT SUMMARY */}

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
              title: "Remaining Amount",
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

        {/* PAYMENT FORM */}

        <Card sx={{ borderRadius: 3, mt: 4 }}>
          <CardContent sx={{ p: 3 }}>
            <Stack direction="row" spacing={1} alignItems="center" mb={2}>
              <PaymentsIcon color="primary" />

              <Typography variant="h6" fontWeight={700}>
                Create Supplier Cashgram
              </Typography>
            </Stack>

            <Typography variant="body2" color="text.secondary" mb={2}>
              A Cashgram link will be generated for the wholesaler.
              The wholesaler can redeem the link to receive the payment.
            </Typography>

            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={3}>
              {/* PAYMENT TYPE */}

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
                  disabled={Boolean(paymentId)}
                >
                  <MenuItem value="Full Payment">
                    Full Payment
                  </MenuItem>
                  <MenuItem value="Partial Payment">
                    Partial Payment
                  </MenuItem>
                </TextField>
              </Grid>

              {/* PAYMENT AMOUNT */}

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
                  disabled={
                    paymentType === "Full Payment" ||
                    Boolean(paymentId)
                  }
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          ₹
                        </InputAdornment>
                      ),
                    },
                    htmlInput: {
                      min: 1,
                      max: remainingAmount,
                    },
                  }}
                />
              </Grid>

              {/* PAYMENT METHOD */}

              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  select
                  fullWidth
                  label="Payment Method"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  disabled={Boolean(paymentId)}
                >
                  <MenuItem value="Cash">Cash</MenuItem>
                  <MenuItem value="UPI">UPI</MenuItem>
                  <MenuItem value="Bank Transfer">
                    Bank Transfer
                  </MenuItem>
                  <MenuItem value="Cheque">Cheque</MenuItem>
                </TextField>
              </Grid>

              {/* SUPPLIER MOBILE */}

              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Wholesaler Mobile Number"
                  value={wholesaler.Mobile_number || ""}
                  disabled
                />
              </Grid>

              {/* SUPPLIER EMAIL */}

              <Grid size={12}>
                <TextField
                  fullWidth
                  label="Wholesaler Email"
                  value={wholesaler.Email || ""}
                  disabled
                />
              </Grid>

              {/* NOTES */}

              <Grid size={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Payment Notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  disabled={Boolean(paymentId)}
                  placeholder="Enter payment remarks..."
                />
              </Grid>

              {/* REMAINING AMOUNT */}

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
                    justifyContent="space-between"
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
                      onClick={handleCreateCashgram}
                      variant="contained"
                      disabled={
                        remainingAmount <= 0 ||
                        paying ||
                        Boolean(paymentId)
                      }
                      sx={{
                        px: 4,
                        py: 1.2,
                        borderRadius: 2,
                        textTransform: "none",
                        fontWeight: 600,
                        fontSize: "15px",
                        backgroundColor: "#4F46E5",
                        "&:hover": {
                          backgroundColor: "#3730A3",
                        },
                      }}
                    >
                      {paying ? (
                        <>
                          <CircularProgress
                            size={18}
                            color="inherit"
                            sx={{ mr: 1 }}
                          />
                          Creating Cashgram...
                        </>
                      ) : (
                        "Create Cashgram Payment Link"
                      )}
                    </Button>
                  </Box>

                  {/* CASHGRAM RESULT */}

                  {paymentId && (
                    <Box sx={{ mt: 3 }}>
                      <Divider sx={{ mb: 2 }} />

                      <Typography fontWeight={700} mb={2}>
                        Cashgram Payment Details
                      </Typography>

                      <Stack spacing={1.5}>
                        <Typography variant="body2">
                          Payment ID: {paymentId}
                        </Typography>

                        <Typography variant="body2">
                          Cashgram ID: {cashgramId || "-"}
                        </Typography>

                        <Box>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            mb={1}
                          >
                            Payment Status
                          </Typography>

                          <Chip
                            label={paymentStatus || "Pending"}
                            color={
                              paymentStatus === "Success"
                                ? "success"
                                : paymentStatus === "Failed"
                                  ? "error"
                                  : "warning"
                            }
                          />
                        </Box>

                        {cashgramLink && (
                          <Box>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              mb={1}
                            >
                              Cashgram Link
                            </Typography>

                            <TextField
                              fullWidth
                              size="small"
                              value={cashgramLink}
                              slotProps={{
                                input: {
                                  readOnly: true,
                                },
                              }}
                            />

                            <Stack
                              direction={{ xs: "column", sm: "row" }}
                              spacing={1}
                              mt={2}
                            >
                              <Button
                                variant="outlined"
                                startIcon={<ContentCopyIcon />}
                                onClick={handleCopyLink}
                                sx={{ textTransform: "none" }}
                              >
                                Copy Link
                              </Button>

                              <Button
                                variant="outlined"
                                startIcon={<OpenInNewIcon />}
                                onClick={handleOpenCashgram}
                                sx={{ textTransform: "none" }}
                              >
                                Open Cashgram
                              </Button>
                            </Stack>
                          </Box>
                        )}

                        {!cashgramLink && paymentStatus === "Pending" && (
                          <Typography
                            variant="body2"
                            color="warning.main"
                          >
                            Cashgram link was not returned. Check the
                            Cashfree response before sharing a link.
                          </Typography>
                        )}

                        <Button
                          variant="contained"
                          onClick={handleVerifyCashgram}
                          disabled={
                            verifying ||
                            paymentStatus === "Success"
                          }
                          sx={{
                            alignSelf: "flex-start",
                            textTransform: "none",
                            borderRadius: 2,
                          }}
                        >
                          {verifying ? (
                            <>
                              <CircularProgress
                                size={17}
                                color="inherit"
                                sx={{ mr: 1 }}
                              />
                              Verifying...
                            </>
                          ) : (
                            "Verify Cashgram Payment"
                          )}
                        </Button>
                      </Stack>
                    </Box>
                  )}
                </Paper>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Box>
    </AdminDrawer>
  );
}
