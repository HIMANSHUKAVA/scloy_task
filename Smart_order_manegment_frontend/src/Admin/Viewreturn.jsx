
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import AdminDrawer from "./AdminDrawer";
import api from "../axiosInstance";
import Swal from "sweetalert2";
import PageHeader from "../ReuseComponent/PageHeader";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import InputAdornment from "@mui/material/InputAdornment";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TablePagination from "@mui/material/TablePagination";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";

import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";

// SweetAlert ko MUI Dialog ke upar show karne ke liye
const fireSwal = (options) => {
  return Swal.fire({
    ...options,
    didOpen: (popup) => {
      if (options.didOpen) {
        options.didOpen(popup);
      }

      const container = popup.closest(".swal2-container");

      if (container) {
        container.style.zIndex = "20000";
      }
    },
  });
};

export default function Viewreturn() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const locale =
    i18n.language?.startsWith("hi")
      ? "hi-IN"
      : i18n.language?.startsWith("gu")
        ? "gu-IN"
        : "en-IN";

  const [deta, setdeta] = useState([]);
  const [rowperpage, setrowperpage] = useState(5);
  const [page, setpage] = useState(0);
  const [serch, setserch] = useState("");
  const [status, setstatus] = useState("All");
  const [requesttype, setrequesttype] = useState("All");

  const [loading, setloading] = useState(false);
  const [actionloading, setactionloading] = useState(false);

  const [selected, setselected] = useState(null);
  const [opendialog, setopendialog] = useState(false);

  const [openrejectdialog, setopenrejectdialog] = useState(false);
  const [rejectreason, setrejectreason] = useState("");

  // =====================================
  // TRANSLATION HELPERS
  // =====================================

  const getstatuslabel = (value) => {
    const statusLabels = {
      Requested: "viewReturnRequested",
      Pending: "viewReturnPending",
      Approved: "approved",
      "Product Received": "viewReturnProductReceived",
      Completed: "completed",
      Rejected: "rejected",
      Cancelled: "viewReturnCancelled",
    };

    return statusLabels[value] ? t(statusLabels[value]) : value || t("notAvailable");
  };

  const getrequesttypelabel = (value) => {
    const typeLabels = {
      Return: "viewReturnType",
      Replacement: "viewReplacementType",
    };

    return typeLabels[value] ? t(typeLabels[value]) : value || t("notAvailable");
  };

  const formatdate = (value) => {
    if (!value) return t("notAvailable");

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return t("notAvailable");

    return date.toLocaleString(locale);
  };

  // =====================================
  // GET PRODUCT FROM ORDER
  // =====================================

  const getproduct = (item) => {
    const productId = item?.Product_ID?._id || item?.Product_ID;

    const products = Array.isArray(item?.Order_ID?.products)
      ? item.Order_ID.products
      : [];

    return (
      products.find((product) => {
        const currentId = product?.productId?._id || product?.productId;

        return productId && String(currentId) === String(productId);
      }) || null
    );
  };

  // =====================================
  // AUTOMATIC REFUND AMOUNT CALCULATION
  // =====================================

  const getrefundamount = (item) => {
    const product = getproduct(item);

    if (!product) return 0;

    const orderSubtotal = Number(item?.Order_ID?.subtotal || 0);
    const paidAmount = Number(item?.Payment_ID?.Grand_Total || 0);

    const productTotal = Number(
      product.total ||
        Number(product.price || 0) * Number(product.quantity || 0),
    );

    if (orderSubtotal <= 0 || paidAmount <= 0 || productTotal <= 0) {
      return 0;
    }

    return Number(((paidAmount * productTotal) / orderSubtotal).toFixed(2));
  };

  // =====================================
  // FETCH RETURNS
  // =====================================

  const fetchreturns = async () => {
    try {
      setloading(true);

      const res = await api.get("/r/api/admin/returns");

      const records = Array.isArray(res.data.data) ? res.data.data : [];

      setdeta(records);

      setselected((previous) => {
        if (!previous?._id) return previous;

        return records.find((item) => item._id === previous._id) || previous;
      });

      return records;
    } catch (error) {
      void 0;

      fireSwal({
        icon: "error",
        title: t("viewReturnUnableToLoad"),
        text:
          error.response?.data?.message ||
          t("viewReturnFetchError"),
      });

      return [];
    } finally {
      setloading(false);
    }
  };

  useEffect(() => {
    fetchreturns();
  }, []);

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  const filterreturns = useMemo(() => {
    const search = serch.toLowerCase().trim();

    return deta.filter((item) => {
      const product = getproduct(item);

      const values = [
        item?._id,
        item?.User_ID?.username,
        item?.User_ID?.name,
        item?.User_ID?.Email,
        item?.Order_ID?.orderNumber,
        item?.Order_ID?._id,
        product?.name,
        product?.productName,
        product?.sku,
        item?.Request_Type,
        item?.Reason,
        item?.Status,
      ];

      const searchmatch =
        !search ||
        values.some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(search),
        );

      const statusmatch = status === "All" || item?.Status === status;

      const typematch =
        requesttype === "All" || item?.Request_Type === requesttype;

      return searchmatch && statusmatch && typematch;
    });
  }, [deta, serch, status, requesttype]);

  useEffect(() => {
    setpage(0);
  }, [serch, status, requesttype, rowperpage]);

  const paginatedreturns = useMemo(() => {
    const start = page * rowperpage;

    return filterreturns.slice(start, start + rowperpage);
  }, [filterreturns, page, rowperpage]);

  // =====================================
  // STATUS COLOR
  // =====================================

  const getstatuscolor = (value) => {
    switch (value) {
      case "Completed":
        return "success";

      case "Rejected":
      case "Cancelled":
        return "error";

      case "Approved":
      case "Product Received":
        return "info";

      case "Requested":
      case "Pending":
        return "warning";

      default:
        return "default";
    }
  };

  // =====================================
  // VIEW DETAILS
  // =====================================

  const handleview = (item) => {
    setselected(item);
    setopendialog(true);
  };

  // =====================================
  // COMMON ACTION
  // =====================================

  const handleaction = async (id, endpoint, title, message, body = {}) => {
    if (!id || actionloading) return;

    const result = await fireSwal({
      icon: "question",
      title,
      text: message,
      showCancelButton: true,
      confirmButtonText: t("viewReturnYesContinue"),
      cancelButtonText: t("viewReturnCancel"),
      confirmButtonColor: "#4f46e5",
    });

    if (!result.isConfirmed) return;

    try {
      setactionloading(true);

      const res = await api.put(endpoint, body);

      const records = await fetchreturns();

      const latest = records.find((item) => item._id === id);

      if (latest) {
        setselected(latest);
      }

      fireSwal({
        icon: "success",
        title: t("success"),
        text: res.data.message || t("viewReturnActionSuccess"),
      });
    } catch (error) {
      void 0;

      fireSwal({
        icon: "error",
        title: t("viewReturnActionFailed"),
        text:
          error.response?.data?.message || t("viewReturnUnableToComplete"),
      });
    } finally {
      setactionloading(false);
    }
  };

  // =====================================
  // APPROVE RETURN
  // =====================================

  const handleapprove = (id) => {
    handleaction(
      id,
      `/r/api/admin/return/approve/${id}`,
      t("viewReturnApproveTitle"),
      t("viewReturnApproveConfirmation"),
    );
  };

  // =====================================
  // OPEN REJECT DIALOG
  // =====================================

  const handlerejectopen = () => {
    setrejectreason("");
    setopenrejectdialog(true);
  };

  // =====================================
  // REJECT RETURN
  // =====================================

  const handlereject = async () => {
    if (!selected?._id || !rejectreason.trim() || actionloading) {
      fireSwal({
        icon: "warning",
        title: t("viewReturnReasonRequired"),
        text: t("viewReturnEnterRejectionReason"),
      });

      return;
    }

    try {
      setactionloading(true);

      const res = await api.put(`/r/api/admin/return/reject/${selected._id}`, {
        Admin_Reason: rejectreason.trim(),
      });

      setopenrejectdialog(false);

      const records = await fetchreturns();

      const latest = records.find((item) => item._id === selected._id);

      if (latest) {
        setselected(latest);
      }

      fireSwal({
        icon: "success",
        title: t("viewReturnRequestRejected"),
        text: res.data.message || t("viewReturnRejectedSuccessfully"),
      });
    } catch (error) {
      void 0;

      fireSwal({
        icon: "error",
        title: t("viewReturnRejectFailed"),
        text:
          error.response?.data?.message || t("viewReturnUnableToReject"),
      });
    } finally {
      setactionloading(false);
    }
  };

  // =====================================
  // MARK PRODUCT RECEIVED
  // =====================================

  const handleproductreceived = (id) => {
    handleaction(
      id,
      `/r/api/admin/return/received/${id}`,
      t("viewReturnConfirmProductReceived"),
      t("viewReturnProductReceivedConfirmation"),
    );
  };

  // =====================================
  // COMPLETE REPLACEMENT
  // =====================================

  const handlecomplete = (id) => {
    handleaction(
      id,
      `/r/api/admin/return/complete/${id}`,
      t("viewReturnCompleteReplacement"),
      t("viewReturnReplacementConfirmation"),
    );
  };

  // =====================================
  // CREATE CASHFREE REFUND
  // =====================================

  const handlecreaterefund = async () => {
    if (!selected?._id || actionloading) return;

    const amount = getrefundamount(selected);

    if (!Number.isFinite(amount) || amount <= 0) {
      fireSwal({
        icon: "warning",
        title: t("viewReturnInvalidRefundAmount"),
        text: t("viewReturnRefundAmountCalculationError"),
      });

      return;
    }

    const result = await fireSwal({
      icon: "question",
      title: t("viewReturnInitiateCashfreeRefund"),
      html: `
        <div style="font-size:15px;margin-top:8px">
          ${t("viewReturnRefundAmount")}:
          <strong style="font-size:20px;color:#16a34a">
            ₹${amount.toLocaleString("en-IN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </strong>
          <br/>
          <span style="font-size:13px;color:#64748b">
            ${t("viewReturnRefundOriginalPaymentInfo")}
          </span>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: t("viewReturnInitiateRefund"),
      cancelButtonText: t("viewReturnCancel"),
      confirmButtonColor: "#16a34a",
    });

    if (!result.isConfirmed) return;

    try {
      setactionloading(true);

      const res = await api.post("/r/api/admin/refund/create", {
        Return_Request_ID: selected._id,
        Refund_Method: "Original Payment",
        Admin_Notes: "Customer return refund",
      });

      const records = await fetchreturns();

      const latest = records.find((item) => item._id === selected._id);

      if (latest) {
        setselected(latest);
      }

      fireSwal({
        icon: res.data.success === false ? "warning" : "success",
        title:
          res.data.success === false
            ? t("viewReturnRefundCreationIssue")
            : t("viewReturnCashfreeRefundInitiated"),
        text:
          res.data.message ||
          t("viewReturnRefundSentSuccessfully"),
      });
    } catch (error) {
      void 0;

      fireSwal({
        icon: "error",
        title: t("viewReturnRefundFailed"),
        text:
          error.response?.data?.message ||
          t("viewReturnUnableToInitiateRefund"),
      });
    } finally {
      setactionloading(false);
    }
  };

  // =====================================
  // SUMMARY
  // =====================================

  const totalreturns = deta.length;

  const requestedreturns = deta.filter(
    (item) => item?.Status === "Requested" || item?.Status === "Pending",
  ).length;

  const approvedreturns = deta.filter(
    (item) => item?.Status === "Approved",
  ).length;

  const receivedreturns = deta.filter(
    (item) => item?.Status === "Product Received",
  ).length;

  const completedreturns = deta.filter(
    (item) => item?.Status === "Completed",
  ).length;

  const rejectedreturns = deta.filter(
    (item) => item?.Status === "Rejected",
  ).length;

  const selectedProduct = selected ? getproduct(selected) : null;

  const selectedRefundAmount = selected ? getrefundamount(selected) : 0;

  // =====================================
  // UI
  // =====================================

  return (
    <AdminDrawer>
      <Box
        sx={{
          p: { xs: 2, md: 3 },
          bgcolor: "#f8fafc",
          minHeight: "100vh",
        }}
      >
        <PageHeader
          backPath="/admin/home"
          breadcrumbs={[
            { label: t("dashboard"), path: "/admin/home" },
            { label: t("viewReturnUserRequest") },
          ]}
        />

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            mb: 3,
          }}
        >
          <Box>
            <Typography variant="h5" fontWeight={800} color="#111827">
              {t("viewReturnManagement")}
            </Typography>

            <Typography variant="body2" color="text.secondary">
              {t("viewReturnManagementSubtitle")}
            </Typography>
          </Box>

          <Stack
            direction="row"
            spacing={1.5}
            sx={{
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <Button
              variant="contained"
              startIcon={<RefreshIcon />}
              onClick={fetchreturns}
              disabled={loading || actionloading}
              sx={{
                bgcolor: "#4f46e5",
                "&:hover": { bgcolor: "#4338ca" },
                borderRadius: 2,
                textTransform: "none",
                px: 3,
              }}
            >
              {t("refresh")}
            </Button>

            <Button
              variant="contained"
              color="success"
              startIcon={<ReceiptLongIcon />}
              onClick={() => navigate("/admin/viewrefund")}
              sx={{
                borderRadius: 2,
                textTransform: "none",
                px: 2.5,
              }}
            >
              {t("viewReturnRefundView")}
            </Button>
          </Stack>
        </Stack>

        {/* SUMMARY CARDS */}

        <Grid container spacing={2} sx={{ mb: 3 }}>
          {[
            {
              label: t("viewReturnTotalRequests"),
              value: totalreturns,
              color: "#4f46e5",
            },
            {
              label: t("viewReturnRequested"),
              value: requestedreturns,
              color: "#d97706",
            },
            {
              label: t("approved"),
              value: approvedreturns,
              color: "#2563eb",
            },
            {
              label: t("viewReturnProductReceived"),
              value: receivedreturns,
              color: "#0891b2",
            },
            {
              label: t("completed"),
              value: completedreturns,
              color: "#16a34a",
            },
            {
              label: t("rejected"),
              value: rejectedreturns,
              color: "#dc2626",
            },
          ].map((card) => (
            <Grid key={card.label} size={{ xs: 6, sm: 4, md: 2 }}>
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  border: "1px solid #e5e7eb",
                  borderRadius: 3,
                  bgcolor: "#fff",
                }}
              >
                <Typography
                  variant="body2"
                  color="text.secondary"
                  fontWeight={600}
                >
                  {card.label}
                </Typography>

                <Typography
                  variant="h5"
                  fontWeight={800}
                  sx={{ color: card.color, mt: 1 }}
                >
                  {card.value}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>

        {/* FILTERS */}

        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            border: "1px solid #e5e7eb",
            borderRadius: 3,
            mb: 3,
            bgcolor: "#fff",
          }}
        >
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                size="small"
                placeholder={t("viewReturnSearchPlaceholder")}
                value={serch}
                onChange={(e) => setserch(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                select
                fullWidth
                size="small"
                label={t("viewReturnStatusLabel")}
                value={status}
                onChange={(e) => setstatus(e.target.value)}
              >
                <MenuItem value="All">{t("allStatus")}</MenuItem>
                <MenuItem value="Requested">{t("viewReturnRequested")}</MenuItem>
                <MenuItem value="Approved">{t("approved")}</MenuItem>
                <MenuItem value="Product Received">
                  {t("viewReturnProductReceived")}
                </MenuItem>
                <MenuItem value="Completed">{t("completed")}</MenuItem>
                <MenuItem value="Rejected">{t("rejected")}</MenuItem>
                <MenuItem value="Cancelled">{t("viewReturnCancelled")}</MenuItem>
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                select
                fullWidth
                size="small"
                label={t("viewReturnRequestTypeLabel")}
                value={requesttype}
                onChange={(e) => setrequesttype(e.target.value)}
              >
                <MenuItem value="All">{t("viewReturnAllTypes")}</MenuItem>
                <MenuItem value="Return">{t("viewReturnType")}</MenuItem>
                <MenuItem value="Replacement">
                  {t("viewReplacementType")}
                </MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </Paper>

        {/* TABLE */}

        <Paper
          elevation={0}
          sx={{
            border: "1px solid #e5e7eb",
            borderRadius: 3,
            overflow: "hidden",
            bgcolor: "#fff",
          }}
        >
          <Box sx={{ p: 2.5 }}>
            <Typography variant="h6" fontWeight={800}>
              {t("viewReturnRequests")}
            </Typography>

            <Typography variant="body2" color="text.secondary">
              {t("viewReturnRecordsFound", {
                count: filterreturns.length,
              })}
            </Typography>
          </Box>

          <Divider />

          {loading ? (
            <Box
              sx={{
                py: 8,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <CircularProgress />

              <Typography sx={{ mt: 2 }} color="text.secondary">
                {t("viewReturnLoading")}
              </Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table sx={{ minWidth: 950 }}>
                <TableHead sx={{ bgcolor: "#f8fafc" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800 }}>
                      {t("viewReturnId")}
                    </TableCell>

                    <TableCell sx={{ fontWeight: 800 }}>
                      {t("viewReturnOrder")}
                    </TableCell>

                    <TableCell sx={{ fontWeight: 800 }}>
                      {t("productName")}
                    </TableCell>

                    <TableCell sx={{ fontWeight: 800 }}>
                      {t("viewReturnRequestTypeLabel")}
                    </TableCell>

                    <TableCell sx={{ fontWeight: 800 }}>
                      {t("viewReturnReason")}
                    </TableCell>

                    <TableCell sx={{ fontWeight: 800 }}>
                      {t("status")}
                    </TableCell>

                    <TableCell align="center" sx={{ fontWeight: 800 }}>
                      {t("action")}
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {paginatedreturns.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        <Box sx={{ py: 5 }}>
                          <Typography fontWeight={700}>
                            {t("viewReturnNoRequestsFound")}
                          </Typography>

                          <Typography variant="body2" color="text.secondary">
                            {t("viewReturnChangeSearchOrFilters")}
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedreturns.map((item) => {
                      const product = getproduct(item);

                      return (
                        <TableRow key={item._id} hover>
                          <TableCell>
                            <Typography fontWeight={700}>
                              {item?._id || t("notAvailable")}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Typography fontWeight={600}>
                              {item?.Order_ID?.orderNumber ||
                                item?.Order_ID?._id ||
                                t("notAvailable")}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Typography fontWeight={700}>
                              {product?.name ||
                                product?.productName ||
                                item?.Product_ID?.productName ||
                                t("notAvailable")}
                            </Typography>

                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {product?.sku || item?.Product_ID?.sku || ""}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Chip
                              size="small"
                              label={getrequesttypelabel(item?.Request_Type)}
                              color={
                                item?.Request_Type === "Return"
                                  ? "warning"
                                  : "info"
                              }
                              variant="outlined"
                            />
                          </TableCell>

                          <TableCell>
                            <Typography
                              fontWeight={600}
                              sx={{ maxWidth: 180 }}
                              noWrap
                            >
                              {item?.Reason || t("notAvailable")}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Chip
                              size="small"
                              label={getstatuslabel(item?.Status)}
                              color={getstatuscolor(item?.Status)}
                            />
                          </TableCell>

                          <TableCell align="center">
                            <Tooltip title={t("viewReturnViewDetails")}>
                              <IconButton
                                color="primary"
                                onClick={() => handleview(item)}
                              >
                                <VisibilityIcon />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          <Divider />

          <TablePagination
            component="div"
            count={filterreturns.length}
            page={page}
            onPageChange={(event, newPage) => setpage(newPage)}
            rowsPerPage={rowperpage}
            onRowsPerPageChange={(event) =>
              setrowperpage(Number(event.target.value))
            }
            rowsPerPageOptions={[5, 10, 25, 50]}
            labelRowsPerPage={t("rowsPerPage")}
            labelDisplayedRows={({ from, to, count }) =>
              t("paginationDisplayedRows", { from, to, count })
            }
          />
        </Paper>

        {/* RETURN DETAILS DIALOG */}

        <Dialog
          open={opendialog}
          onClose={() => {
            if (!actionloading) setopendialog(false);
          }}
          fullWidth
          maxWidth="md"
          sx={{
            zIndex: (theme) => theme.zIndex.modal,
          }}
        >
          {selected && (
            <>
              <DialogTitle sx={{ fontWeight: 800 }}>
                {t("viewReturnRequestDetails")}
              </DialogTitle>

              <DialogContent dividers>
                <Grid container spacing={3}>
                  {[
                    {
                      label: t("viewReturnRequestId"),
                      value: selected?._id || t("notAvailable"),
                    },
                    {
                      label: t("orderNumber"),
                      value:
                        selected?.Order_ID?.orderNumber ||
                        selected?.Order_ID?._id ||
                        t("notAvailable"),
                    },
                    {
                      label: t("productName"),
                      value:
                        selectedProduct?.name ||
                        selectedProduct?.productName ||
                        selected?.Product_ID?.productName ||
                        t("notAvailable"),
                    },
                    {
                      label: t("viewReturnProductSku"),
                      value:
                        selectedProduct?.sku ||
                        selected?.Product_ID?.sku ||
                        t("notAvailable"),
                    },
                    {
                      label: t("viewReturnQuantity"),
                      value:
                        selected?.Return_Quantity ??
                        selectedProduct?.quantity ??
                        t("notAvailable"),
                    },
                    {
                      label: t("viewReturnRequestTypeLabel"),
                      value: getrequesttypelabel(selected?.Request_Type),
                    },
                    {
                      label: t("viewReturnReason"),
                      value: selected?.Reason || t("notAvailable"),
                    },
                    {
                      label: t("viewReturnRequestDate"),
                      value: formatdate(selected?.createdAt),
                    },
                    {
                      label: t("viewReturnRefundStatus"),
                      value: selected?.Refund_Status
                        ? getstatuslabel(selected.Refund_Status)
                        : t("notAvailable"),
                    },
                    {
                      label: t("viewReturnRefundId"),
                      value:
                        selected?.Refund_ID?._id ||
                        selected?.Refund_ID ||
                        t("notAvailable"),
                    },
                  ].map((field) => (
                    <Grid key={field.label} size={{ xs: 12, sm: 6 }}>
                      <Typography variant="caption" color="text.secondary">
                        {field.label}
                      </Typography>

                      <Typography
                        fontWeight={700}
                        sx={{ overflowWrap: "anywhere" }}
                      >
                        {field.value}
                      </Typography>
                    </Grid>
                  ))}

                  <Grid size={{ xs: 12 }}>
                    <Typography variant="caption" color="text.secondary">
                      {t("viewReturnDescription")}
                    </Typography>

                    <Typography fontWeight={600}>
                      {selected?.Description || t("notAvailable")}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" color="text.secondary">
                      {t("viewReturnStatusLabel")}
                    </Typography>

                    <Box sx={{ mt: 0.5 }}>
                      <Chip
                        label={getstatuslabel(selected?.Status)}
                        color={getstatuscolor(selected?.Status)}
                      />
                    </Box>
                  </Grid>

                  {selected?.Images?.length > 0 && (
                    <Grid size={{ xs: 12 }}>
                      <Typography
                        variant="subtitle2"
                        fontWeight={700}
                        sx={{ mb: 1 }}
                      >
                        {t("viewReturnImages")}
                      </Typography>

                      <Grid container spacing={2}>
                        {selected.Images.map((image, index) => (
                          <Grid
                            key={`${image}-${index}`}
                            size={{ xs: 6, sm: 4, md: 3 }}
                          >
                            <Box
                              component="img"
                              src={`http://localhost:5600/uploads/products/${encodeURIComponent(image)}`}
                              alt={`${t("viewReturnImage")} ${index + 1}`}
                              onError={(event) => {
                                event.currentTarget.style.display = "none";
                              }}
                              sx={{
                                width: "100%",
                                height: 130,
                                objectFit: "cover",
                                borderRadius: 2,
                                border: "1px solid #e5e7eb",
                              }}
                            />
                          </Grid>
                        ))}
                      </Grid>
                    </Grid>
                  )}
                </Grid>
              </DialogContent>

              <DialogActions
                sx={{
                  p: 2,
                  flexWrap: "wrap",
                  gap: 1,
                }}
              >
                <Button
                  color="inherit"
                  onClick={() => setopendialog(false)}
                  disabled={actionloading}
                >
                  {t("close")}
                </Button>

                {selected?.Status === "Requested" && (
                  <>
                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<CancelIcon />}
                      disabled={actionloading}
                      onClick={handlerejectopen}
                    >
                      {t("rejected")}
                    </Button>

                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<CheckCircleIcon />}
                      disabled={actionloading}
                      onClick={() => handleapprove(selected._id)}
                    >
                      {t("approved")}
                    </Button>
                  </>
                )}

                {selected?.Status === "Approved" && (
                  <Button
                    variant="contained"
                    color="info"
                    startIcon={<CheckCircleIcon />}
                    disabled={actionloading}
                    onClick={() => handleproductreceived(selected._id)}
                  >
                    {t("viewReturnMarkProductReceived")}
                  </Button>
                )}

                {selected?.Status === "Product Received" &&
                  selected?.Request_Type === "Return" &&
                  !selected?.Refund_ID && (
                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<CurrencyRupeeIcon />}
                      disabled={actionloading || selectedRefundAmount <= 0}
                      onClick={handlecreaterefund}
                    >
                      {t("viewReturnCreateRefund")} ₹
                      {selectedRefundAmount.toLocaleString(locale, {
                        maximumFractionDigits: 2,
                      })}
                    </Button>
                  )}

                {selected?.Status === "Product Received" &&
                  selected?.Request_Type === "Replacement" && (
                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<CheckCircleIcon />}
                      disabled={actionloading}
                      onClick={() => handlecomplete(selected._id)}
                    >
                      {t("viewReturnCompleteReplacement")}
                    </Button>
                  )}

                {selected?.Refund_ID && (
                  <Chip
                    color="info"
                    label={t("viewReturnRefundRecordCreated")}
                  />
                )}
              </DialogActions>

              {actionloading && (
                <Box sx={{ pb: 2, textAlign: "center" }}>
                  <CircularProgress size={24} />
                </Box>
              )}
            </>
          )}
        </Dialog>

        {/* REJECT DIALOG */}

        <Dialog
          open={openrejectdialog}
          onClose={() => {
            if (!actionloading) setopenrejectdialog(false);
          }}
          fullWidth
          maxWidth="xs"
          sx={{
            zIndex: (theme) => theme.zIndex.modal + 1,
          }}
        >
          <DialogTitle sx={{ fontWeight: 800 }}>
            {t("viewReturnRejectTitle")}
          </DialogTitle>

          <DialogContent>
            <TextField
              fullWidth
              multiline
              minRows={3}
              margin="normal"
              label={t("viewReturnRejectionReason")}
              placeholder={t("viewReturnRejectionPlaceholder")}
              value={rejectreason}
              onChange={(event) => setrejectreason(event.target.value)}
            />
          </DialogContent>

          <DialogActions sx={{ p: 2 }}>
            <Button
              color="inherit"
              disabled={actionloading}
              onClick={() => setopenrejectdialog(false)}
            >
              {t("viewReturnCancel")}
            </Button>

            <Button
              variant="contained"
              color="error"
              disabled={actionloading || !rejectreason.trim()}
              onClick={handlereject}
            >
              {t("viewReturnRejectRequest")}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </AdminDrawer>
  );
}
