
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import api from "../axiosInstance";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

import AdminDrawer from "./AdminDrawer";
import PageHeader from "../ReuseComponent/PageHeader";

import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import InputAdornment from "@mui/material/InputAdornment";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TablePagination from "@mui/material/TablePagination";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";

import SearchIcon from "@mui/icons-material/Search";
import WalletIcon from "@mui/icons-material/AccountBalanceWallet";
import ReceiptIcon from "@mui/icons-material/ReceiptLong";
import CalendarIcon from "@mui/icons-material/CalendarMonth";
import VisibilityIcon from "@mui/icons-material/Visibility";
import FilterIcon from "@mui/icons-material/FilterAlt";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import CloseIcon from "@mui/icons-material/Close";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import BarChartIcon from "@mui/icons-material/BarChart";
import RefreshIcon from "@mui/icons-material/Refresh";

export default function Viewexpenses() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const primary = "#6366f1";
  const dark = "#111827";
  const muted = "#64748b";

  const currentDate = new Date();

  const locale =
    i18n.language?.startsWith("hi")
      ? "hi-IN"
      : i18n.language?.startsWith("gu")
        ? "gu-IN"
        : "en-IN";

  const initialSummary = {
    todayExpense: 0,
    monthlyExpense: 0,
    yearlyExpense: 0,
    overallExpense: 0,
  };

  const monthNames = [
    t("viewExpensesJanuary"),
    t("viewExpensesFebruary"),
    t("viewExpensesMarch"),
    t("viewExpensesApril"),
    t("viewExpensesMay"),
    t("viewExpensesJune"),
    t("viewExpensesJuly"),
    t("viewExpensesAugust"),
    t("viewExpensesSeptember"),
    t("viewExpensesOctober"),
    t("viewExpensesNovember"),
    t("viewExpensesDecember"),
  ];

  const expenseCategories = [
    { value: "Office Rent", label: t("officeRent") },
    { value: "Employee Salary", label: t("employeeSalary") },
    { value: "Electricity Bill", label: t("electricityBill") },
    { value: "Internet Bill", label: t("internetBill") },
    { value: "Transportation", label: t("transportation") },
    { value: "Packaging", label: t("packaging") },
    { value: "Marketing", label: t("marketing") },
    { value: "Maintenance", label: t("maintenance") },
    { value: "Miscellaneous", label: t("miscellaneous") },
    { value: "Other", label: t("other") },
  ];

  const getCategoryLabel = (value) =>
    expenseCategories.find((item) => item.value === value)?.label || value || "-";

  const yearOptions = Array.from(
    { length: 5 },
    (_, index) => currentDate.getFullYear() - index,
  );

  const [deta, setdeta] = useState([]);
  const [loading, setloading] = useState(true);

  const [summary, setsummary] = useState(initialSummary);
  const [summaryLoading, setsummaryLoading] = useState(true);
  const [paidsorted, setpaidsorted] = useState("All");

  const [selectedMonth, setselectedMonth] = useState(
    currentDate.getMonth() + 1,
  );
  const [selectedYear, setselectedYear] = useState(currentDate.getFullYear());

  const [monthlyReport, setmonthlyReport] = useState({});
  const [reportLoading, setreportLoading] = useState(false);

  const [page, setpage] = useState(0);
  const [rowperpage, setrowperpage] = useState(5);

  const [serchdeta, setserchdeta] = useState("");
  const [sortby, setsortby] = useState("newest");
  const [category, setcategory] = useState("All");

  const [selectedExpense, setselectedExpense] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const formatCurrency = (amount) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);

  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return "-";

    return parsedDate.toLocaleDateString(locale, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getResponseData = (response) =>
    response?.data?.data ?? response?.data ?? {};

  const fetchExpenses = useCallback(async () => {
    try {
      setloading(true);
      const res = await api.get("/expense/admin/all");
      const result = getResponseData(res);
      setdeta(Array.isArray(result) ? result : []);
    } catch (error) {
      if (error.response?.data?.code === "SESSION_REPLACED") return;
    } finally {
      setloading(false);
    }
  }, []);

  const fetchSummary = useCallback(async () => {
    try {
      setsummaryLoading(true);
      const res = await api.get("/expense/admin/summary");
      const result = getResponseData(res);

      setsummary({
        todayExpense: Number(result.todayExpense || 0),
        monthlyExpense: Number(result.monthlyExpense || 0),
        yearlyExpense: Number(result.yearlyExpense || 0),
        overallExpense: Number(result.overallExpense || 0),
      });
    } catch (error) {
      // Summary fetch error
    } finally {
      setsummaryLoading(false);
    }
  }, []);

  const fetchMonthlyReport = useCallback(async () => {
    try {
      setreportLoading(true);

      const res = await api.get("/expense/admin/monthly-report", {
        params: {
          month: selectedMonth,
          year: selectedYear,
        },
      });

      const result = getResponseData(res);
      setmonthlyReport(result || {});
    } catch (error) {
      setmonthlyReport({});
    } finally {
      setreportLoading(false);
    }
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    fetchExpenses();
    fetchSummary();
  }, [fetchExpenses, fetchSummary]);

  useEffect(() => {
    fetchMonthlyReport();
  }, [fetchMonthlyReport]);

  const filterorder = useMemo(() => {
    return deta.filter((item) => {
      const searchText = serchdeta.toLowerCase().trim();

      const searchMatch =
        !searchText ||
        item.Expense_Title?.toLowerCase().includes(searchText) ||
        item.Expense_Category?.toLowerCase().includes(searchText) ||
        String(item.Amount).includes(searchText) ||
        item.Expense_Date?.toString().toLowerCase().includes(searchText) ||
        item.Reference_ID?.toLowerCase().includes(searchText) ||
        item.Payment_Method?.toLowerCase().includes(searchText);

      const categoryMatch =
        category === "All" || item.Expense_Category === category;

      const paidfilter =
        paidsorted === "All" || item.Payment_Method === paidsorted;

      const itemDate = new Date(item.Expense_Date);
      const start = startDate ? new Date(`${startDate}T00:00:00`) : null;
      const end = endDate ? new Date(`${endDate}T23:59:59.999`) : null;

      const dateMatch =
        (!start || itemDate >= start) && (!end || itemDate <= end);

      return searchMatch && categoryMatch && paidfilter && dateMatch;
    });
  }, [deta, serchdeta, category, paidsorted, startDate, endDate]);

  const sorteddata = useMemo(() => {
    const result = [...filterorder];

    if (sortby === "newest") {
      result.sort(
        (a, b) => new Date(b.Expense_Date) - new Date(a.Expense_Date),
      );
    } else if (sortby === "oldest") {
      result.sort(
        (a, b) => new Date(a.Expense_Date) - new Date(b.Expense_Date),
      );
    } else if (sortby === "high") {
      result.sort((a, b) => Number(b.Amount) - Number(a.Amount));
    } else if (sortby === "low") {
      result.sort((a, b) => Number(a.Amount) - Number(b.Amount));
    }

    return result;
  }, [filterorder, sortby]);

  const paginatedata = useMemo(() => {
    const start = page * rowperpage;
    return sorteddata.slice(start, start + rowperpage);
  }, [sorteddata, page, rowperpage]);

  useEffect(() => {
    const totalPages = Math.ceil(sorteddata.length / rowperpage);

    if (totalPages === 0 && page !== 0) {
      setpage(0);
    } else if (totalPages > 0 && page >= totalPages) {
      setpage(totalPages - 1);
    }
  }, [sorteddata.length, rowperpage, page]);

  const reportEntries = Object.entries(monthlyReport || {})
    .filter(([, amount]) => Number(amount) > 0)
    .sort((a, b) => Number(b[1]) - Number(a[1]));

  const reportTotal = reportEntries.reduce(
    (total, [, amount]) => total + Number(amount || 0),
    0,
  );

  const maxReportAmount = Math.max(
    ...reportEntries.map(([, amount]) => Number(amount)),
    1,
  );

  const summaryCards = [
    {
      title: t("viewExpensesTodayExpense"),
      amount: summary.todayExpense,
      subtitle: t("viewExpensesTodayTotalSpending"),
      icon: <CalendarIcon />,
      color: "#6366f1",
      bg: "#eef2ff",
      highlight: true,
    },
    {
      title: t("viewExpensesMonthlyExpense"),
      amount: summary.monthlyExpense,
      subtitle: t("viewExpensesCurrentMonth"),
      icon: <TrendingUpIcon />,
      color: "#0891b2",
      bg: "#ecfeff",
    },
    {
      title: t("viewExpensesYearlyExpense"),
      amount: summary.yearlyExpense,
      subtitle: t("viewExpensesCurrentYear"),
      icon: <ReceiptIcon />,
      color: "#059669",
      bg: "#ecfdf5",
    },
    {
      title: t("viewExpensesOverallExpense"),
      amount: summary.overallExpense,
      subtitle: t("viewExpensesAllTimeSpending"),
      icon: <WalletIcon />,
      color: "#d97706",
      bg: "#fffbeb",
    },
  ];

  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: t("viewExpensesDeleteTitle"),
      text: t("viewExpensesDeleteWarning"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#64748b",
      confirmButtonText: t("viewExpensesYesDelete"),
      cancelButtonText: t("cancel"),
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await api.delete(`/expense/admin/delete/${id}`);

      setdeta((prev) => prev.filter((item) => item._id !== id));

      if (selectedExpense?._id === id) {
        setselectedExpense(null);
      }

      await Promise.all([fetchSummary(), fetchMonthlyReport()]);

      Swal.fire({
        icon: "success",
        title: t("viewExpensesDeleted"),
        text: res.data.message || t("viewExpensesDeletedSuccessfully"),
        confirmButtonColor: primary,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: t("viewExpensesDeleteFailed"),
        text:
          error.response?.data?.message ||
          t("viewExpensesUnableToDelete"),
        confirmButtonColor: primary,
      });
    }
  };

  const handleView = (item) => setselectedExpense(item);

  const handleAddExpense = () => {
    navigate("/admin/add-expense");
  };

  const handleEdit = (id) => {
    navigate(`/admin/edit-expense/${id}`);
  };

  const handleRefresh = async () => {
    await Promise.all([
      fetchExpenses(),
      fetchSummary(),
      fetchMonthlyReport(),
    ]);
  };

  const tableHeadings = [
    t("viewExpensesNumber"),
    t("viewExpensesExpenseDetails"),
    t("viewExpensesCategory"),
    t("amount"),
    t("date"),
    t("paymentMethod"),
    t("viewExpensesReferenceId"),
    t("action"),
  ];

  return (
    <AdminDrawer>
      <Box
        sx={{
          minHeight: "100vh",
          background: "#f8fafc",
          p: { xs: 2, md: 3 },
        }}
      >
        <PageHeader
          backPath="/admin/home"
          breadcrumbs={[
            { label: t("dashboard"), path: "/admin/home" },
            { label: t("viewExpensesBusinessExpenses") },
          ]}
        />

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{
            mb: 2.5,
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
          }}
        >
          <Box>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <WalletIcon sx={{ color: primary, fontSize: 27 }} />
              <Typography
                sx={{
                  fontSize: { xs: 21, md: 24 },
                  fontWeight: 800,
                  color: dark,
                }}
              >
                {t("viewExpensesBusinessExpenses")}
              </Typography>
            </Stack>

            <Typography sx={{ color: muted, fontSize: 13, mt: 0.5 }}>
              {t("viewExpensesManageSpendingDescription")}
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <Tooltip title={t("viewExpensesRefreshData")}>
              <IconButton
                onClick={handleRefresh}
                sx={{
                  border: "1px solid #e2e8f0",
                  borderRadius: 2,
                  color: muted,
                }}
              >
                <RefreshIcon />
              </IconButton>
            </Tooltip>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleAddExpense}
              sx={{
                bgcolor: primary,
                borderRadius: 2,
                px: 2.2,
                py: 1,
                textTransform: "none",
                fontWeight: 700,
                boxShadow: "none",
                "&:hover": { bgcolor: "#4f46e5", boxShadow: "none" },
              }}
            >
              {t("viewExpensesAddExpense")}
            </Button>
          </Stack>
        </Stack>

        {/* Summary Cards */}
        <Grid container spacing={2} sx={{ mb: 2.5 }}>
          {summaryCards.map((card) => (
            <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={card.title}>
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  height: "100%",
                  borderRadius: 2.5,
                  border: card.highlight
                    ? "1px solid #c7d2fe"
                    : "1px solid #e5e7eb",
                  background: card.highlight ? "#fafaff" : "#fff",
                  transition: "0.2s",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: "0 6px 18px rgba(15,23,42,0.06)",
                  },
                }}
              >
                <Stack
                  direction="row"
                  sx={{
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                  spacing={1}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      sx={{
                        color: muted,
                        fontSize: 12,
                        fontWeight: 700,
                        mb: 0.8,
                      }}
                    >
                      {card.title}
                    </Typography>

                    <Typography
                      sx={{
                        color: dark,
                        fontSize: { xs: 19, md: 21 },
                        fontWeight: 800,
                        lineHeight: 1.3,
                        overflowWrap: "anywhere",
                      }}
                    >
                      {summaryLoading ? (
                        <CircularProgress size={18} sx={{ color: primary }} />
                      ) : (
                        formatCurrency(card.amount)
                      )}
                    </Typography>

                    <Typography
                      sx={{ color: "#94a3b8", fontSize: 11, mt: 0.7 }}
                    >
                      {card.subtitle}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      width: 42,
                      height: 42,
                      minWidth: 42,
                      borderRadius: 2,
                      bgcolor: card.bg,
                      color: card.color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {React.cloneElement(card.icon, {
                      sx: { fontSize: 22 },
                    })}
                  </Box>
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>

        {/* Monthly Report */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, md: 2.5 },
            mb: 2.5,
            borderRadius: 2.5,
            border: "1px solid #e5e7eb",
            mt: 5,
          }}
        >
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={1.5}
            sx={{
              mb: 2,
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", md: "center" },
            }}
          >
            <Stack direction="row" spacing={1.2} sx={{ alignItems: "center" }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 2,
                  bgcolor: "#eef2ff",
                  color: primary,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <BarChartIcon />
              </Box>

              <Box>
                <Typography sx={{ fontSize: 17, fontWeight: 800, color: dark }}>
                  {t("viewExpensesMonthlyReport")}
                </Typography>
                <Typography sx={{ fontSize: 11, color: muted }}>
                  {t("viewExpensesCategoryWiseOverview")}
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1}>
              <TextField
                select
                size="small"
                label={t("viewExpensesMonth")}
                value={String(selectedMonth)}
                onChange={(e) => setselectedMonth(Number(e.target.value))}
                sx={{
                  minWidth: 130,
                  "& .MuiOutlinedInput-root": { borderRadius: 2 },
                }}
              >
                {monthNames.map((month, index) => (
                  <MenuItem key={month} value={String(index + 1)}>
                    {month}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                size="small"
                label={t("viewExpensesYear")}
                value={String(selectedYear)}
                onChange={(e) => setselectedYear(Number(e.target.value))}
                sx={{
                  minWidth: 100,
                  "& .MuiOutlinedInput-root": { borderRadius: 2 },
                }}
              >
                {yearOptions.map((year) => (
                  <MenuItem key={year} value={String(year)}>
                    {year}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
          </Stack>

          <Divider sx={{ mb: 2 }} />

          <Grid container spacing={1.5} sx={{ mb: 2.5 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Box
                sx={{
                  p: 1.8,
                  borderRadius: 2,
                  bgcolor: "#f8fafc",
                  border: "1px solid #e2e8f0",
                }}
              >
                <Typography sx={{ fontSize: 11, color: muted }}>
                  {t("viewExpensesTotalExpense")}
                </Typography>

                <Typography
                  sx={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: dark,
                    mt: 0.3,
                  }}
                >
                  {reportLoading ? (
                    <CircularProgress size={18} sx={{ color: primary }} />
                  ) : (
                    formatCurrency(reportTotal)
                  )}
                </Typography>

                <Typography sx={{ fontSize: 11, color: muted, mt: 0.3 }}>
                  {monthNames[selectedMonth - 1]} {selectedYear}
                </Typography>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Box
                sx={{
                  p: 1.8,
                  borderRadius: 2,
                  bgcolor: "#f8fafc",
                  border: "1px solid #e2e8f0",
                }}
              >
                <Typography sx={{ fontSize: 11, color: muted }}>
                  {t("viewExpensesTotalCategories")}
                </Typography>

                <Typography
                  sx={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: primary,
                    mt: 0.3,
                  }}
                >
                  {reportLoading ? (
                    <CircularProgress size={18} sx={{ color: primary }} />
                  ) : (
                    reportEntries.length
                  )}
                </Typography>

                <Typography sx={{ fontSize: 11, color: muted, mt: 0.3 }}>
                  {t("viewExpensesCategoriesWithExpenses")}
                </Typography>
              </Box>
            </Grid>
          </Grid>

          <Stack
            direction="row"
            sx={{
              mb: 1.5,
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Typography sx={{ fontSize: 14, fontWeight: 800, color: dark }}>
              {t("viewExpensesCategoryBreakdown")}
            </Typography>

            <Chip
              size="small"
              label={`${reportEntries.length} ${t("viewExpensesCategories")}`}
              sx={{
                bgcolor: "#eef2ff",
                color: primary,
                fontSize: 11,
                fontWeight: 700,
              }}
            />
          </Stack>

          {reportLoading ? (
            <Box sx={{ py: 4, textAlign: "center" }}>
              <CircularProgress size={25} sx={{ color: primary }} />
              <Typography sx={{ color: muted, fontSize: 12, mt: 1 }}>
                {t("viewExpensesLoadingReport")}
              </Typography>
            </Box>
          ) : reportEntries.length === 0 ? (
            <Box
              sx={{
                py: 3,
                textAlign: "center",
                bgcolor: "#f8fafc",
                borderRadius: 2,
                border: "1px dashed #cbd5e1",
              }}
            >
              <BarChartIcon sx={{ color: "#cbd5e1", fontSize: 32 }} />
              <Typography sx={{ fontSize: 13, fontWeight: 700, color: dark }}>
                {t("viewExpensesNoExpenseFound")}
              </Typography>
              <Typography sx={{ fontSize: 11, color: muted, mt: 0.4 }}>
                {t("viewExpensesNoExpensesForMonth", {
                  month: monthNames[selectedMonth - 1],
                  year: selectedYear,
                })}
              </Typography>
            </Box>
          ) : (
            <Grid container spacing={2}>
              {reportEntries.map(([categoryName, amount]) => {
                const percentage = (Number(amount) / maxReportAmount) * 100;

                return (
                  <Grid size={{ xs: 12, md: 6 }} key={categoryName}>
                    <Box
                      sx={{
                        p: 1.3,
                        border: "1px solid #f1f5f9",
                        borderRadius: 2,
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{
                          mb: 1,
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: 12,
                            fontWeight: 700,
                            color: dark,
                          }}
                        >
                          {getCategoryLabel(categoryName)}
                        </Typography>

                        <Typography
                          sx={{
                            fontSize: 12,
                            fontWeight: 800,
                            color: primary,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {formatCurrency(amount)}
                        </Typography>
                      </Stack>

                      <Box
                        sx={{
                          height: 7,
                          bgcolor: "#eef2f7",
                          borderRadius: 5,
                          overflow: "hidden",
                        }}
                      >
                        <Box
                          sx={{
                            width: `${percentage}%`,
                            height: "100%",
                            bgcolor: primary,
                            borderRadius: 5,
                            transition: "width 0.3s ease",
                          }}
                        />
                      </Box>
                    </Box>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </Paper>

        {/* Expense Records */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: 2.5,
            border: "1px solid #e5e7eb",
            overflow: "hidden",
          }}
        >
          <Box sx={{ p: { xs: 2, md: 2.5 } }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              sx={{
                justifyContent: "space-between",
                alignItems: { xs: "flex-start", sm: "center" },
              }}
              spacing={1}
            >
              <Box>
                <Typography sx={{ fontSize: 17, fontWeight: 800, color: dark }}>
                  {t("viewExpensesExpenseRecords")}
                </Typography>
                <Typography sx={{ fontSize: 11, color: muted, mt: 0.4 }}>
                  {t("viewExpensesViewManageRecords")}
                </Typography>
              </Box>

              <Chip
                icon={<FilterIcon />}
                label={`${sorteddata.length} ${t("viewExpensesResults")}`}
                variant="outlined"
                sx={{ color: muted, fontWeight: 600 }}
              />
            </Stack>

            <Grid container spacing={1.5} sx={{ mt: 1 }}>
              <Grid size={{ xs: 12, md: 12 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder={t("viewExpensesSearchPlaceholder")}
                  value={serchdeta}
                  onChange={(e) => {
                    setserchdeta(e.target.value);
                    setpage(0);
                  }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon sx={{ color: muted }} />
                        </InputAdornment>
                      ),
                    },
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      bgcolor: "#f8fafc",
                    },
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 2 }}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label={t("viewExpensesCategory")}
                  value={category}
                  onChange={(e) => {
                    setcategory(e.target.value);
                    setpage(0);
                  }}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                >
                  <MenuItem value="All">{t("viewExpensesAllCategories")}</MenuItem>
                  {expenseCategories.map((item) => (
                    <MenuItem key={item.value} value={item.value}>
                      {item.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 2 }}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label={t("viewExpensesSortBy")}
                  value={sortby}
                  onChange={(e) => {
                    setsortby(e.target.value);
                    setpage(0);
                  }}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                >
                  <MenuItem value="newest">{t("viewExpensesLatestDate")}</MenuItem>
                  <MenuItem value="oldest">{t("viewExpensesOldestDate")}</MenuItem>
                  <MenuItem value="high">{t("viewExpensesAmountHighToLow")}</MenuItem>
                  <MenuItem value="low">{t("viewExpensesAmountLowToHigh")}</MenuItem>
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 2 }}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label={t("paymentMethod")}
                  value={paidsorted}
                  onChange={(e) => {
                    setpaidsorted(e.target.value);
                    setpage(0);
                  }}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                >
                  <MenuItem value="All">{t("viewExpensesAllPaymentMethods")}</MenuItem>
                  <MenuItem value="Cash">{t("cash")}</MenuItem>
                  <MenuItem value="UPI">{t("upi")}</MenuItem>
                  <MenuItem value="Bank Transfer">{t("bankTransfer")}</MenuItem>
                  <MenuItem value="Card">{t("card")}</MenuItem>
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label={t("viewExpensesFromDate")}
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setpage(0);
                  }}
                  slotProps={{
                    inputLabel: { shrink: true },
                    htmlInput: {
                      max: new Date().toISOString().split("T")[0],
                    },
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label={t("viewExpensesToDate")}
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setpage(0);
                  }}
                  slotProps={{
                    inputLabel: { shrink: true },
                    htmlInput: {
                      max: new Date().toISOString().split("T")[0],
                      min: startDate || undefined,
                    },
                  }}
                />
              </Grid>
            </Grid>
          </Box>

          <Divider />

          <TableContainer sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: 1000 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: "#f8fafc" }}>
                  {tableHeadings.map((heading) => (
                    <TableCell
                      key={heading}
                      sx={{
                        fontWeight: 800,
                        color: "#475569",
                        fontSize: 11,
                        whiteSpace: "nowrap",
                        py: 1.7,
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
                    <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                      <CircularProgress size={27} sx={{ color: primary }} />
                      <Typography sx={{ mt: 1, color: muted, fontSize: 12 }}>
                        {t("viewExpensesLoadingExpenses")}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : paginatedata.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                      <ReceiptIcon sx={{ fontSize: 36, color: "#cbd5e1" }} />
                      <Typography
                        sx={{ fontWeight: 700, color: dark, mt: 0.5 }}
                      >
                        {t("viewExpensesNoExpensesFound")}
                      </Typography>
                      <Typography sx={{ color: muted, fontSize: 12, mt: 0.4 }}>
                        {t("viewExpensesChangeSearchOrFilter")}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedata.map((item, index) => (
                    <TableRow
                      key={item._id}
                      hover
                      sx={{ "&:hover": { bgcolor: "#fafaff" } }}
                    >
                      <TableCell sx={{ color: muted, fontSize: 12 }}>
                        {page * rowperpage + index + 1}
                      </TableCell>

                      <TableCell>
                        <Typography
                          sx={{ fontWeight: 700, fontSize: 12, color: dark }}
                        >
                          {item.Expense_Title}
                        </Typography>
                        <Typography
                          sx={{
                            color: muted,
                            fontSize: 10,
                            mt: 0.3,
                            maxWidth: 180,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {item.Description || t("viewExpensesNoDescription")}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={getCategoryLabel(item.Expense_Category)}
                          size="small"
                          sx={{
                            bgcolor: "#eef2ff",
                            color: "#4f46e5",
                            fontWeight: 600,
                            fontSize: 10,
                            borderRadius: 1.5,
                          }}
                        />
                      </TableCell>

                      <TableCell>
                        <Typography
                          sx={{
                            fontWeight: 800,
                            color: dark,
                            fontSize: 12,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {formatCurrency(item.Amount)}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Stack
                          direction="row"
                          sx={{ alignItems: "center" }}
                          spacing={0.6}
                        >
                          <CalendarIcon sx={{ fontSize: 14, color: muted }} />
                          <Typography
                            sx={{
                              fontSize: 11,
                              color: muted,
                              whiteSpace: "nowrap",
                            }}
                          >
                            {formatDate(item.Expense_Date)}
                          </Typography>
                        </Stack>
                      </TableCell>

                      <TableCell sx={{ fontSize: 11, color: dark }}>
                        {item.Payment_Method === "Cash"
                          ? t("cash")
                          : item.Payment_Method === "UPI"
                            ? t("upi")
                            : item.Payment_Method === "Bank Transfer"
                              ? t("bankTransfer")
                              : item.Payment_Method === "Card"
                                ? t("card")
                                : item.Payment_Method || "-"}
                      </TableCell>

                      <TableCell>
                        <Typography
                          sx={{
                            fontSize: 11,
                            color: muted,
                            maxWidth: 110,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {item.Reference_ID || "-"}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Stack direction="row" spacing={0.6}>
                          <Tooltip title={t("viewExpensesViewExpense")}>
                            <IconButton
                              size="small"
                              onClick={() => handleView(item)}
                              sx={{
                                color: primary,
                                bgcolor: "#eef2ff",
                                "&:hover": { bgcolor: "#e0e7ff" },
                              }}
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title={t("viewExpensesEditExpense")}>
                            <IconButton
                              size="small"
                              onClick={() => handleEdit(item._id)}
                              sx={{
                                color: "#0891b2",
                                bgcolor: "#ecfeff",
                                "&:hover": { bgcolor: "#cffafe" },
                              }}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title={t("viewExpensesDeleteExpense")}>
                            <IconButton
                              size="small"
                              onClick={() => handleDelete(item._id)}
                              sx={{
                                color: "#ef4444",
                                bgcolor: "#fef2f2",
                                "&:hover": { bgcolor: "#fee2e2" },
                              }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Divider />

          <TablePagination
            component="div"
            count={sorteddata.length}
            page={page}
            onPageChange={(event, newPage) => setpage(newPage)}
            rowsPerPage={rowperpage}
            onRowsPerPageChange={(event) => {
              setrowperpage(Number(event.target.value));
              setpage(0);
            }}
            rowsPerPageOptions={[5, 10, 25, 50]}
            labelRowsPerPage={t("rowsPerPage")}
            labelDisplayedRows={({ from, to, count }) =>
              t("paginationDisplayedRows", { from, to, count })
            }
            sx={{
              "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows":
                {
                  fontSize: 11,
                  color: muted,
                },
            }}
          />
        </Paper>

        {/* View Expense Dialog */}
        <Dialog
          open={Boolean(selectedExpense)}
          onClose={() => setselectedExpense(null)}
          fullWidth
          maxWidth="sm"
        >
          {selectedExpense && (
            <>
              <DialogTitle
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  fontWeight: 800,
                  color: dark,
                }}
              >
                {t("viewExpensesExpenseDetails")}
                <IconButton
                  onClick={() => setselectedExpense(null)}
                  size="small"
                >
                  <CloseIcon />
                </IconButton>
              </DialogTitle>

              <Divider />

              <DialogContent sx={{ pt: 2.5 }}>
                <Box
                  sx={{
                    bgcolor: "#eef2ff",
                    borderRadius: 2,
                    p: 2,
                    mb: 2.5,
                  }}
                >
                  <Typography sx={{ color: muted, fontSize: 11 }}>
                    {t("viewExpensesExpenseAmount")}
                  </Typography>

                  <Typography
                    sx={{
                      fontSize: 25,
                      fontWeight: 800,
                      color: primary,
                      mt: 0.4,
                    }}
                  >
                    {formatCurrency(selectedExpense.Amount)}
                  </Typography>
                </Box>

                <Grid container spacing={2}>
                  {[
                    [
                      t("viewExpensesExpenseTitle"),
                      selectedExpense.Expense_Title,
                    ],
                    [
                      t("viewExpensesCategory"),
                      getCategoryLabel(selectedExpense.Expense_Category),
                    ],
                    [
                      t("viewExpensesExpenseDate"),
                      formatDate(selectedExpense.Expense_Date),
                    ],
                    [
                      t("paymentMethod"),
                      selectedExpense.Payment_Method === "Cash"
                        ? t("cash")
                        : selectedExpense.Payment_Method === "UPI"
                          ? t("upi")
                          : selectedExpense.Payment_Method === "Bank Transfer"
                            ? t("bankTransfer")
                            : selectedExpense.Payment_Method === "Card"
                              ? t("card")
                              : selectedExpense.Payment_Method,
                    ],
                    [
                      t("viewExpensesReferenceId"),
                      selectedExpense.Reference_ID || "-",
                    ],
                    [
                      t("description"),
                      selectedExpense.Description || "-",
                    ],
                  ].map(([label, value]) => (
                    <Grid size={{ xs: 12, sm: 6 }} key={label}>
                      <Typography
                        sx={{
                          color: muted,
                          fontSize: 10,
                          fontWeight: 700,
                          mb: 0.5,
                        }}
                      >
                        {label}
                      </Typography>

                      <Typography
                        sx={{
                          color: dark,
                          fontSize: 13,
                          fontWeight: 600,
                          overflowWrap: "anywhere",
                        }}
                      >
                        {value || "-"}
                      </Typography>
                    </Grid>
                  ))}
                </Grid>
              </DialogContent>

              <DialogActions sx={{ px: 3, pb: 2.5 }}>
                <Button
                  onClick={() => setselectedExpense(null)}
                  variant="contained"
                  sx={{
                    bgcolor: primary,
                    textTransform: "none",
                    borderRadius: 2,
                    px: 3,
                    "&:hover": { bgcolor: "#4f46e5" },
                  }}
                >
                  {t("close")}
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>
      </Box>
    </AdminDrawer>
  );
}
