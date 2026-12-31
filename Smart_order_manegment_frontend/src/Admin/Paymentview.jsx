
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import AdminDrawer from "../Admin/AdminDrawer";
import api from "../axiosInstance";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Stack from "@mui/material/Stack";
import Chip from "@mui/material/Chip";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TablePagination from "@mui/material/TablePagination";
import CircularProgress from "@mui/material/CircularProgress";
import Avatar from "@mui/material/Avatar";
import Divider from "@mui/material/Divider";

import SearchIcon from "@mui/icons-material/Search";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import PendingActionsOutlinedIcon from "@mui/icons-material/PendingActionsOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";

import PageHeader from "../ReuseComponent/PageHeader";

// Get User Name
const getUserName = (item, fallback = "User") => {
  const user = item.User_ID;

  if (user && typeof user === "object") {
    return user.username || user.name || user.email || fallback;
  }

  return fallback;
};

// Get User Email
const getUserEmail = (item) => {
  const user = item.User_ID;

  if (user && typeof user === "object") {
    return user.email || "";
  }

  return "";
};

// Format Currency
const formatCurrency = (amount, locale = "en-IN") => {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);
};

// Format Date
const formatDate = (date, locale = "en-IN", fallback = "N/A") => {
  if (!date) return fallback;

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return fallback;

  return parsedDate.toLocaleDateString(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// Status Chip
const getStatusChip = (status, t) => {
  const value = status?.toLowerCase();

  if (value === "paid") {
    return (
      <Chip
        icon={<CheckCircleOutlineIcon />}
        label={t("paid")}
        size="small"
        sx={{
          bgcolor: "#ECFDF3",
          color: "#15803D",
          fontWeight: 700,
          border: "1px solid #BBF7D0",
          "& .MuiChip-icon": { color: "#15803D" },
        }}
      />
    );
  }

  if (value === "failed") {
    return (
      <Chip
        icon={<CancelOutlinedIcon />}
        label={t("failed")}
        size="small"
        sx={{
          bgcolor: "#FEF2F2",
          color: "#DC2626",
          fontWeight: 700,
          border: "1px solid #FECACA",
          "& .MuiChip-icon": { color: "#DC2626" },
        }}
      />
    );
  }

  return (
    <Chip
      icon={<PendingActionsOutlinedIcon />}
      label={t("pending")}
      size="small"
      sx={{
        bgcolor: "#FFFBEB",
        color: "#B45309",
        fontWeight: 700,
        border: "1px solid #FDE68A",
        "& .MuiChip-icon": { color: "#B45309" },
      }}
    />
  );
};

// Summary Card
function SummaryCard({ title, value, icon, iconColor, iconBg, subtitle }) {
  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        borderRadius: 3,
        border: "1px solid #E8EDF3",
        transition: "0.25s",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: "0 10px 28px rgba(15,23,42,0.07)",
        },
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Stack
          direction="row"
          spacing={1}
          sx={{
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box>
            <Typography
              variant="body2"
              sx={{ color: "#64748B", fontWeight: 600 }}
            >
              {title}
            </Typography>

            <Typography
              variant="h5"
              sx={{
                fontWeight: 800,
                color: "#172033",
                mt: 1,
                wordBreak: "break-word",
              }}
            >
              {value}
            </Typography>

            <Typography
              variant="caption"
              sx={{
                color: "#94A3B8",
                mt: 1,
                display: "block",
              }}
            >
              {subtitle}
            </Typography>
          </Box>

          <Avatar
            variant="rounded"
            sx={{
              width: 48,
              height: 48,
              bgcolor: iconBg,
              color: iconColor,
              borderRadius: 2.5,
            }}
          >
            {icon}
          </Avatar>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function Paymentview() {
  const { t, i18n } = useTranslation();

  const [payment, setpayment] = useState([]);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  // Locale based on selected language
  const language = i18n.language?.split("-")[0];

  const locale =
    language === "hi"
      ? "hi-IN"
      : language === "gu"
        ? "gu-IN"
        : "en-IN";

  // Fetch Payments
  const getPayments = useCallback(async () => {
    setLoading(true);

    try {
      const res = await api.get(`/payment/admin/viewpayment`);

      setpayment(res.data.data || []);
    } catch (error) {
      if (error.response?.data?.code === "SESSION_REPLACED") {
        return;
      }

      setpayment([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getPayments();
  }, [getPayments]);

  // Dashboard Statistics
  const totalReceived = payment
    .filter((item) => item.Payment_Status?.toLowerCase() === "paid")
    .reduce(
      (total, item) => total + Number(item.Grand_Total ?? item.Amount ?? 0),
      0
    );

  const totalTransactions = payment.length;

  const paidCount = payment.filter(
    (item) => item.Payment_Status?.toLowerCase() === "paid"
  ).length;

  const pendingCount = payment.filter(
    (item) => item.Payment_Status?.toLowerCase() === "pending"
  ).length;

  const failedCount = payment.filter(
    (item) => item.Payment_Status?.toLowerCase() === "failed"
  ).length;

  // Search + Filter
  const filteredPayments = useMemo(() => {
    return payment.filter((item) => {
      const userName = getUserName(item).toLowerCase();
      const email = getUserEmail(item).toLowerCase();
      const orderNumber = (item.Order_Number || "").toLowerCase();
      const transactionId = (item.Transaction_ID || "").toLowerCase();

      const searchValue = search.toLowerCase();

      const matchesSearch =
        userName.includes(searchValue) ||
        email.includes(searchValue) ||
        orderNumber.includes(searchValue) ||
        transactionId.includes(searchValue);

      const matchesStatus =
        statusFilter === "All" ||
        item.Payment_Status?.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [payment, search, statusFilter]);

  // Pagination
  const paginatedPayments = filteredPayments.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  // Handlers
  const handleStatusChange = (event) => {
    setStatusFilter(event.target.value);
    setPage(0);
  };

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setPage(0);
  };

  const handleRowsPerPageChange = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const summaryCards = [
    {
      title: t("totalReceived"),
      value: formatCurrency(totalReceived, locale),
      subtitle: t("successfullyCollectedAmount"),
      icon: <AccountBalanceWalletOutlinedIcon />,
      iconColor: "#059669",
      iconBg: "#D1FAE5",
    },
    {
      title: t("totalTransactions"),
      value: totalTransactions,
      subtitle: t("allPaymentRecords"),
      icon: <PaymentsOutlinedIcon />,
      iconColor: "#2563EB",
      iconBg: "#DBEAFE",
    },
    {
      title: t("pendingPayments"),
      value: pendingCount,
      subtitle: t("awaitingPaymentCompletion"),
      icon: <PendingActionsOutlinedIcon />,
      iconColor: "#D97706",
      iconBg: "#FEF3C7",
    },
    {
      title: t("failedPayments"),
      value: failedCount,
      subtitle: t("unsuccessfulTransactions"),
      icon: <CancelOutlinedIcon />,
      iconColor: "#DC2626",
      iconBg: "#FEE2E2",
    },
  ];

  const tableHeadings = [
    t("customer"),
    t("orderNumber"),
    t("transactionId"),
    t("paymentDate"),
    t("paymentMethod"),
    t("amount"),
    t("status"),
  ];

  return (
    <AdminDrawer>
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#F6F8FC",
          p: { xs: 2, md: 3 },
        }}
      >
        <PageHeader
          backPath="/admin/home"
          breadcrumbs={[
            { label: t("dashboard"), path: "/admin/home" },
            { label: t("viewUsersPaymentHistory") },
          ]}
        />

        {/* Header */}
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
            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                color: "#172033",
                fontSize: { xs: 24, md: 30 },
              }}
            >
              {t("paymentManagement")}
            </Typography>

            <Typography variant="body2" sx={{ color: "#64748B", mt: 0.7 }}>
              {t("manageAndMonitorPaymentTransactions")}
            </Typography>
          </Box>

          <Button
            variant="outlined"
            startIcon={<ReceiptLongOutlinedIcon />}
            onClick={getPayments}
            disabled={loading}
            sx={{
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 700,
              px: 2.5,
              py: 1,
              borderColor: "#CBD5E1",
              color: "#334155",
              bgcolor: "#FFFFFF",
            }}
          >
            {t("refresh")}
          </Button>
        </Stack>

        {/* Summary Cards */}
        <Grid container spacing={2.5} sx={{ mb: 3 }}>
          {summaryCards.map((item) => (
            <Grid
              key={item.title}
              size={{ xs: 12, sm: 6, lg: 3 }}
            >
              <SummaryCard {...item} />
            </Grid>
          ))}
        </Grid>

        {/* Collection Overview */}
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            mb: 3,
            borderRadius: 3,
            border: "1px solid #E8EDF3",
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1}
            sx={{
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
            }}
          >
            <Box>
              <Typography variant="subtitle1" fontWeight={800} color="#172033">
                {t("paymentOverview")}
              </Typography>

              <Typography variant="body2" color="#64748B">
                {t("successfulPaymentCollectionSummary")}
              </Typography>
            </Box>

            <Chip
              icon={<TrendingUpIcon />}
              label={t("successfulPaymentsCount", { count: paidCount })}
              sx={{
                bgcolor: "#ECFDF3",
                color: "#15803D",
                fontWeight: 700,
                "& .MuiChip-icon": { color: "#15803D" },
              }}
            />
          </Stack>
        </Paper>

        {/* Payment Table */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: 3,
            border: "1px solid #E8EDF3",
            overflow: "hidden",
          }}
        >
          {/* Table Header */}
          <Box sx={{ p: { xs: 2, md: 2.5 } }}>
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={2}
              sx={{
                justifyContent: "space-between",
                alignItems: { xs: "stretch", md: "center" },
              }}
            >
              <Box>
                <Typography variant="h6" fontWeight={800} color="#172033">
                  {t("paymentHistory")}
                </Typography>

                <Typography variant="body2" color="#64748B">
                  {t("viewAllCustomerPaymentTransactions")}
                </Typography>
              </Box>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                <TextField
                  size="small"
                  placeholder={t("searchPaymentRecords")}
                  value={search}
                  onChange={handleSearchChange}
                  sx={{
                    minWidth: { xs: "100%", sm: 260 },
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      bgcolor: "#FFFFFF",
                    },
                  }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon sx={{ color: "#94A3B8" }} />
                        </InputAdornment>
                      ),
                    },
                  }}
                />

                <TextField
                  select
                  size="small"
                  value={statusFilter}
                  onChange={handleStatusChange}
                  sx={{
                    minWidth: 140,
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      bgcolor: "#FFFFFF",
                    },
                  }}
                >
                  <MenuItem value="All">{t("allStatus")}</MenuItem>
                  <MenuItem value="Paid">{t("paid")}</MenuItem>
                  <MenuItem value="Pending">{t("pending")}</MenuItem>
                  <MenuItem value="Failed">{t("failed")}</MenuItem>
                </TextField>
              </Stack>
            </Stack>
          </Box>

          <Divider />

          {/* Table */}
          <TableContainer sx={{ width: "100%", overflowX: "auto" }}>
            <Table sx={{ minWidth: 1050 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: "#F8FAFC" }}>
                  {tableHeadings.map((heading) => (
                    <TableCell
                      key={heading}
                      sx={{
                        fontWeight: 800,
                        color: "#64748B",
                        fontSize: 11,
                        letterSpacing: 0.5,
                        py: 2,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {heading}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                      <CircularProgress size={32} />

                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 1.5 }}
                      >
                        {t("loadingPayments")}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : paginatedPayments.length > 0 ? (
                  paginatedPayments.map((item) => (
                    <TableRow
                      key={item._id}
                      hover
                      sx={{
                        "&:hover": { bgcolor: "#F8FAFC" },
                        "& td": {
                          borderBottom: "1px solid #F1F5F9",
                          py: 2,
                        },
                      }}
                    >
                      {/* Customer */}
                      <TableCell>
                        <Stack
                          direction="row"
                          spacing={1.5}
                          sx={{ alignItems: "center" }}
                        >
                          <Avatar
                            sx={{
                              width: 38,
                              height: 38,
                              bgcolor: "#E0E7FF",
                              color: "#4338CA",
                              fontWeight: 800,
                              fontSize: 15,
                            }}
                          >
                            {getUserName(item, t("user"))
                              .charAt(0)
                              .toUpperCase()}
                          </Avatar>

                          <Box>
                            <Typography
                              variant="body2"
                              fontWeight={700}
                              color="#172033"
                            >
                              {getUserName(item, t("user"))}
                            </Typography>

                            <Typography variant="caption" color="#94A3B8">
                              {getUserEmail(item) || t("customer")}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      {/* Order Number */}
                      <TableCell>
                        <Typography
                          variant="body2"
                          fontWeight={700}
                          color="#334155"
                        >
                          {item.Order_Number || t("notAvailable")}
                        </Typography>
                      </TableCell>

                      {/* Transaction */}
                      <TableCell>
                        <Typography
                          variant="body2"
                          color="#64748B"
                          sx={{
                            fontFamily: "monospace",
                            fontSize: 12,
                          }}
                        >
                          {item.Transaction_ID || t("notGenerated")}
                        </Typography>
                      </TableCell>

                      {/* Date */}
                      <TableCell>
                        <Typography variant="body2" color="#475569">
                          {formatDate(
                            item.Payment_Date || item.createdAt,
                            locale,
                            t("notAvailable")
                          )}
                        </Typography>
                      </TableCell>

                      {/* Method */}
                      <TableCell>
                        <Chip
                          label={item.Payment_Method || t("notAvailable")}
                          size="small"
                          variant="outlined"
                          sx={{
                            borderColor: "#E2E8F0",
                            color: "#475569",
                            fontWeight: 600,
                            borderRadius: 1.5,
                          }}
                        />
                      </TableCell>

                      {/* Amount */}
                      <TableCell>
                        <Typography
                          variant="body2"
                          fontWeight={800}
                          color="#172033"
                          sx={{ whiteSpace: "nowrap" }}
                        >
                          {formatCurrency(
                            item.Grand_Total ?? item.Amount,
                            locale
                          )}
                        </Typography>
                      </TableCell>

                      {/* Status */}
                      <TableCell>
                        {getStatusChip(item.Payment_Status, t)}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                      <Avatar
                        sx={{
                          width: 58,
                          height: 58,
                          mx: "auto",
                          mb: 1.5,
                          bgcolor: "#F1F5F9",
                          color: "#64748B",
                        }}
                      >
                        <ReceiptLongOutlinedIcon fontSize="large" />
                      </Avatar>

                      <Typography
                        variant="subtitle1"
                        fontWeight={700}
                        color="#334155"
                      >
                        {t("noPaymentsFound")}
                      </Typography>

                      <Typography variant="body2" color="#94A3B8">
                        {t("noPaymentRecordsMatchSearch")}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination */}
          <Divider />

          <TablePagination
            component="div"
            count={filteredPayments.length}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleRowsPerPageChange}
            rowsPerPageOptions={[5, 10, 25]}
            labelRowsPerPage={t("rowsPerPage")}
            labelDisplayedRows={({ from, to, count }) =>
              t("paginationDisplayedRows", {
                from,
                to,
                count: count !== -1 ? count : t("moreThan", { count: to }),
              })
            }
            sx={{
              "& .MuiTablePagination-toolbar": {
                px: 2,
              },
              color: "#64748B",
            }}
          />
        </Paper>
      </Box>
    </AdminDrawer>
  );
}
