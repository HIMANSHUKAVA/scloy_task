
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import AdminDrawer from "./AdminDrawer";
import Box from "@mui/material/Box";
import PageHeader from "../ReuseComponent/PageHeader";
import Paper from "@mui/material/Paper";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import PaymentIcon from "@mui/icons-material/Payment";
import TagIcon from "@mui/icons-material/Tag";
import EditNoteIcon from "@mui/icons-material/EditNote";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import InputAdornment from "@mui/material/InputAdornment";
import DashboardIcon from "@mui/icons-material/Dashboard";
import Button from "@mui/material/Button";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import RefreshOutlinedIcon from "@mui/icons-material/RefreshOutlined";

import api from "../axiosInstance";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export default function Addexpens() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const initialState = {
    Expense_Title: "",
    Expense_Category: "",
    Amount: "",
    Expense_Date: "",
    Description: "",
    Payment_Method: "",
    Reference_ID: "",
  };

  const [expense, setexpense] = useState(initialState);
  const [validat, setvalidat] = useState({});
  const [diabled, setdiabled] = useState(false);

  const primary = "#6366f1";

  // Update state
  const handlchangeevent = (e) => {
    const { name, value } = e.target;

    setexpense((prev) => ({
      ...prev,
      [name]: value,
    }));

    setvalidat((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // Validation
  const validation = () => {
    let error = {};

    if (!expense.Expense_Title.trim()) {
      error.Expense_Title = t("expenseTitleRequired");
    }

    if (!expense.Expense_Category) {
      error.Expense_Category = t("expenseCategoryRequired");
    }

    if (!expense.Amount) {
      error.Amount = t("amountRequired");
    } else if (
      Number(expense.Amount) <= 0 ||
      isNaN(Number(expense.Amount))
    ) {
      error.Amount = t("amountGreaterThanZero");
    }

    if (!expense.Expense_Date) {
      error.Expense_Date = t("expenseDateRequired");
    } else {
      const selectedDate = new Date(expense.Expense_Date);
      const today = new Date();

      selectedDate.setHours(0, 0, 0, 0);
      today.setHours(0, 0, 0, 0);

      if (selectedDate > today) {
        error.Expense_Date = t("futureDateNotAllowed");
      }
    }

    if (!expense.Payment_Method) {
      error.Payment_Method = t("paymentMethodRequired");
    }

    setvalidat(error);

    return Object.keys(error).length === 0;
  };

  // Expense fields
  const ExpenseFields = [
    {
      name: "Expense_Title",
      label: "expenseTitle",
      type: "text",
      icon: <ReceiptLongIcon />,
    },
    {
      name: "Expense_Category",
      label: "expenseCategory",
      type: "select",
      cat: [
        "Office Rent",
        "Employee Salary",
        "Electricity Bill",
        "Internet Bill",
        "Transportation",
        "Packaging",
        "Marketing",
        "Maintenance",
        "Miscellaneous",
        "Other",
      ],
      icon: <DashboardIcon />,
    },
    {
      name: "Amount",
      label: "amount",
      type: "number",
      icon: <CurrencyRupeeIcon />,
    },
    {
      name: "Expense_Date",
      label: "expenseDate",
      type: "date",
      icon: <CalendarMonthIcon />,
    },
    {
      name: "Payment_Method",
      label: "paymentMethod",
      type: "select",
      cat: ["Cash", "UPI", "Bank Transfer", "Card"],
      icon: <PaymentIcon />,
    },
    {
      name: "Reference_ID",
      label: "referenceIdOptional",
      type: "text",
      icon: <TagIcon />,
    },
    {
      name: "Description",
      label: "description",
      type: "text",
      icon: <EditNoteIcon />,
    },
  ];

  // Category translation keys
  const categoryKeys = {
    "Office Rent": "officeRent",
    "Employee Salary": "employeeSalary",
    "Electricity Bill": "electricityBill",
    "Internet Bill": "internetBill",
    Transportation: "transportation",
    Packaging: "packaging",
    Marketing: "marketing",
    Maintenance: "maintenance",
    Miscellaneous: "miscellaneous",
    Other: "other",
  };

  // Payment method translation keys
  const paymentKeys = {
    Cash: "cash",
    UPI: "upi",
    "Bank Transfer": "bankTransfer",
    Card: "card",
  };

  const inputSx = {
    "& .MuiOutlinedInput-root": {
      borderRadius: 2.5,
      backgroundColor: "#f8fafc",
      "& fieldset": {
        borderColor: "#e2e8f0",
      },
      "&:hover fieldset": {
        borderColor: "#a5b4fc",
      },
      "&.Mui-focused fieldset": {
        borderColor: primary,
        borderWidth: 1.5,
      },
    },
    "& .MuiInputLabel-root.Mui-focused": {
      color: primary,
    },
  };

  // Submit expense
  const handlsubmit = async (e) => {
    e.preventDefault();

    if (!validation()) {
      Swal.fire({
        icon: "warning",
        title: t("validationError"),
        text: t("fillRequiredFields"),
        confirmButtonColor: primary,
      });
      return;
    }

    setdiabled(true);

    try {
      const res = await api.post("/expense/admin/add", expense);

      Swal.fire({
        icon: "success",
        title: t("expenseAdded"),
        text: res.data.message || t("expenseAddedSuccessfully"),
        confirmButtonColor: primary,
      });

      setexpense(initialState);
      setvalidat({});
      navigate("/admin/home");
    } catch (er) {
      Swal.fire({
        icon: "error",
        title: t("somethingWentWrong"),
        text:
          er.response?.data?.message ||
          t("unableToAddExpense"),
        confirmButtonColor: primary,
      });
    } finally {
      setdiabled(false);
    }
  };

  // Reset form
  const handlereset = () => {
    Swal.fire({
      title: t("areYouSure"),
      text: t("clearExpenseDetails"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: primary,
      cancelButtonColor: "#64748b",
      confirmButtonText: t("yesReset"),
      cancelButtonText: t("cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        setexpense(initialState);
        setvalidat({});

        Swal.fire({
          icon: "success",
          title: t("resetSuccessful"),
          text: t("allFieldsCleared"),
          confirmButtonColor: primary,
        });
      }
    });
  };

  return (
    <AdminDrawer>
      <Box
        sx={{
          minHeight: "100vh",
          width: "100%",
          minWidth: 0,
          boxSizing: "border-box",
          p: { xs: 2, sm: 3, md: 4 },
          bgcolor: "#f8fafc",
        }}
      >
        <PageHeader
          title={t("addExpense")}
          subtitle={t("addBusinessExpenses")}
          backPath="/admin/expense"
          breadcrumbs={[
            { label: t("dashboard"), path: "/admin/home" },
            {
              label: t("viewExpenses"),
              path: "/admin/expense",
            },
            { label: t("addExpense") },
          ]}
        />

        <Paper component="form" onSubmit={handlsubmit}>
          {/* Expense Details */}
          <Stack
            direction="row"
            spacing={2}
            sx={{ alignItems: "center", p: 2 }}
          >
            <Box
              sx={{
                border: "1px solid grey",
                borderRadius: 2,
                bgcolor: "#4f46e5",
                p: 1,
              }}
            >
              <AccountBalanceWalletIcon
                sx={{ fontSize: "60px", color: "white" }}
              />
            </Box>

            <Box>
              <Typography variant="h4">
                {t("expenseDetail")}
              </Typography>

              <Typography variant="body2">
                {t("fillExpenseDetails")}
              </Typography>
            </Box>
          </Stack>

          {/* Form Fields */}
          <Grid container spacing={2} sx={{ mt: 1, m: 3 }}>
            {ExpenseFields.map((field) => (
              <Grid size={{ xs: 12, md: 6 }} key={field.name}>
                {field.type === "select" ? (
                  <TextField
                    select
                    sx={inputSx}
                    fullWidth
                    name={field.name}
                    label={t(field.label)}
                    value={expense[field.name]}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            {field.icon}
                          </InputAdornment>
                        ),
                      },
                    }}
                    onChange={handlchangeevent}
                    error={Boolean(validat[field.name])}
                    helperText={validat[field.name] || ""}
                  >
                    {field.cat.map((item) => {
                      const translationKey =
                        field.name === "Expense_Category"
                          ? categoryKeys[item]
                          : paymentKeys[item];

                      return (
                        <MenuItem key={item} value={item}>
                          {t(translationKey)}
                        </MenuItem>
                      );
                    })}
                  </TextField>
                ) : (
                  <TextField
                    fullWidth
                    name={field.name}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            {field.icon}
                          </InputAdornment>
                        ),
                      },
                      inputLabel:
                        field.type === "date" ? { shrink: true } : {},
                    }}
                    sx={inputSx}
                    label={t(field.label)}
                    type={field.type}
                    value={expense[field.name]}
                    onChange={handlchangeevent}
                    error={Boolean(validat[field.name])}
                    helperText={validat[field.name] || ""}
                  />
                )}
              </Grid>
            ))}
          </Grid>

          {/* Buttons */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 2,
              p: 3,
              flexWrap: "wrap",
            }}
          >
            <Button
              variant="contained"
              startIcon={<AddOutlinedIcon />}
              sx={{
                borderRadius: 2,
                px: 3,
                py: 1.2,
                fontWeight: 600,
                textTransform: "none",
                bgcolor: primary,
                boxShadow: "none",
                "&:hover": {
                  bgcolor: "#4338ca",
                  boxShadow: "0 4px 10px rgba(79, 70, 229, 0.25)",
                },
              }}
              type="submit"
              disabled={diabled}
            >
              {diabled ? t("processing") : t("addExpense")}
            </Button>

            <Button
              variant="outlined"
              startIcon={<RefreshOutlinedIcon />}
              sx={{
                borderRadius: 2,
                px: 3,
                py: 1.2,
                fontWeight: 600,
                textTransform: "none",
                color: "#64748b",
                borderColor: "#cbd5e1",
                "&:hover": {
                  bgcolor: "#f1f5f9",
                  borderColor: "#94a3b8",
                },
              }}
              onClick={handlereset}
            >
              {t("reset")}
            </Button>
          </Box>
        </Paper>
      </Box>
    </AdminDrawer>
  );
}
