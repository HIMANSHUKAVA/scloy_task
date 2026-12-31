import React, { useEffect, useMemo, useState } from "react";
import AdminDrawer from "./AdminDrawer";
import api from "../axiosInstance";
import Swal from "sweetalert2";
import { useTranslation } from "react-i18next";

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
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import PageHeader from "../ReuseComponent/PageHeader";

export default function Viewrefund() {
  const { t, i18n } = useTranslation();

  const locale =
    i18n.language === "hi"
      ? "hi-IN"
      : i18n.language === "gu"
        ? "gu-IN"
        : "en-IN";

  const [deta, setdeta] = useState([]);
  const [rowperpage, setrowperpage] = useState(5);
  const [page, setpage] = useState(0);
  const [serch, setserch] = useState("");

  const [status, setstatus] = useState("All");
  const [refundmethod, setrefundmethod] = useState("All");

  const [loading, setloading] = useState(false);
  const [actionloading, setactionloading] = useState(false);

  const [selected, setselected] = useState(null);
  const [opendialog, setopendialog] = useState(false);

  // =====================================
  // TRANSLATE BACKEND DISPLAY VALUES
  // =====================================

  const translateStatus = (value) => {
    const statusLabels = {
      Pending: "viewRefundPending",
      Initiated: "viewRefundInitiated",
      Processing: "viewRefundProcessing",
      Success: "viewRefundSuccess",
      Completed: "viewRefundCompleted",
      Failed: "viewRefundFailed",
      Rejected: "viewRefundRejected",
      Refunded: "viewRefundRefunded",
    };

    return statusLabels[value] ? t(statusLabels[value]) : value || "N/A";
  };

  const translateMethod = (value) => {
    if (value === "Original Payment") {
      return t("viewRefundOriginalPayment");
    }

    return value || "N/A";
  };

  // =====================================
  // GET ID
  // =====================================

  const getid = (value) => {
    if (!value) return "";

    if (typeof value === "object") {
      return String(value._id || value.productId || "");
    }

    return String(value);
  };

  // =====================================
  // GET REFUND PRODUCT
  // =====================================

  const getrefundproduct = (item) => {
    const orderProducts = Array.isArray(item?.Order_ID?.products)
      ? item.Order_ID.products
      : [];

    const returnProductId = getid(item?.Return_Request_ID?.Product_ID);

    const matchedProduct = orderProducts.find((product) => {
      const orderProductId = getid(product?.productId);
      const orderProductMongoId = getid(product?._id);

      return (
        returnProductId &&
        (orderProductId === returnProductId ||
          orderProductMongoId === returnProductId)
      );
    });

    if (matchedProduct) {
      return matchedProduct;
    }

    if (item?.Product_ID && typeof item.Product_ID === "object") {
      return item.Product_ID;
    }

    return null;
  };

  // =====================================
  // GET ORDER NUMBER
  // =====================================

  const getordernumber = (item) => {
    return (
      item?.Order_ID?.orderNumber ||
      item?.Order_ID?._id ||
      getid(item?.Order_ID) ||
      "N/A"
    );
  };

  // =====================================
  // FETCH REFUNDS
  // =====================================

  const fetchrefunds = async () => {
    try {
      setloading(true);

      const res = await api.get("/r/api/admin/refunds");

      const records = Array.isArray(res.data.data) ? res.data.data : [];

      setdeta(records);

      if (selected?._id) {
        const updated = records.find((item) => item._id === selected._id);

        if (updated) {
          setselected(updated);
        }
      }

      return records;
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: t("viewRefundUnableToLoad"),
        text:
          error.response?.data?.message ||
          t("viewRefundFetchError"),
      });

      return [];
    } finally {
      setloading(false);
    }
  };

  useEffect(() => {
    fetchrefunds();
  }, []);

  // =====================================
  // SEARCH + FILTER
  // =====================================

  const filterrefund = useMemo(() => {
    const search = serch.toLowerCase().trim();

    return deta.filter((item) => {
      const product = getrefundproduct(item);

      const values = [
        item?._id,
        item?.Refund_ID,
        item?.Order_ID?.orderNumber,
        item?.Order_ID?._id,
        product?.name,
        product?.productName,
        product?.sku,
        item?.Payment_ID?._id,
        item?.Payment_ID?.Cashfree_Order_ID,
        item?.Cashfree_Refund_ID,
        item?.Refund_Status,
        item?.Refund_Method,
        item?.Rejection_Reason,
      ];

      const searchmatch =
        !search ||
        values.some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(search),
        );

      const statusmatch =
        status === "All" || item?.Refund_Status === status;

      const methodmatch =
        refundmethod === "All" || item?.Refund_Method === refundmethod;

      return searchmatch && statusmatch && methodmatch;
    });
  }, [deta, serch, status, refundmethod]);

  useEffect(() => {
    setpage(0);
  }, [serch, status, refundmethod, rowperpage]);

  // =====================================
  // PAGINATION
  // =====================================

  const paginatedrefunds = useMemo(() => {
    const start = page * rowperpage;

    return filterrefund.slice(start, start + rowperpage);
  }, [filterrefund, page, rowperpage]);

  // =====================================
  // STATUS COLOR
  // =====================================

  const getstatuscolor = (value) => {
    switch (value) {
      case "Success":
      case "Completed":
      case "Refunded":
        return "success";

      case "Failed":
      case "Rejected":
        return "error";

      case "Pending":
      case "Processing":
      case "Initiated":
        return "warning";

      default:
        return "default";
    }
  };

  const isfinalstatus = (value) =>
    ["Success", "Refunded", "Completed", "Rejected", "Failed"].includes(value);

  // =====================================
  // VIEW DETAILS
  // =====================================

  const handleview = (item) => {
    setselected(item);
    setopendialog(true);
  };

  // =====================================
  // CHECK CASHFREE REFUND STATUS
  // =====================================

  const handlecheckrefund = async (id) => {
    if (!id || actionloading) return;

    try {
      setactionloading(true);

      const res = await api.get(`/r/api/admin/refund/check-status/${id}`);

      const records = await fetchrefunds();

      const updated = records.find((item) => item._id === id);

      if (updated) {
        setselected(updated);
      }

      Swal.fire({
        icon: "success",
        title: t("viewRefundStatusChecked"),
        text:
          res.data.message || t("viewRefundCashfreeStatusSuccess"),
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: t("viewRefundStatusCheckFailed"),
        text:
          error.response?.data?.message ||
          t("viewRefundCashfreeStatusError"),
      });
    } finally {
      setactionloading(false);
    }
  };

  // =====================================
  // SUMMARY
  // =====================================

  const totalrefunds = deta.length;

  const pendingrefunds = deta.filter(
    (item) =>
      item?.Refund_Status === "Pending" ||
      item?.Refund_Status === "Initiated",
  ).length;

  const processingrefunds = deta.filter(
    (item) => item?.Refund_Status === "Processing",
  ).length;

  const successfulrefunds = deta.filter((item) =>
    ["Success", "Refunded", "Completed"].includes(item?.Refund_Status),
  ).length;

  const rejectedrefunds = deta.filter(
    (item) => item?.Refund_Status === "Rejected",
  ).length;

  // =====================================
  // PAYMENT DETAILS
  // =====================================

  const payment = selected?.Payment_ID;

  const paymentId =
    payment && typeof payment === "object" ? payment._id : payment;

  const selectedProduct = selected ? getrefundproduct(selected) : null;

  // =====================================
  // REFUND DETAILS
  // =====================================

  const refundDetails = selected
    ? [
        {
          label: t("viewRefundId"),
          value: selected?.Refund_ID || selected?._id || "N/A",
        },
        {
          label: t("viewRefundOrderNumber"),
          value: getordernumber(selected),
        },
        {
          label: t("viewRefundProductName"),
          value:
            selectedProduct?.name ||
            selectedProduct?.productName ||
            "N/A",
        },
        {
          label: t("viewRefundProductId"),
          value:
            getid(selected?.Return_Request_ID?.Product_ID) || "N/A",
        },
        {
          label: t("viewRefundProductPrice"),
          value:
            selectedProduct?.price != null
              ? `₹${selectedProduct.price}`
              : "N/A",
        },
        {
          label: t("viewRefundProductQuantity"),
          value: selectedProduct?.quantity ?? "N/A",
        },
        {
          label: t("viewRefundProductTotal"),
          value:
            selectedProduct?.total != null
              ? `₹${selectedProduct.total}`
              : "N/A",
        },
        {
          label: t("viewRefundAmount"),
          value: `₹${selected?.Refund_Amount ?? 0}`,
        },
        {
          label: t("viewRefundMethod"),
          value: translateMethod(selected?.Refund_Method),
        },
        {
          label: t("viewRefundCashfreeRefundId"),
          value: selected?.Cashfree_Refund_ID || "N/A",
        },
        {
          label: t("viewRefundCashfreeRefundStatus"),
          value: selected?.Cashfree_Refund_Status
            ? translateStatus(selected.Cashfree_Refund_Status)
            : "N/A",
        },
        {
          label: t("viewRefundPaymentId"),
          value: paymentId || "N/A",
        },
        {
          label: t("viewRefundCashfreeOrderId"),
          value:
            typeof payment === "object"
              ? payment?.Cashfree_Order_ID || "N/A"
              : "N/A",
        },
        {
          label: t("viewRefundPaymentStatus"),
          value:
            typeof payment === "object"
              ? translateStatus(payment?.Payment_Status)
              : "N/A",
        },
        {
          label: t("viewRefundPaymentMethod"),
          value:
            typeof payment === "object"
              ? translateMethod(payment?.Payment_Method)
              : "N/A",
        },
        {
          label: t("viewRefundPaymentAmount"),
          value:
            typeof payment === "object" &&
            payment?.Grand_Total != null
              ? `₹${payment.Grand_Total}`
              : "N/A",
        },
        {
          label: t("viewRefundDate"),
          value: selected?.Refund_Date
            ? new Date(selected.Refund_Date).toLocaleString(locale)
            : "N/A",
        },
      ]
    : [];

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
        {/* HEADER */}

        <PageHeader
          backPath="/admin/viewrequestbyadmin"
          breadcrumbs={[
            { label: t("dashboard"), path: "/admin/home" },
            {
              label: t("viewRefundUserRequest"),
              path: "/admin/viewrequestbyadmin",
            },
            {
              label: t("viewRefundBreadcrumb"),
            },
          ]}
        />

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{
            justifyContent: "space-between",
            alignItems: {
              xs: "flex-start",
              sm: "center",
            },
            mb: 3,
          }}
        >
          <Box>
            <Typography variant="h5" fontWeight={800} color="#111827">
              {t("viewRefundTitle")}
            </Typography>

            <Typography variant="body2" color="text.secondary">
              {t("viewRefundSubtitle")}
            </Typography>
          </Box>

          <Button
            variant="contained"
            startIcon={<RefreshIcon />}
            onClick={fetchrefunds}
            disabled={loading || actionloading}
            sx={{
              bgcolor: "#4f46e5",
              "&:hover": {
                bgcolor: "#4338ca",
              },
              borderRadius: 2,
              textTransform: "none",
              px: 3,
            }}
          >
            {t("refresh")}
          </Button>
        </Stack>

        {/* SUMMARY CARDS */}

        <Grid container spacing={2} sx={{ mb: 3 }}>
          {[
            {
              label: t("viewRefundTotalRefunds"),
              value: totalrefunds,
              color: "#4f46e5",
            },
            {
              label: t("viewRefundPending"),
              value: pendingrefunds,
              color: "#d97706",
            },
            {
              label: t("viewRefundProcessing"),
              value: processingrefunds,
              color: "#2563eb",
            },
            {
              label: t("viewRefundCompleted"),
              value: successfulrefunds,
              color: "#16a34a",
            },
            {
              label: t("viewRefundRejected"),
              value: rejectedrefunds,
              color: "#dc2626",
            },
          ].map((card) => (
            <Grid key={card.label} size={{ xs: 12, sm: 6, md: 2.4 }}>
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  border: "1px solid #e5e7eb",
                  borderRadius: 3,
                  bgcolor: "#fff",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {card.label}
                </Typography>

                <Typography
                  variant="h5"
                  fontWeight={800}
                  sx={{
                    mt: 1,
                    color: card.color,
                  }}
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
                placeholder={t("viewRefundSearchPlaceholder")}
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
                label={t("viewRefundStatusLabel")}
                value={status}
                onChange={(e) => setstatus(e.target.value)}
              >
                <MenuItem value="All">{t("allStatus")}</MenuItem>
                <MenuItem value="Pending">{t("viewRefundPending")}</MenuItem>
                <MenuItem value="Initiated">{t("viewRefundInitiated")}</MenuItem>
                <MenuItem value="Processing">
                  {t("viewRefundProcessing")}
                </MenuItem>
                <MenuItem value="Success">{t("viewRefundSuccess")}</MenuItem>
                <MenuItem value="Completed">
                  {t("viewRefundCompleted")}
                </MenuItem>
                <MenuItem value="Failed">{t("viewRefundFailed")}</MenuItem>
                <MenuItem value="Rejected">{t("viewRefundRejected")}</MenuItem>
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                select
                fullWidth
                size="small"
                label={t("viewRefundMethodLabel")}
                value={refundmethod}
                onChange={(e) => setrefundmethod(e.target.value)}
              >
                <MenuItem value="All">{t("viewRefundAllMethods")}</MenuItem>
                <MenuItem value="Original Payment">
                  {t("viewRefundOriginalPayment")}
                </MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </Paper>

        {/* REFUND TABLE */}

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
              {t("viewRefundTransactions")}
            </Typography>

            <Typography variant="body2" color="text.secondary">
              {t("viewRefundRecordsFound", {
                count: filterrefund.length,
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
                {t("viewRefundLoading")}
              </Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table sx={{ minWidth: 1000 }}>
                <TableHead sx={{ bgcolor: "#f8fafc" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800 }}>
                      {t("viewRefundId")}
                    </TableCell>

                    <TableCell sx={{ fontWeight: 800 }}>
                      {t("viewRefundOrder")}
                    </TableCell>

                    <TableCell sx={{ fontWeight: 800 }}>
                      {t("viewRefundProduct")}
                    </TableCell>

                    <TableCell sx={{ fontWeight: 800 }}>
                      {t("viewRefundAmount")}
                    </TableCell>

                    <TableCell sx={{ fontWeight: 800 }}>
                      {t("viewRefundMethod")}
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
                  {paginatedrefunds.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        <Box sx={{ py: 5 }}>
                          <CurrencyRupeeIcon
                            sx={{
                              fontSize: 45,
                              color: "#94a3b8",
                            }}
                          />

                          <Typography fontWeight={700} sx={{ mt: 1 }}>
                            {t("viewRefundNoRefundsFound")}
                          </Typography>

                          <Typography variant="body2" color="text.secondary">
                            {t("viewRefundChangeSearchOrFilters")}
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedrefunds.map((item) => {
                      const product = getrefundproduct(item);

                      return (
                        <TableRow key={item._id} hover>
                          <TableCell>
                            <Typography fontWeight={700}>
                              {item?.Refund_ID || item?._id || "N/A"}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Typography fontWeight={600}>
                              {getordernumber(item)}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Typography fontWeight={700}>
                              {product?.name ||
                                product?.productName ||
                                "N/A"}
                            </Typography>

                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {product?.sku || ""}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Typography fontWeight={800}>
                              ₹{item?.Refund_Amount ?? 0}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Chip
                              size="small"
                              label={translateMethod(
                                item?.Refund_Method || "Original Payment",
                              )}
                              color="info"
                              variant="outlined"
                            />
                          </TableCell>

                          <TableCell>
                            <Chip
                              size="small"
                              label={translateStatus(item?.Refund_Status)}
                              color={getstatuscolor(item?.Refund_Status)}
                            />
                          </TableCell>

                          <TableCell align="center">
                            <Tooltip title={t("viewRefundViewDetails")}>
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
            count={filterrefund.length}
            page={page}
            onPageChange={(event, newPage) => setpage(newPage)}
            rowsPerPage={rowperpage}
            onRowsPerPageChange={(event) =>
              setrowperpage(Number(event.target.value))
            }
            rowsPerPageOptions={[5, 10, 25, 50]}
            labelRowsPerPage={t("rowsPerPage")}
            labelDisplayedRows={({ from, to, count }) =>
              t("paginationDisplayedRows", {
                from,
                to,
                count: count !== -1 ? count : `more than ${to}`,
              })
            }
          />
        </Paper>

        {/* REFUND DETAILS DIALOG */}

        <Dialog
          open={opendialog}
          onClose={() => {
            if (!actionloading) {
              setopendialog(false);
            }
          }}
          fullWidth
          maxWidth="md"
        >
          {selected && (
            <>
              <DialogTitle sx={{ fontWeight: 800 }}>
                {t("viewRefundDetails")}
              </DialogTitle>

              <DialogContent dividers>
                <Grid container spacing={3}>
                  {refundDetails.map((field) => (
                    <Grid key={field.label} size={{ xs: 12, sm: 6 }}>
                      <Typography variant="caption" color="text.secondary">
                        {field.label}
                      </Typography>

                      <Typography
                        fontWeight={700}
                        sx={{
                          overflowWrap: "anywhere",
                        }}
                      >
                        {field.value}
                      </Typography>
                    </Grid>
                  ))}

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" color="text.secondary">
                      {t("status")}
                    </Typography>

                    <Box sx={{ mt: 0.5 }}>
                      <Chip
                        label={translateStatus(selected?.Refund_Status)}
                        color={getstatuscolor(selected?.Refund_Status)}
                      />
                    </Box>
                  </Grid>

                  <Grid size={{ xs: 12 }}>
                    <Typography variant="caption" color="text.secondary">
                      {t("viewRefundAdminNotes")}
                    </Typography>

                    <Typography fontWeight={600}>
                      {selected?.Admin_Notes || "N/A"}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12 }}>
                    <Typography variant="caption" color="text.secondary">
                      {t("viewRefundRejectionReason")}
                    </Typography>

                    <Typography fontWeight={600}>
                      {selected?.Rejection_Reason ||
                        t("viewRefundNoRejectionReason")}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12 }}>
                    <Typography variant="caption" color="text.secondary">
                      {t("viewRefundStatusReason")}
                    </Typography>

                    <Typography fontWeight={600}>
                      {selected?.Status_Reason || "N/A"}
                    </Typography>
                  </Grid>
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

                {selected?.Cashfree_Refund_ID &&
                  !isfinalstatus(selected?.Refund_Status) && (
                    <Button
                      variant="contained"
                      startIcon={<RefreshIcon />}
                      disabled={actionloading}
                      onClick={() => handlecheckrefund(selected._id)}
                    >
                      {t("viewRefundCheckCashfreeStatus")}
                    </Button>
                  )}

                {selected?.Cashfree_Refund_ID &&
                  isfinalstatus(selected?.Refund_Status) && (
                    <Chip
                      color={getstatuscolor(selected?.Refund_Status)}
                      label={t("viewRefundFinalStatus", {
                        status: translateStatus(selected?.Refund_Status),
                      })}
                    />
                  )}
              </DialogActions>

              {actionloading && (
                <Box
                  sx={{
                    pb: 2,
                    textAlign: "center",
                  }}
                >
                  <CircularProgress size={24} />
                </Box>
              )}
            </>
          )}
        </Dialog>
      </Box>
    </AdminDrawer>
  );
}