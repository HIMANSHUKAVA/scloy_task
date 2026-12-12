import React, { useEffect, useState } from "react";
import AdminDrawer from "./AdminDrawer";

import Box from "@mui/material/Box";
import PageHeader from "../ReuseComponent/PageHeader";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import InputAdornment from "@mui/material/InputAdornment";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";

import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import PaymentIcon from "@mui/icons-material/Payment";
import TagIcon from "@mui/icons-material/Tag";
import EditNoteIcon from "@mui/icons-material/EditNote";
import DashboardIcon from "@mui/icons-material/Dashboard";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import RefreshOutlinedIcon from "@mui/icons-material/RefreshOutlined";

import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import Divider from "@mui/material/Divider";

export default function Editexpense() {
  const { id } = useParams();
  const navigate = useNavigate();

  const api_url = import.meta.env.VITE_API_URL;

  const primary = "#6366f1";
  const dark = "#111827";
  const muted = "#64748b";

  const initialstate = {
    Expense_Title: "",
    Expense_Category: "",
    Amount: "",
    Expense_Date: "",
    Payment_Method: "",
    Reference_ID: "",
    Description: "",
  };

  const [deta, setdeta] = useState(initialstate);
  const [validat, setvalidat] = useState({});
  const [loading, setloading] = useState(true);
  const [disabled, setdisabled] = useState(false);

  // Fetch single expense
  useEffect(() => {
    const fetchExpense = async () => {
      try {
        const res = await axios.get(`${api_url}/expense/admin/single/${id}`, {
          withCredentials: true,
        });

        const result = res.data.data;

        setdeta({
          Expense_Title: result.Expense_Title || "",
          Expense_Category: result.Expense_Category || "",
          Amount: result.Amount ?? "",
          Expense_Date: result.Expense_Date
            ? new Date(result.Expense_Date).toISOString().split("T")[0]
            : "",
          Payment_Method: result.Payment_Method || "",
          Reference_ID: result.Reference_ID || "",
          Description: result.Description || "",
        });
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Unable to Load Expense",
          text:
            error.response?.data?.message ||
            "Expense record could not be fetched.",
          confirmButtonColor: primary,
        });
      } finally {
        setloading(false);
      }
    };

    fetchExpense();
  }, [api_url, id]);

  // Input change
  const handleChange = (e) => {
    const { name, value } = e.target;

    setdeta((prev) => ({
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
    const error = {};

    if (!deta.Expense_Title.trim()) {
      error.Expense_Title = "Expense title is required";
    }

    if (!deta.Expense_Category) {
      error.Expense_Category = "Please select expense category";
    }

    if (deta.Amount === "" || Number(deta.Amount) <= 0) {
      error.Amount = "Please enter a valid amount";
    }

    if (!deta.Expense_Date) {
      error.Expense_Date = "Expense date is required";
    } else {
      const selectedDate = new Date(`${deta.Expense_Date}T00:00:00`);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selectedDate > today) {
        error.Expense_Date = "Future date is not allowed";
      }
    }

    if (!deta.Payment_Method) {
      error.Payment_Method = "Please select payment method";
    }

    setvalidat(error);

    return Object.keys(error).length === 0;
  };

  // Update Expense
  const handleSubmit = async (e) => {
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

    setdisabled(true);

    try {
      const res = await axios.put(
        `${api_url}/expense/admin/update/${id}`,
        {
          ...deta,
          Amount: Number(deta.Amount),
        },
        {
          withCredentials: true,
        },
      );

      await Swal.fire({
        icon: "success",
        title: "Expense Updated!",
        text: res.data.message || "Expense updated successfully.",
        confirmButtonColor: primary,
      });

      navigate("/admin/expense");
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text:
          error.response?.data?.message ||
          "Unable to update expense. Please try again.",
        confirmButtonColor: primary,
      });
    } finally {
      setdisabled(false);
    }
  };

  // Reset form to original fetched data
  const handleReset = async () => {
    const confirm = await Swal.fire({
      title: "Reset Changes?",
      text: "All unsaved changes will be discarded.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: primary,
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, Reset",
      cancelButtonText: "Cancel",
    });

    if (confirm.isConfirmed) {
      try {
        const res = await axios.get(`${api_url}/expense/admin/single/${id}`, {
          withCredentials: true,
        });

        const result = res.data.data;

        setdeta({
          Expense_Title: result.Expense_Title || "",
          Expense_Category: result.Expense_Category || "",
          Amount: result.Amount ?? "",
          Expense_Date: result.Expense_Date
            ? new Date(result.Expense_Date).toISOString().split("T")[0]
            : "",
          Payment_Method: result.Payment_Method || "",
          Reference_ID: result.Reference_ID || "",
          Description: result.Description || "",
        });

        setvalidat({});
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Reset Failed",
          text: "Unable to reload expense details.",
          confirmButtonColor: primary,
        });
      }
    }
  };

  // Expense fields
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
      label: "Reference ID (Optional)",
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

  return (
    <AdminDrawer>
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#f8fafc",
          p: { xs: 2, md: 3 },
        }}
      >
        <PageHeader
          title="Edit Expense"
          subtitle="Update your existing expense details."
          backPath="/admin/expense"
          breadcrumbs={[
            { label: "Dashboard", path: "/admin/home" },
            { label: "view expenses", path: "/admin/expense" },
            { label: "Edit Expense" },
          ]}
        />

        <Paper
          elevation={0}
          sx={{
            mt: 3,
            p: { xs: 2, md: 3 },
            borderRadius: 3,
            border: "1px solid #e5e7eb",
          }}
        >
          <Stack
            direction="row"
            spacing={1}
            sx={{ mb: 3, alignItems: "center" }}
          >
            <ReceiptLongIcon sx={{ color: primary, fontSize: 27 }} />

            <Typography
              sx={{
                fontSize: 19,
                fontWeight: 800,
                color: dark,
              }}
            >
              Expense Information
            </Typography>
          </Stack>

          {loading ? (
            <Box
              sx={{
                py: 8,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <CircularProgress sx={{ color: primary }} />
            </Box>
          ) : (
            <form onSubmit={handleSubmit}>
              <Grid container spacing={2.5}>
                {ExpenseFields.map((item) => (
                  <Grid
                    size={{
                      xs: 12,
                      md: item.name === "Description" ? 12 : 6,
                    }}
                    key={item.name}
                  >
                    <TextField
                      fullWidth
                      name={item.name}
                      label={item.label}
                      type={item.type === "select" ? "text" : item.type}
                      select={item.type === "select"}
                      value={deta[item.name] ?? ""}
                      onChange={handleChange}
                      required={item.required}
                      error={Boolean(validat[item.name])}
                      helperText={validat[item.name] || ""}
                      multiline={item.name === "Description"}
                      minRows={item.name === "Description" ? 3 : undefined}
                      slotProps={{
                        inputLabel: {
                          shrink: true,
                        },
                        htmlInput: {
                          ...(item.type === "number" && {
                            min: 0,
                            step: "0.01",
                          }),
                          ...(item.type === "date" && {
                            max: new Date().toISOString().split("T")[0],
                          }),
                        },
                      }}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          borderRadius: 2,
                          bgcolor: "#fff",
                        },
                      }}
                    >
                      {item.type === "select" &&
                        item.cat.map((option) => (
                          <MenuItem key={option} value={option}>
                            {option}
                          </MenuItem>
                        ))}
                    </TextField>
                  </Grid>
                ))}
              </Grid>

              <Divider sx={{ my: 3 }} />

              <Stack
                direction={{ xs: "column-reverse", sm: "row" }}
                sx={{
                  justifyContent: "flex-end",
                }}
                spacing={1.5}
              >
                <Button
                  type="button"
                  variant="outlined"
                  startIcon={<RefreshOutlinedIcon />}
                  onClick={handleReset}
                  disabled={disabled}
                  sx={{
                    borderRadius: 2,
                    px: 3,
                    py: 1,
                    textTransform: "none",
                    fontWeight: 700,
                    color: muted,
                    borderColor: "#cbd5e1",
                  }}
                >
                  Reset
                </Button>

                <Button
                  type="button"
                  variant="outlined"
                  onClick={() => navigate("/admin/expense")}
                  disabled={disabled}
                  sx={{
                    borderRadius: 2,
                    px: 3,
                    py: 1,
                    textTransform: "none",
                    fontWeight: 700,
                  }}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant="contained"
                  startIcon={
                    disabled ? (
                      <CircularProgress size={18} color="inherit" />
                    ) : (
                      <SaveOutlinedIcon />
                    )
                  }
                  disabled={disabled}
                  sx={{
                    bgcolor: primary,
                    borderRadius: 2,
                    px: 3,
                    py: 1,
                    textTransform: "none",
                    fontWeight: 700,
                    boxShadow: "none",
                    "&:hover": {
                      bgcolor: "#4f46e5",
                      boxShadow: "none",
                    },
                  }}
                >
                  {disabled ? "Updating..." : "Update Expense"}
                </Button>
              </Stack>
            </form>
          )}
        </Paper>
      </Box>
    </AdminDrawer>
  );
}
