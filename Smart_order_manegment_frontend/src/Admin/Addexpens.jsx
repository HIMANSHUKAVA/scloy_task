import React, { useState } from "react";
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
import Select from "@mui/material/Select";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import TagOutlinedIcon from "@mui/icons-material/TagOutlined";
import InputAdornment from "@mui/material/InputAdornment";
import DashboardIcon from "@mui/icons-material/Dashboard";
import Button from "@mui/material/Button";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import RefreshOutlinedIcon from "@mui/icons-material/RefreshOutlined";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
export default function Addexpens() {
  const intialstate = {
    Expense_Title: "",
    Expense_Category: "",
    Amount: "",
    Expense_Date: "",
    Description: "",
    Payment_Method: "",
    Reference_ID: "",
  };

  const [expense, setexpense] = useState(intialstate);
  const [validat, setvalidat] = useState({});

  const [diabled, setdiabled] = useState(false);
  // Update State
  const handlchangeevent = (e) => {
    setexpense({
      ...expense,
      [e.target.name]: e.target.value,
    });

    setvalidat({
      ...validat,
      [e.target.name]: "",
    });
  };

  // Validation
  const validation = () => {
    let error = {};

    if (!expense.Expense_Title.trim()) {
      error.Expense_Title = "Expense title is required";
    }

    if (!expense.Expense_Category) {
      error.Expense_Category = "Please select expense category";
    }

    if (!expense.Amount) {
      error.Amount = "Amount is required";
    } else if (Number(expense.Amount) <= 0 || isNaN(Number(expense.Amount))) {
      error.Amount = "Amount must be greater than 0";
    }

    if (!expense.Expense_Date) {
      error.Expense_Date = "Expense date is required";
    } else {
      const selectedDate = new Date(expense.Expense_Date);
      const today = new Date();

      selectedDate.setHours(0, 0, 0, 0);
      today.setHours(0, 0, 0, 0);

      if (selectedDate > today) {
        error.Expense_Date = "Future date is not allowed";
      }
    }

    if (!expense.Payment_Method) {
      error.Payment_Method = "Please select payment method";
    }

    setvalidat(error);

    return Object.keys(error).length === 0;
  };

  const ExpenseFields = [
    {
      name: "Expense_Title",
      label: "Expense Title",
      type: "text",
      icon: <ReceiptLongIcon />,
      required: true,
    },
    {
      name: "Expense_Category",
      label: "Expense Category",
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
      required: true,
      icon: <DashboardIcon />,
    },
    {
      name: "Amount",
      label: "Amount",
      type: "number",
      required: true,
      icon: <CurrencyRupeeIcon />,
    },
    {
      name: "Expense_Date",
      label: "Expense Date",
      type: "date",
      required: true,
      icon: <CalendarMonthIcon />,
    },
    {
      name: "Payment_Method",
      label: "Payment Method",
      type: "select",
      cat: ["Cash", "UPI", "Bank Transfer", "Card"],
      required: true,
      icon: <PaymentIcon />,
    },
    {
      name: "Reference_ID",
      label: "Reference ID (optional)",
      type: "text",
      required: false,
      icon: <TagIcon />,
    },
    {
      name: "Description",
      label: "Description",
      type: "text",
      required: false,
      icon: <EditNoteIcon />,
    },
  ];
  const primary = "#6366f1";
  const dark = "#111827";
  const muted = "#64748b";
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

  const api_url = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();

  const handlsubmit = async (e) => {
    e.preventDefault();

    if (!validation()) {
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Please fill all required fields correctly.",
        confirmButtonColor: primary,
      });
      return;
    }

    setdiabled(true);

    try {
      const res = await axios.post(`${api_url}/expense/admin/add`, expense, {
        withCredentials: true,
      });

      Swal.fire({
        icon: "success",
        title: "Expense Added!",
        text: res.data.message || "Expense added successfully.",
        confirmButtonColor: primary,
      });

      setexpense(intialstate);
      setvalidat({});
      navigate("/admin/home");
    } catch (er) {
      Swal.fire({
        icon: "error",
        title: "Something Went Wrong!",
        text:
          er.response?.data?.message ||
          "Unable to add expense. Please try again.",
        confirmButtonColor: primary,
      });
    } finally {
      setdiabled(false);
    }
  };

  const handlereset = () => {
    Swal.fire({
      title: "Are you sure?",
      text: "All entered expense details will be cleared!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: primary,
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, Reset",
      cancelButtonText: "Cancel",
    }).then((result) => {
      if (result.isConfirmed) {
        setexpense(intialstate);
        setvalidat({});

        Swal.fire({
          icon: "success",
          title: "Reset Successful!",
          text: "All fields have been cleared.",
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
          title="Add Expense"
          subtitle="add business expenses"
          backPath="/admin/expense"
          breadcrumbs={[
            { label: "Dashboard", path: "/admin/home" },
            {label : "view expenses" , path : "/admin/expense"},
            { label: "Add Expense" },
          ]}
        />

        <Paper component="form" onSubmit={handlsubmit}>
          {/* expense details */}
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
              <Typography variant="h4">Expense Detail</Typography>
              <Typography variant="body2">
                Fill in the Details to Add and Expense
              </Typography>
            </Box>
          </Stack>

          {/* grid layout */}
          <Grid container spacing={2} sx={{ mt: 1, m: 3 }}>
            {ExpenseFields.map((field, index) => (
              <Grid size={{ xs: 12, md: 6 }} key={field.name}>
                {/* TextField yaha aayega */}
                {field.type === "select" ? (
                  <TextField
                    select
                    sx={inputSx}
                    fullWidth
                    name={field.name}
                    label={field.label}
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
                    helperText={validat[field.name]}
                  >
                    {field.cat.map((item) => (
                      <MenuItem key={item} value={item}>
                        {item}
                      </MenuItem>
                    ))}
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
                    }}
                    sx={inputSx}
                    label={field.label}
                    type={field.type}
                    value={expense[field.name]}
                    onChange={handlchangeevent}
                    error={Boolean(validat[field.name])}
                    helperText={validat[field.name]}
                  />
                )}
              </Grid>
            ))}
          </Grid>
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
              {diabled ? "processing" : "Add Expense"}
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
              Reset
            </Button>
          </Box>
        </Paper>
      </Box>
    </AdminDrawer>
  );
}
