import api from "../axiosInstance";
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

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
  const { t, i18n } = useTranslation();

  const [deta, setdeta] = useState(null);
  const [loading, setLoading] = useState(true);

  const [paymentType, setPaymentType] = useState("Partial Payment");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Bank Transfer");
  const [notes, setNotes] = useState("");

  const [paymentId, setPaymentId] = useState("");
  const [cashgramId, setCashgramId] = useState("");
  const [cashgramLink, setCashgramLink] = useState("");

  const [paymentStatus, setPaymentStatus] = useState("");
  const [paying, setPaying] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();

  const isFromOrder = location.state?.from === "view payment";

  const dateLocale =
    i18n.language === "hi"
      ? "hi-IN"
      : i18n.language === "gu"
        ? "gu-IN"
        : "en-IN";

  useEffect(() => {
    const fetchPurchaseOrder = async () => {
      setLoading(true);

      try {
        const res = await api.get(`/purchase/viewpurchaseorder/${id}`);
        setdeta(res.data.data);
      } catch (error) {
        if (error.response?.data?.code === "SESSION_REPLACED") {
          return;
        }

        Swal.fire({
          title: t("error"),
          text:
            error.response?.data?.message ||
            t("unableToLoadPurchaseOrder"),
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
  }, [id, t]);

  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString(dateLocale);
  };

  const getPaymentStatusLabel = (status) => {
    const statusMap = {
      Paid: "paid",
      "Partially Paid": "partiallyPaid",
      Unpaid: "unpaid",
      Pending: "pending",
      Success: "success",
      Failed: "failed",
    };

    return statusMap[status] ? t(statusMap[status]) : status || t("unpaid");
  };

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
          {t("loadingPurchaseOrder")}
        </Typography>
      </Box>
    );
  }

  if (!deta) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography variant="h6" fontWeight={700}>
          {t("purchaseOrderNotFound")}
        </Typography>

        <Button
          variant="contained"
          onClick={() => navigate(-1)}
          sx={{ mt: 2, textTransform: "none" }}
        >
          {t("goBack")}
        </Button>
      </Box>
    );
  }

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

  const handleCreateCashgram = async () => {
    if (remainingAmount <= 0) {
      return Swal.fire({
        title: t("alreadyPaid"),
        text: t("noRemainingAmountForPurchaseOrder"),
        icon: "info",
        confirmButtonColor: "#4F46E5",
      });
    }

    if (!Number.isFinite(currentAmount) || currentAmount < 1) {
      return Swal.fire({
        title: t("invalidAmount"),
        text: t("pleaseEnterValidPaymentAmount"),
        icon: "warning",
        confirmButtonColor: "#4F46E5",
      });
    }

    if (currentAmount > remainingAmount) {
      return Swal.fire({
        title: t("amountExceeded"),
        text: t("paymentAmountCannotExceedRemaining"),
        icon: "warning",
        confirmButtonColor: "#4F46E5",
      });
    }

    if (!wholesaler._id) {
      return Swal.fire({
        title: t("wholesalerNotFound"),
        text: t("purchaseOrderMissingWholesalerDetails"),
        icon: "error",
        confirmButtonColor: "#4F46E5",
      });
    }

    if (!wholesaler.Mobile_number) {
      return Swal.fire({
        title: t("mobileNumberRequired"),
        text: t("pleaseAddWholesalerMobileNumber"),
        icon: "warning",
        confirmButtonColor: "#4F46E5",
      });
    }

    const confirm = await Swal.fire({
      title: t("createCashgramQuestion"),
      html: `
        <div style="text-align:left">
          <p><b>${t("supplier")}:</b> ${String(wholesaler.Wholesaler_Name || "-")}</p>
          <p><b>${t("amount")}:</b> ₹${formatAmount(currentAmount)}</p>
          <p><b>${t("paymentMethod")}:</b> ${t(paymentMethod === "Bank Transfer" ? "bankTransfer" : paymentMethod.toLowerCase())}</p>
          <p><b>${t("mobileNumber")}:</b> ${String(wholesaler.Mobile_number || "-")}</p>
        </div>
      `,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: t("createCashgram"),
      cancelButtonText: t("cancel"),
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
      const res = await api.post(
        `/sellarpayment/admin/createsellarpayment`,
        payment,
      );

      const responseData = res.data.data || {};
      const createdPayment = responseData.payment;

      if (!createdPayment?._id) {
        throw new Error(t("paymentRecordNotReturned"));
      }

      setPaymentId(createdPayment._id);
      setCashgramId(
        responseData.cashgramId || createdPayment.Transaction_ID || "",
      );
      setCashgramLink(responseData.cashgramLink || "");
      setPaymentStatus(createdPayment.Payment_Status || "Pending");

      await Swal.fire({
        title: t("cashgramCreated"),
        text: responseData.message || t("cashgramRequestSubmitted"),
        icon: "success",
        confirmButtonColor: "#4F46E5",
      });
    } catch (error) {
      Swal.fire({
        title: t("cashgramCreationFailed"),
        text:
          error.response?.data?.message ||
          error.message ||
          t("unableToCreateCashgram"),
        icon: "error",
        confirmButtonColor: "#DC2626",
      });
    } finally {
      setPaying(false);
    }
  };

  const handleVerifyCashgram = async () => {
    if (!paymentId) {
      return Swal.fire({
        title: t("paymentNotFound"),
        text: t("pleaseCreateCashgramFirst"),
        icon: "warning",
        confirmButtonColor: "#4F46E5",
      });
    }

    setVerifying(true);

    try {
      const res = await api.get(
        `/sellarpayment/admin/verifycashfree/${paymentId}`,
      );

      const responseData = res.data.data || {};
      const paymentData = responseData.payment || responseData;
      const status = paymentData.Payment_Status;

      setPaymentStatus(status || "Pending");

      if (status === "Success") {
        await Swal.fire({
          title: t("paymentSuccessful"),
          text: t("cashgramRedeemedSuccessfully"),
          icon: "success",
          confirmButtonColor: "#4F46E5",
        });

        window.location.reload();
      } else if (status === "Failed") {
        Swal.fire({
          title: t("paymentFailed"),
          text: t("cashgramPaymentNotCompleted"),
          icon: "error",
          confirmButtonColor: "#DC2626",
        });
      } else {
        Swal.fire({
          title: t("paymentPending"),
          text: t("cashgramNotRedeemedYet"),
          icon: "info",
          confirmButtonColor: "#4F46E5",
        });
      }
    } catch (error) {
      Swal.fire({
        title: t("verificationFailed"),
        text:
          error.response?.data?.message || t("unableToVerifyCashgram"),
        icon: "error",
        confirmButtonColor: "#DC2626",
      });
    } finally {
      setVerifying(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(cashgramLink);

      Swal.fire({
        title: t("copied"),
        text: t("cashgramLinkCopied"),
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        title: t("copyFailed"),
        text: t("unableToCopyLinkManually"),
        icon: "error",
      });
    }
  };

  const handleOpenCashgram = () => {
    if (cashgramLink) {
      window.open(cashgramLink, "_blank", "noopener,noreferrer");
    }
  };

  const paymentSummary = [
    {
      title: t("grandTotal"),
      amount: totalAmount,
      color: "#2563eb",
    },
    {
      title: t("alreadyPaid"),
      amount: totalPaid,
      color: "#16a34a",
    },
    {
      title: t("remainingAmount"),
      amount: remainingAmount,
      color: "#ea580c",
    },
  ];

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
                  { label: t("dashboard"), path: "/admin/home" },
                  {
                    label: t("purchaseOrder"),
                    path: "/admin/viewpurchaseorder",
                  },
                  {
                    label: t("viewPaymentHistory"),
                    path: "/admin/viewallpaymentbyadmin",
                  },
                  { label: t("cashgramPayment") },
                ]
              : [
                  { label: t("dashboard"), path: "/admin/home" },
                  {
                    label: t("purchaseOrder"),
                    path: "/admin/viewpurchaseorder",
                  },
                  {
                    label: t("supplierPayment"),
                    path: "/admin/viewsellarpayment",
                  },
                  { label: t("cashgramPayment") },
                ]
          }
        />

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
              {t("purchasePayment")}
            </Typography>

            <Typography color="text.secondary" mt={0.5}>
              {t("createAndVerifySupplierCashgramPayments")}
            </Typography>
          </Box>

          <Chip
            label={getPaymentStatusLabel(deta.Payment_Status || "Unpaid")}
            color={
              deta.Payment_Status === "Paid"
                ? "success"
                : deta.Payment_Status === "Partially Paid"
                  ? "warning"
                  : "error"
            }
          />
        </Stack>

        <Card sx={{ borderRadius: 3, mb: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Stack direction="row" spacing={1} alignItems="center" mb={2}>
              <ReceiptLongIcon color="primary" />
              <Typography fontWeight={700} variant="h6">
                {t("purchaseOrderDetails")}
              </Typography>
            </Stack>

            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Typography color="text.secondary" variant="body2">
                  {t("poNumber")}
                </Typography>
                <Typography fontWeight={600}>{deta.PO_Number || "-"}</Typography>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Typography color="text.secondary" variant="body2">
                  {t("orderDate")}
                </Typography>
                <Typography fontWeight={600}>
                  {formatDate(deta.Order_Date)}
                </Typography>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Typography color="text.secondary" variant="body2">
                  {t("expectedDelivery")}
                </Typography>
                <Typography fontWeight={600}>
                  {formatDate(deta.Expected_Delivery_Date)}
                </Typography>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Typography color="text.secondary" variant="body2">
                  {t("orderStatus")}
                </Typography>
                <Chip label={deta.Status || "-"} size="small" color="info" />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card sx={{ borderRadius: 3, mb: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Stack direction="row" spacing={1} alignItems="center" mb={2}>
              <StoreIcon color="primary" />
              <Typography fontWeight={700} variant="h6">
                {t("supplierDetails")}
              </Typography>
            </Stack>

            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Typography color="text.secondary" variant="body2">
                  {t("supplierName")}
                </Typography>
                <Typography fontWeight={600}>
                  {wholesaler.Wholesaler_Name || "-"}
                </Typography>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Typography color="text.secondary" variant="body2">
                  {t("companyName")}
                </Typography>
                <Typography fontWeight={600}>
                  {wholesaler.Company_Name || "-"}
                </Typography>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Typography color="text.secondary" variant="body2">
                  {t("mobileNumber")}
                </Typography>
                <Typography fontWeight={600}>
                  {wholesaler.Mobile_number || "-"}
                </Typography>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Typography color="text.secondary" variant="body2">
                  {t("email")}
                </Typography>
                <Typography fontWeight={600}>
                  {wholesaler.Email || "-"}
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card sx={{ borderRadius: 3, mb: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={700} mb={2}>
              {t("purchaseItems")}
            </Typography>

            <Box sx={{ overflowX: "auto" }}>
              <Table sx={{ minWidth: 600 }}>
                <TableHead sx={{ bgcolor: "#f5f7fb" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>
                      {t("productName")}
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>
                      {t("quantity")}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                      {t("purchasePrice")}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                      {t("total")}
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {(deta.Products || []).map((item, index) => (
                    <TableRow key={item._id || index}>
                      <TableCell>
                        <Typography fontWeight={600}>
                          {item.Product_Name || "-"}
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

            <Stack alignItems="flex-end" spacing={1} mt={3}>
              <Typography>
                {t("subtotal")}: ₹{formatAmount(deta.Subtotal)}
              </Typography>

              <Typography>
                {t("tax")} ({deta.Tax || 0}%): ₹
                {formatAmount(
                  (Number(deta.Subtotal || 0) * Number(deta.Tax || 0)) / 100,
                )}
              </Typography>

              <Divider sx={{ width: 220 }} />

              <Typography variant="h6" fontWeight={700} color="primary">
                {t("grandTotal")}: ₹{formatAmount(totalAmount)}
              </Typography>
            </Stack>
          </CardContent>
        </Card>

        <Grid container spacing={2} mb={3}>
          {paymentSummary.map((item) => (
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

        <Card sx={{ borderRadius: 3, mt: 4 }}>
          <CardContent sx={{ p: 3 }}>
            <Stack direction="row" spacing={1} alignItems="center" mb={2}>
              <PaymentsIcon color="primary" />
              <Typography variant="h6" fontWeight={700}>
                {t("createSupplierCashgram")}
              </Typography>
            </Stack>

            <Typography variant="body2" color="text.secondary" mb={2}>
              {t("cashgramDescription")}
            </Typography>

            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  select
                  fullWidth
                  label={t("paymentType")}
                  value={paymentType}
                  onChange={(e) => {
                    setPaymentType(e.target.value);
                    setPaymentAmount("");
                  }}
                  disabled={Boolean(paymentId)}
                >
                  <MenuItem value="Full Payment">
                    {t("fullPayment")}
                  </MenuItem>
                  <MenuItem value="Partial Payment">
                    {t("partialPayment")}
                  </MenuItem>
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  type="number"
                  label={t("paymentAmount")}
                  value={
                    paymentType === "Full Payment"
                      ? remainingAmount
                      : paymentAmount
                  }
                  disabled={
                    paymentType === "Full Payment" || Boolean(paymentId)
                  }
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
                  label={t("paymentMethod")}
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  disabled={Boolean(paymentId)}
                >
                  <MenuItem value="Cash">{t("cash")}</MenuItem>
                  <MenuItem value="UPI">UPI</MenuItem>
                  <MenuItem value="Bank Transfer">
                    {t("bankTransfer")}
                  </MenuItem>
                  <MenuItem value="Cheque">{t("cheque")}</MenuItem>
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label={t("wholesalerMobileNumber")}
                  value={wholesaler.Mobile_number || ""}
                  disabled
                />
              </Grid>

              <Grid size={12}>
                <TextField
                  fullWidth
                  label={t("wholesalerEmail")}
                  value={wholesaler.Email || ""}
                  disabled
                />
              </Grid>

              <Grid size={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label={t("paymentNotes")}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  disabled={Boolean(paymentId)}
                  placeholder={t("enterPaymentRemarks")}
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
                    justifyContent="space-between"
                    mb={1}
                    gap={2}
                  >
                    <Typography color="text.secondary">
                      {t("remainingAfterThisPayment")}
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
                        ? t("fullPayment")
                        : t("partialPayment")
                    }
                  />

                  <Box sx={{ mt: 2 }}>
                    <Button
                      onClick={handleCreateCashgram}
                      variant="contained"
                      disabled={
                        remainingAmount <= 0 || paying || Boolean(paymentId)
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
                          {t("creatingCashgram")}
                        </>
                      ) : (
                        t("createCashgramPaymentLink")
                      )}
                    </Button>
                  </Box>

                  {paymentId && (
                    <Box sx={{ mt: 3 }}>
                      <Divider sx={{ mb: 2 }} />

                      <Typography fontWeight={700} mb={2}>
                        {t("cashgramPaymentDetails")}
                      </Typography>

                      <Stack spacing={1.5}>
                        <Typography variant="body2">
                          {t("paymentId")}: {paymentId}
                        </Typography>

                        <Typography variant="body2">
                          {t("cashgramId")}: {cashgramId || "-"}
                        </Typography>

                        <Box>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            mb={1}
                          >
                            {t("paymentStatus")}
                          </Typography>

                          <Chip
                            label={getPaymentStatusLabel(paymentStatus)}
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
                              {t("cashgramLink")}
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
                                {t("copyLink")}
                              </Button>

                              <Button
                                variant="outlined"
                                startIcon={<OpenInNewIcon />}
                                onClick={handleOpenCashgram}
                                sx={{ textTransform: "none" }}
                              >
                                {t("openCashgram")}
                              </Button>
                            </Stack>
                          </Box>
                        )}

                        {!cashgramLink && paymentStatus === "Pending" && (
                          <Typography variant="body2" color="warning.main">
                            {t("cashgramLinkNotReturned")}
                          </Typography>
                        )}

                        <Button
                          variant="contained"
                          onClick={handleVerifyCashgram}
                          disabled={
                            verifying || paymentStatus === "Success"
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
                              {t("verifying")}
                            </>
                          ) : (
                            t("verifyCashgramPayment")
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