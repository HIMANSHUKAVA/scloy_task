
import React, { useCallback, useEffect, useMemo, useState } from "react";
import api from "../axiosInstance";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableBody from "@mui/material/TableBody";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TablePagination from "@mui/material/TablePagination";
import TableSortLabel from "@mui/material/TableSortLabel";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import CircularProgress from "@mui/material/CircularProgress";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import Divider from "@mui/material/Divider";
import Collapse from "@mui/material/Collapse";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Button from "@mui/material/Button";
import PageHeader from "../ReuseComponent/PageHeader";

import PaymentsIcon from "@mui/icons-material/Payments";
import SearchIcon from "@mui/icons-material/Search";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

import AdminDrawer from "./AdminDrawer";

const GetStatusColor = (status) => {
  switch (status) {
    case "Success":
      return "success";
    case "Pending":
      return "warning";
    case "Failed":
      return "error";
    default:
      return "default";
  }
};

export default function ViewPurchasePayment() {
  const navigate = useNavigate();
  const api_url = import.meta.env.VITE_API_URL;
  const { t, i18n } = useTranslation();

  const locale =
    i18n.language?.startsWith("hi")
      ? "hi-IN"
      : i18n.language?.startsWith("gu")
        ? "gu-IN"
        : "en-IN";

  const formatCurrency = (amount) => {
    return `₹${Number(amount || 0).toLocaleString(locale, {
      maximumFractionDigits: 2,
    })}`;
  };

  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "-";

    return parsedDate.toLocaleString(locale, {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const translateStatus = (value) => {
    const statusKeys = {
      Success: "viewPurchasePaymentSuccess",
      Pending: "viewPurchasePaymentPending",
      Failed: "viewPurchasePaymentFailed",
      Unknown: "viewPurchasePaymentUnknown",
      Paid: "viewPurchasePaymentPaid",
      Unpaid: "viewPurchasePaymentUnpaid",
      Partial: "viewPurchasePaymentPartial",
      Completed: "viewPurchasePaymentCompleted",
      Processing: "viewPurchasePaymentProcessing",
      Delivered: "viewPurchasePaymentDelivered",
      Cancelled: "viewPurchasePaymentCancelled",
      Approved: "viewPurchasePaymentApproved",
      Rejected: "viewPurchasePaymentRejected",
    };

    return statusKeys[value] ? t(statusKeys[value]) : value || "-";
  };

  const translatePaymentMethod = (value) => {
    const methodKeys = {
      Cash: "viewPurchasePaymentCash",
      UPI: "viewPurchasePaymentUPI",
      Card: "viewPurchasePaymentCard",
      "Bank Transfer": "viewPurchasePaymentBankTransfer",
      Cheque: "viewPurchasePaymentCheque",
      Other: "viewPurchasePaymentOther",
    };

    return methodKeys[value] ? t(methodKeys[value]) : value || "-";
  };

  const [deta, setdeta] = useState([]);
  const [loading, setloading] = useState(true);
  const [search, setsearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [expandedRow, setExpandedRow] = useState(null);

  // Sorting
  const [order, setOrder] = useState("desc");
  const [orderBy, setOrderBy] = useState("createdAt");

  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  // Fetch Payment History
  const FetchPaymentHistory = useCallback(async () => {
    setloading(true);

    try {
      const res = await api.get(
        `/sellarpayment/admin/viewpaymenthistory`,
      );

      setdeta(Array.isArray(res.data.data) ? res.data.data : []);
    } catch (error) {
      setdeta([]);

      if (error.response?.data?.code === "SESSION_REPLACED") {
        return;
      }
    } finally {
      setloading(false);
    }
  }, []);

  useEffect(() => {
    FetchPaymentHistory();
  }, [FetchPaymentHistory]);

  // Search and Filter
  const filteredData = useMemo(() => {
    const value = search.toLowerCase().trim();

    return deta.filter((item) => {
      const po = item.Purchase_Order_ID || {};
      const wholesaler = item.Wholesaler_ID || {};

      const searchableValues = [
        po.PO_Number,
        wholesaler.Wholesaler_Name,
        wholesaler.Company_Name,
        wholesaler.Contact_person,
        wholesaler.Mobile_number,
        wholesaler.Email,
        item.Payment_Method,
        item.Transaction_ID,
        item.Payment_Status,
        item.Notes,
      ];

      const matchesSearch = searchableValues.some((field) =>
        String(field || "")
          .toLowerCase()
          .includes(value),
      );

      const matchesStatus =
        statusFilter === "All" ||
        item.Payment_Status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [deta, search, statusFilter]);

  // Sorting
  const sortedData = useMemo(() => {
    const data = [...filteredData];

    data.sort((a, b) => {
      let valueA;
      let valueB;

      const poA = a.Purchase_Order_ID || {};
      const poB = b.Purchase_Order_ID || {};

      const wholesalerA = a.Wholesaler_ID || {};
      const wholesalerB = b.Wholesaler_ID || {};

      switch (orderBy) {
        case "PO_Number":
          valueA = poA.PO_Number || "";
          valueB = poB.PO_Number || "";
          break;

        case "Wholesaler":
          valueA = wholesalerA.Wholesaler_Name || "";
          valueB = wholesalerB.Wholesaler_Name || "";
          break;

        case "Grand_Total":
          valueA = Number(poA.Grand_Total || 0);
          valueB = Number(poB.Grand_Total || 0);
          break;

        case "Total_Paid":
          valueA = Number(poA.Total_Paid || 0);
          valueB = Number(poB.Total_Paid || 0);
          break;

        case "Remaining_Amount":
          valueA = Number(poA.Remaining_Amount || 0);
          valueB = Number(poB.Remaining_Amount || 0);
          break;

        case "Payment_Method":
          valueA = a.Payment_Method || "";
          valueB = b.Payment_Method || "";
          break;

        case "Transaction_ID":
          valueA = a.Transaction_ID || "";
          valueB = b.Transaction_ID || "";
          break;

        case "Payment_Status":
          valueA = a.Payment_Status || "";
          valueB = b.Payment_Status || "";
          break;

        case "Payment_Date":
          valueA = new Date(a.Payment_Date || 0).getTime();
          valueB = new Date(b.Payment_Date || 0).getTime();
          break;

        default:
          valueA = new Date(a.createdAt || 0).getTime();
          valueB = new Date(b.createdAt || 0).getTime();
      }

      if (typeof valueA === "number" && typeof valueB === "number") {
        return order === "asc" ? valueA - valueB : valueB - valueA;
      }

      return order === "asc"
        ? String(valueA).localeCompare(String(valueB))
        : String(valueB).localeCompare(String(valueA));
    });

    return data;
  }, [filteredData, order, orderBy]);

  // Sorting Handler
  const HandleSort = (column) => {
    const isAsc = orderBy === column && order === "asc";

    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(column);
    setPage(0);
  };

  // Pagination
  const HandleChangePage = (_, newPage) => {
    setPage(newPage);
  };

  const HandleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Summary
  const totalTransactions = deta.length;

  const totalPaymentAmount = deta.reduce(
    (sum, item) => sum + Number(item.Amount || 0),
    0,
  );

  const successfulAmount = deta
    .filter((item) => item.Payment_Status === "Success")
    .reduce((sum, item) => sum + Number(item.Amount || 0), 0);

  const successfulTransactions = deta.filter(
    (item) => item.Payment_Status === "Success",
  ).length;

  // Current Page Data
  const paginatedData = sortedData.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );

  // Table Headers
  const headers = [
    { label: t("viewPurchasePaymentPONumber"), key: "PO_Number" },
    { label: t("viewPurchasePaymentWholesaler"), key: "Wholesaler" },
    { label: t("viewPurchasePaymentGrandTotal"), key: "Grand_Total" },
    { label: t("viewPurchasePaymentTotalPaid"), key: "Total_Paid" },
    { label: t("viewPurchasePaymentRemaining"), key: "Remaining_Amount" },
    { label: t("viewPurchasePaymentMethod"), key: "Payment_Method" },
    { label: t("viewPurchasePaymentTransactionID"), key: "Transaction_ID" },
    { label: t("viewPurchasePaymentDate"), key: "Payment_Date" },
    { label: t("viewPurchasePaymentStatus"), key: "Payment_Status" },
  ];

  return (
    <AdminDrawer>
      <Box
        sx={{
          p: { xs: 2, md: 4 },
          minHeight: "100vh",
          bgcolor: "#F8FAFC",
        }}
      >
        <PageHeader
          title={t("viewPurchasePaymentPageTitle")}
          subtitle={t("viewPurchasePaymentPageSubtitle")}
          backPath="/admin/viewpurchaseorder"
          breadcrumbs={[
            {
              label: t("dashboard"),
              path: "/admin/home",
            },
            {
              label: t("viewPurchasePaymentPurchaseOrder"),
              path: "/admin/viewpurchaseorder",
            },
            {
              label: t("viewPurchasePaymentHistory"),
            },
          ]}
        />

        {/* Summary Cards */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              lg: "repeat(3, 1fr)",
            },
            gap: 2,
            mt: 3,
          }}
        >
          {/* Total Transactions */}
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 3,
              border: "1px solid #E2E8F0",
            }}
          >
            <Stack
              direction="row"
              sx={{
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Box>
                <Typography color="text.secondary" variant="body2">
                  {t("viewPurchasePaymentTotalTransactions")}
                </Typography>

                <Typography variant="h5" fontWeight={700} sx={{ mt: 1 }}>
                  {totalTransactions}
                </Typography>
              </Box>

              <Box
                sx={{
                  p: 1.3,
                  borderRadius: 2,
                  bgcolor: "#EEF2FF",
                  color: "#4F46E5",
                  display: "flex",
                }}
              >
                <ReceiptLongIcon />
              </Box>
            </Stack>
          </Paper>

          {/* Total Payment Amount */}
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 3,
              border: "1px solid #E2E8F0",
            }}
          >
            <Stack
              direction="row"
              sx={{
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Box>
                <Typography color="text.secondary" variant="body2">
                  {t("viewPurchasePaymentTotalAmount")}
                </Typography>

                <Typography variant="h5" fontWeight={700} sx={{ mt: 1 }}>
                  {formatCurrency(totalPaymentAmount)}
                </Typography>
              </Box>

              <Box
                sx={{
                  p: 1.3,
                  borderRadius: 2,
                  bgcolor: "#EFF6FF",
                  color: "#2563EB",
                  display: "flex",
                }}
              >
                <PaymentsIcon />
              </Box>
            </Stack>
          </Paper>

          {/* Successful Payment */}
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 3,
              border: "1px solid #E2E8F0",
            }}
          >
            <Stack
              direction="row"
              sx={{
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Box>
                <Typography color="text.secondary" variant="body2">
                  {t("viewPurchasePaymentSuccessfulPayment")}
                </Typography>

                <Typography
                  variant="h5"
                  fontWeight={700}
                  color="#16A34A"
                  sx={{ mt: 1 }}
                >
                  {formatCurrency(successfulAmount)}
                </Typography>

                <Typography variant="caption" color="text.secondary">
                  {t("viewPurchasePaymentSuccessfulTransactions", {
                    count: successfulTransactions,
                  })}
                </Typography>
              </Box>

              <Box
                sx={{
                  p: 1.3,
                  borderRadius: 2,
                  bgcolor: "#F0FDF4",
                  color: "#16A34A",
                  display: "flex",
                }}
              >
                <CheckCircleIcon />
              </Box>
            </Stack>
          </Paper>
        </Box>

        {/* Payment Table */}
        <Paper
          elevation={0}
          sx={{
            mt: 3,
            border: "1px solid #E2E8F0",
            borderRadius: 3,
            overflow: "hidden",
          }}
        >
          {/* Search and Filter */}
          <Box
            sx={{
              p: 2.5,
              display: "flex",
              justifyContent: "space-between",
              alignItems: { xs: "stretch", md: "center" },
              flexDirection: { xs: "column", md: "row" },
              gap: 2,
            }}
          >
            <Box>
              <Typography fontWeight={700} color="#1E293B">
                {t("viewPurchasePaymentAllTransactions")}
              </Typography>

              <Typography variant="body2" color="text.secondary">
                {t("viewPurchasePaymentRecordsFound", {
                  count: filteredData.length,
                })}
              </Typography>
            </Box>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                size="small"
                placeholder={t("viewPurchasePaymentSearchPlaceholder")}
                value={search}
                onChange={(e) => {
                  setsearch(e.target.value);
                  setPage(0);
                }}
                sx={{ width: { xs: "100%", sm: 310 } }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>{t("viewPurchasePaymentStatus")}</InputLabel>

                <Select
                  value={statusFilter}
                  label={t("viewPurchasePaymentStatus")}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(0);
                  }}
                >
                  <MenuItem value="All">
                    {t("viewPurchasePaymentAllStatus")}
                  </MenuItem>
                  <MenuItem value="Success">
                    {t("viewPurchasePaymentSuccess")}
                  </MenuItem>
                  <MenuItem value="Pending">
                    {t("viewPurchasePaymentPending")}
                  </MenuItem>
                  <MenuItem value="Failed">
                    {t("viewPurchasePaymentFailed")}
                  </MenuItem>
                </Select>
              </FormControl>
            </Stack>
          </Box>

          <Divider />

          {/* Loading and Empty State */}
          {loading ? (
            <Box sx={{ py: 8, textAlign: "center" }}>
              <CircularProgress />
              <Typography sx={{ mt: 2 }} color="text.secondary">
                {t("viewPurchasePaymentLoading")}
              </Typography>
            </Box>
          ) : filteredData.length === 0 ? (
            <Box sx={{ py: 8, textAlign: "center" }}>
              <ReceiptLongIcon sx={{ fontSize: 48, color: "#94A3B8" }} />

              <Typography fontWeight={600} sx={{ mt: 1 }}>
                {t("viewPurchasePaymentNoRecords")}
              </Typography>

              <Typography variant="body2" color="text.secondary">
                {t("viewPurchasePaymentNoMatchingRecords")}
              </Typography>
            </Box>
          ) : (
            <>
              <TableContainer sx={{ overflowX: "auto" }}>
                <Table sx={{ minWidth: 1600 }}>
                  <TableHead sx={{ bgcolor: "#F1F5F9" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>
                        {t("viewPurchasePaymentSerialNumber")}
                      </TableCell>

                      {headers.map((heading) => (
                        <TableCell
                          key={heading.key}
                          sx={{
                            fontWeight: 700,
                            color: "#334155",
                            whiteSpace: "nowrap",
                          }}
                        >
                          <TableSortLabel
                            active={orderBy === heading.key}
                            direction={
                              orderBy === heading.key ? order : "asc"
                            }
                            onClick={() => HandleSort(heading.key)}
                          >
                            {heading.label}
                          </TableSortLabel>
                        </TableCell>
                      ))}

                      <TableCell sx={{ fontWeight: 700 }}>
                        {t("viewPurchasePaymentAction")}
                      </TableCell>

                      <TableCell sx={{ fontWeight: 700 }}>
                        {t("viewPurchasePaymentDetails")}
                      </TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {paginatedData.map((item, index) => {
                      const po = item.Purchase_Order_ID || {};
                      const wholesaler = item.Wholesaler_ID || {};
                      const isExpanded = expandedRow === item._id;

                      const remainingAmount = Number(
                        po.Remaining_Amount || 0,
                      );

                      return (
                        <React.Fragment key={item._id}>
                          <TableRow hover>
                            <TableCell>
                              {page * rowsPerPage + index + 1}
                            </TableCell>

                            {/* PO Number */}
                            <TableCell>
                              <Typography
                                fontWeight={600}
                                color="#4F46E5"
                                sx={{ whiteSpace: "nowrap" }}
                              >
                                {po.PO_Number || "-"}
                              </Typography>
                            </TableCell>

                            {/* Wholesaler */}
                            <TableCell>
                              <Box>
                                <Typography fontWeight={600}>
                                  {wholesaler.Wholesaler_Name || "-"}
                                </Typography>

                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                >
                                  {wholesaler.Company_Name || "-"}
                                </Typography>
                              </Box>
                            </TableCell>

                            {/* Grand Total */}
                            <TableCell>
                              <Typography
                                fontWeight={600}
                                sx={{ whiteSpace: "nowrap" }}
                              >
                                {formatCurrency(po.Grand_Total)}
                              </Typography>
                            </TableCell>

                            {/* Total Paid */}
                            <TableCell>
                              <Typography
                                fontWeight={600}
                                color="#16A34A"
                                sx={{ whiteSpace: "nowrap" }}
                              >
                                {formatCurrency(po.Total_Paid)}
                              </Typography>
                            </TableCell>

                            {/* Remaining */}
                            <TableCell>
                              <Typography
                                fontWeight={600}
                                color={
                                  remainingAmount > 0
                                    ? "#DC2626"
                                    : "#16A34A"
                                }
                                sx={{ whiteSpace: "nowrap" }}
                              >
                                {formatCurrency(remainingAmount)}
                              </Typography>
                            </TableCell>

                            {/* Payment Method */}
                            <TableCell>
                              <Chip
                                label={translatePaymentMethod(
                                  item.Payment_Method,
                                )}
                                size="small"
                                variant="outlined"
                                sx={{ fontWeight: 600 }}
                              />
                            </TableCell>

                            {/* Transaction ID */}
                            <TableCell>
                              <Typography
                                variant="body2"
                                sx={{ whiteSpace: "nowrap" }}
                              >
                                {item.Transaction_ID || "-"}
                              </Typography>
                            </TableCell>

                            {/* Payment Date */}
                            <TableCell>
                              <Typography
                                variant="body2"
                                sx={{ whiteSpace: "nowrap" }}
                              >
                                {formatDate(item.Payment_Date)}
                              </Typography>
                            </TableCell>

                            {/* Payment Status */}
                            <TableCell>
                              <Chip
                                label={translateStatus(
                                  item.Payment_Status || "Unknown",
                                )}
                                size="small"
                                color={GetStatusColor(item.Payment_Status)}
                                sx={{ fontWeight: 600, minWidth: 85 }}
                              />
                            </TableCell>

                            {/* Pay Now Action */}
                            <TableCell>
                              {remainingAmount > 0 && po._id ? (
                                <Button
                                  variant="contained"
                                  size="small"
                                  endIcon={<ArrowForwardIcon />}
                                  onClick={() =>
                                    navigate(
                                      `/admin/createpaymentorder/${po._id}`,
                                      {
                                        state: { from: "view payment" },
                                      },
                                    )
                                  }
                                  sx={{
                                    textTransform: "none",
                                    fontWeight: 600,
                                    borderRadius: 2,
                                    bgcolor: "#4F46E5",
                                    whiteSpace: "nowrap",
                                    "&:hover": {
                                      bgcolor: "#4338CA",
                                    },
                                  }}
                                >
                                  {t("viewPurchasePaymentPayNow")}
                                </Button>
                              ) : (
                                <Chip
                                  label={t("viewPurchasePaymentFullyPaid")}
                                  color="success"
                                  size="small"
                                  sx={{ fontWeight: 600 }}
                                />
                              )}
                            </TableCell>

                            {/* Details */}
                            <TableCell>
                              <Tooltip
                                title={t(
                                  "viewPurchasePaymentViewDetailsTooltip",
                                )}
                              >
                                <IconButton
                                  size="small"
                                  onClick={() =>
                                    setExpandedRow(
                                      isExpanded ? null : item._id,
                                    )
                                  }
                                >
                                  {isExpanded ? (
                                    <KeyboardArrowUpIcon />
                                  ) : (
                                    <KeyboardArrowDownIcon />
                                  )}
                                </IconButton>
                              </Tooltip>
                            </TableCell>
                          </TableRow>

                          {/* Expanded Details */}
                          <TableRow>
                            <TableCell
                              colSpan={headers.length + 3}
                              sx={{
                                py: 0,
                                borderBottom: isExpanded ? undefined : 0,
                              }}
                            >
                              <Collapse
                                in={isExpanded}
                                timeout="auto"
                                unmountOnExit
                              >
                                <Box sx={{ p: 3, bgcolor: "#F8FAFC" }}>
                                  <Typography fontWeight={700} sx={{ mb: 2 }}>
                                    {t("viewPurchasePaymentDetailsHeading")}
                                  </Typography>

                                  <Box
                                    sx={{
                                      display: "grid",
                                      gridTemplateColumns: {
                                        xs: "1fr",
                                        sm: "repeat(2, 1fr)",
                                        lg: "repeat(3, 1fr)",
                                      },
                                      gap: 2,
                                    }}
                                  >
                                    <Box>
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        {t("viewPurchasePaymentPaymentID")}
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        fontWeight={600}
                                      >
                                        {item._id}
                                      </Typography>
                                    </Box>

                                    <Box>
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        {t(
                                          "viewPurchasePaymentPurchaseOrderStatus",
                                        )}
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        fontWeight={600}
                                      >
                                        {translateStatus(po.Status)}
                                      </Typography>
                                    </Box>

                                    <Box>
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        {t("viewPurchasePaymentPOPaymentStatus")}
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        fontWeight={600}
                                      >
                                        {translateStatus(po.Payment_Status)}
                                      </Typography>
                                    </Box>

                                    <Box>
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        {t("viewPurchasePaymentSubtotal")}
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        fontWeight={600}
                                      >
                                        {formatCurrency(po.Subtotal)}
                                      </Typography>
                                    </Box>

                                    <Box>
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        {t("viewPurchasePaymentTax")}
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        fontWeight={600}
                                      >
                                        {Number(po.Tax || 0)}%
                                      </Typography>
                                    </Box>

                                    <Box>
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        {t("viewPurchasePaymentGrandTotal")}
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        fontWeight={600}
                                      >
                                        {formatCurrency(po.Grand_Total)}
                                      </Typography>
                                    </Box>

                                    <Box>
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        {t("viewPurchasePaymentContactPerson")}
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        fontWeight={600}
                                      >
                                        {wholesaler.Contact_person || "-"}
                                      </Typography>
                                    </Box>

                                    <Box>
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        {t("viewPurchasePaymentMobileNumber")}
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        fontWeight={600}
                                      >
                                        {wholesaler.Mobile_number || "-"}
                                      </Typography>
                                    </Box>

                                    <Box>
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        {t("email")}
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        fontWeight={600}
                                      >
                                        {wholesaler.Email || "-"}
                                      </Typography>
                                    </Box>

                                    <Box>
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        {t("viewPurchasePaymentAddress")}
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        fontWeight={600}
                                      >
                                        {wholesaler.Address || "-"}
                                      </Typography>
                                    </Box>

                                    <Box>
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        {t("viewPurchasePaymentGSTNumber")}
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        fontWeight={600}
                                      >
                                        {wholesaler.GST_Number || "-"}
                                      </Typography>
                                    </Box>

                                    <Box>
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        {t("viewPurchasePaymentPaidBy")}
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        fontWeight={600}
                                      >
                                        {item.Paid_By?.username ||
                                          item.Paid_By?.name ||
                                          "-"}
                                      </Typography>
                                    </Box>

                                    <Box>
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        {t("viewPurchasePaymentNotes")}
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        fontWeight={600}
                                      >
                                        {item.Notes || "-"}
                                      </Typography>
                                    </Box>

                                    <Box>
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        {t("viewPurchasePaymentPOOrderDate")}
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        fontWeight={600}
                                      >
                                        {formatDate(po.Order_Date)}
                                      </Typography>
                                    </Box>

                                    <Box>
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        {t(
                                          "viewPurchasePaymentExpectedDelivery",
                                        )}
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        fontWeight={600}
                                      >
                                        {formatDate(
                                          po.Expected_Delivery_Date,
                                        )}
                                      </Typography>
                                    </Box>
                                  </Box>

                                  {/* Products */}
                                  <Typography
                                    fontWeight={700}
                                    sx={{ mt: 3, mb: 1 }}
                                  >
                                    {t("viewPurchasePaymentProducts")}
                                  </Typography>

                                  {Array.isArray(po.Products) &&
                                  po.Products.length > 0 ? (
                                    <TableContainer
                                      component={Paper}
                                      elevation={0}
                                      sx={{ border: "1px solid #E2E8F0" }}
                                    >
                                      <Table size="small">
                                        <TableHead sx={{ bgcolor: "#F1F5F9" }}>
                                          <TableRow>
                                            <TableCell sx={{ fontWeight: 700 }}>
                                              {t("product")}
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>
                                              {t("quantity")}
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>
                                              {t(
                                                "viewPurchasePaymentReceived",
                                              )}
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>
                                              {t(
                                                "viewPurchasePaymentPurchasePrice",
                                              )}
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>
                                              {t("viewPurchasePaymentTotal")}
                                            </TableCell>
                                          </TableRow>
                                        </TableHead>

                                        <TableBody>
                                          {po.Products.map((product) => (
                                            <TableRow key={product._id}>
                                              <TableCell>
                                                {product.Product_Name || "-"}
                                              </TableCell>

                                              <TableCell>
                                                {product.Quantity ?? 0}
                                              </TableCell>

                                              <TableCell>
                                                {product.Received_Quantity ?? 0}
                                              </TableCell>

                                              <TableCell>
                                                {formatCurrency(
                                                  product.Purchase_Price,
                                                )}
                                              </TableCell>

                                              <TableCell>
                                                {formatCurrency(product.Total)}
                                              </TableCell>
                                            </TableRow>
                                          ))}
                                        </TableBody>
                                      </Table>
                                    </TableContainer>
                                  ) : (
                                    <Typography
                                      variant="body2"
                                      color="text.secondary"
                                    >
                                      {t(
                                        "viewPurchasePaymentNoProductDetails",
                                      )}
                                    </Typography>
                                  )}
                                </Box>
                              </Collapse>
                            </TableCell>
                          </TableRow>
                        </React.Fragment>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Pagination */}
              <TablePagination
                component="div"
                count={sortedData.length}
                page={page}
                onPageChange={HandleChangePage}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={HandleChangeRowsPerPage}
                rowsPerPageOptions={[5, 10, 25, 50]}
                labelRowsPerPage={t("rowsPerPage")}
              />
            </>
          )}
        </Paper>
      </Box>
    </AdminDrawer>
  );
}
