import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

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

import Swal from "sweetalert2";
import AdminDrawer from "./AdminDrawer";

const formatCurrency = (amount) => {
  return `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
};

const formatDate = (date) => {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "-";

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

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
      const res = await axios.get(
        `${api_url}/sellarpayment/admin/viewpaymenthistory`,
        {
          withCredentials: true,
        },
      );

      setdeta(Array.isArray(res.data.data) ? res.data.data : []);
    } catch (error) {
      setdeta([]);

      Swal.fire({
        icon: "error",
        title: "Failed to Load",
        text:
          error.response?.data?.message || "Unable to fetch payment history.",
        confirmButtonColor: "#4F46E5",
      });
    } finally {
      setloading(false);
    }
  }, [api_url]);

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
        statusFilter === "All" || item.Payment_Status === statusFilter;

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
    { label: "PO Number", key: "PO_Number" },
    { label: "Wholesaler", key: "Wholesaler" },
    { label: "Grand Total", key: "Grand_Total" },
    { label: "Total Paid", key: "Total_Paid" },
    { label: "Remaining", key: "Remaining_Amount" },
    { label: "Payment Method", key: "Payment_Method" },
    { label: "Transaction ID", key: "Transaction_ID" },
    { label: "Payment Date", key: "Payment_Date" },
    { label: "Payment Status", key: "Payment_Status" },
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
          title="Wholesaler Payment History"
          subtitle="View all purchase order payment transactions and wholesaler details"
          backPath="/admin/viewpurchaseorder"
          breadcrumbs={[
            { label: "Dashboard", path: "/admin/home" },
            { label: "purchase order" , path : "/admin/viewpurchaseorder" },
            { label: "payment history" },
          ]}
        />
        
        {/* Header */}
        {/* <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
          <Box
            sx={{
              p: 1.3,
              borderRadius: 2,
              bgcolor: "#EEF2FF",
              color: "#4F46E5",
              display: "flex",
            }}
          >
            <PaymentsIcon />
          </Box>

          <Box>
            <Typography variant="h5" fontWeight={700} color="#1E293B">
              Wholesaler Payment History
            </Typography>

            <Typography variant="body2" color="text.secondary">
              View all purchase order payment transactions and wholesaler
              details
            </Typography>
          </Box>
        </Stack> */}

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
                  Total Transactions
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
                  Total Payment Amount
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
                  Successful Payment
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
                  {successfulTransactions} successful transactions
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
                All Payment Transactions
              </Typography>

              <Typography variant="body2" color="text.secondary">
                {filteredData.length} payment records found
              </Typography>
            </Box>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                size="small"
                placeholder="Search PO, wholesaler, transaction..."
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
                <InputLabel>Payment Status</InputLabel>

                <Select
                  value={statusFilter}
                  label="Payment Status"
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(0);
                  }}
                >
                  <MenuItem value="All">All Status</MenuItem>
                  <MenuItem value="Success">Success</MenuItem>
                  <MenuItem value="Pending">Pending</MenuItem>
                  <MenuItem value="Failed">Failed</MenuItem>
                </Select>
              </FormControl>
            </Stack>
          </Box>

          <Divider />

          {/* Loading */}
          {loading ? (
            <Box sx={{ py: 8, textAlign: "center" }}>
              <CircularProgress />
              <Typography sx={{ mt: 2 }} color="text.secondary">
                Loading payment history...
              </Typography>
            </Box>
          ) : filteredData.length === 0 ? (
            <Box sx={{ py: 8, textAlign: "center" }}>
              <ReceiptLongIcon sx={{ fontSize: 48, color: "#94A3B8" }} />

              <Typography fontWeight={600} sx={{ mt: 1 }}>
                No Payment Records Found
              </Typography>

              <Typography variant="body2" color="text.secondary">
                No payment transactions match your search.
              </Typography>
            </Box>
          ) : (
            <>
              <TableContainer sx={{ overflowX: "auto" }}>
                <Table sx={{ minWidth: 1600 }}>
                  <TableHead sx={{ bgcolor: "#F1F5F9" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Sr.</TableCell>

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
                            direction={orderBy === heading.key ? order : "asc"}
                            onClick={() => HandleSort(heading.key)}
                          >
                            {heading.label}
                          </TableSortLabel>
                        </TableCell>
                      ))}

                      <TableCell sx={{ fontWeight: 700 }}>Action</TableCell>

                      <TableCell sx={{ fontWeight: 700 }}>Details</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {paginatedData.map((item, index) => {
                      const po = item.Purchase_Order_ID || {};
                      const wholesaler = item.Wholesaler_ID || {};
                      const isExpanded = expandedRow === item._id;

                      const remainingAmount = Number(po.Remaining_Amount || 0);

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
                                  remainingAmount > 0 ? "#DC2626" : "#16A34A"
                                }
                                sx={{ whiteSpace: "nowrap" }}
                              >
                                {formatCurrency(remainingAmount)}
                              </Typography>
                            </TableCell>

                            {/* Payment Method */}
                            <TableCell>
                              <Chip
                                label={item.Payment_Method || "-"}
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
                                label={item.Payment_Status || "Unknown"}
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
                                      `/admin/createpaymentorder/${po._id}`,{
                                        state : {from : "view payment"}
                                      }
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
                                  Pay Now
                                </Button>
                              ) : (
                                <Chip
                                  label="Fully Paid"
                                  color="success"
                                  size="small"
                                  sx={{ fontWeight: 600 }}
                                />
                              )}
                            </TableCell>

                            {/* Details */}
                            <TableCell>
                              <Tooltip title="View payment and wholesaler details">
                                <IconButton
                                  size="small"
                                  onClick={() =>
                                    setExpandedRow(isExpanded ? null : item._id)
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
                                    Payment Details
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
                                        Payment ID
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
                                        Purchase Order Status
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        fontWeight={600}
                                      >
                                        {po.Status || "-"}
                                      </Typography>
                                    </Box>

                                    <Box>
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        PO Payment Status
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        fontWeight={600}
                                      >
                                        {po.Payment_Status || "-"}
                                      </Typography>
                                    </Box>

                                    <Box>
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        Subtotal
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
                                        Tax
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
                                        Grand Total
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
                                        Contact Person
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
                                        Mobile Number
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
                                        Email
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
                                        Address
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
                                        GST Number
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
                                        Paid By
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
                                        Notes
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
                                        PO Order Date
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
                                        Expected Delivery
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        fontWeight={600}
                                      >
                                        {formatDate(po.Expected_Delivery_Date)}
                                      </Typography>
                                    </Box>
                                  </Box>

                                  {/* Products */}
                                  <Typography
                                    fontWeight={700}
                                    sx={{ mt: 3, mb: 1 }}
                                  >
                                    Purchase Order Products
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
                                              Product
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>
                                              Quantity
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>
                                              Received
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>
                                              Purchase Price
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>
                                              Total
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
                                      No product details available.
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
              />
            </>
          )}
        </Paper>
      </Box>
    </AdminDrawer>
  );
}
