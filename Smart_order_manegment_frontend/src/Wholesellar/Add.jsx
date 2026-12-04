
import React, { useState } from "react";
import AdminDrawer from "../Admin/AdminDrawer";

import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Avatar from "@mui/material/Avatar";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";
import InputAdornment from "@mui/material/InputAdornment";
import Chip from "@mui/material/Chip";
import Alert from "@mui/material/Alert";

import BusinessIcon from "@mui/icons-material/Business";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import StorefrontIcon from "@mui/icons-material/Storefront";
import ApartmentIcon from "@mui/icons-material/Apartment";

import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export default function Add() {
  const navigate = useNavigate();
  const api_url = import.meta.env.VITE_API_URL;

  const initialForm = {
    Wholesaler_Name: "",
    Company_Name: "",
    Contact_person: "",
    Mobile_number: "",
    Email: "",
    Address: "",
    GST_Number: "",
    status: "Active",
  };

  const [wholesellar, setwholesellar] = useState(initialForm);
  const [validate, setvalidate] = useState({});

  // VALIDATION FUNCTION
  const validetion = () => {
    const error = {};

    if (!wholesellar.Wholesaler_Name.trim()) {
      error.Wholesaler_Name = "Wholesaler name is required";
    } else if (wholesellar.Wholesaler_Name.trim().length < 3) {
      error.Wholesaler_Name = "Wholesaler name must be at least 3 characters";
    }

    if (!wholesellar.Company_Name.trim()) {
      error.Company_Name = "Company name is required";
    } else if (wholesellar.Company_Name.trim().length < 3) {
      error.Company_Name = "Company name must be at least 3 characters";
    }

    if (!wholesellar.Contact_person.trim()) {
      error.Contact_person = "Contact person is required";
    } else if (wholesellar.Contact_person.trim().length < 3) {
      error.Contact_person = "Contact person must be at least 3 characters";
    }

    if (!wholesellar.Mobile_number.trim()) {
      error.Mobile_number = "Mobile number is required";
    } else if (!/^[6-9]\d{9}$/.test(wholesellar.Mobile_number)) {
      error.Mobile_number = "Enter a valid 10 digit mobile number";
    }

    if (!wholesellar.Email.trim()) {
      error.Email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(wholesellar.Email)) {
      error.Email = "Enter a valid email address";
    }

    if (!wholesellar.Address.trim()) {
      error.Address = "Address is required";
    } else if (wholesellar.Address.trim().length < 5) {
      error.Address = "Address must be at least 5 characters";
    }

    if (
      wholesellar.GST_Number.trim() &&
      !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(
        wholesellar.GST_Number.trim().toUpperCase()
      )
    ) {
      error.GST_Number = "Enter a valid GST number";
    }

    if (!["Active", "Inactive"].includes(wholesellar.status)) {
      error.status = "Please select a valid status";
    }

    setvalidate(error);

    return Object.keys(error).length === 0;
  };

  // HANDLE CHANGE
  const handlchange = (e) => {
    const { name, value } = e.target;

    setwholesellar((prev) => ({
      ...prev,
      [name]: value,
    }));

    setvalidate((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // SAVE BUTTON
  const handlesubmit = async () => {
    const isValid = validetion();

    if (!isValid) {
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Please fill all fields correctly.",
        confirmButtonColor: "#3730a3",
      });
      return;
    }

    try {
      const res = await axios.post(
        `${api_url}/sellar/addsellar`,
        wholesellar,
        {
          withCredentials: true,
        }
      );

      Swal.fire({
        icon: "success",
        title: "Success!",
        text: res.data.message || "Wholesaler added successfully.",
        confirmButtonColor: "#16a34a",
      });

      navigate("/admin/viewsellar");

      setwholesellar(initialForm);
      setvalidate({});
    } catch (er) {
      Swal.fire({
        icon: "error",
        title: "Error!",
        text:
          er.response?.data?.message ||
          er.message ||
          "Something went wrong.",
        confirmButtonColor: "#dc2626",
      });
    }
  };

  const inputStyle = {
    "& .MuiOutlinedInput-root": {
      borderRadius: "10px",
      backgroundColor: "#fff",
      minHeight: 54,
      "& fieldset": {
        borderColor: "#dce2ec",
      },
      "&:hover fieldset": {
        borderColor: "#818cf8",
      },
      "&.Mui-focused fieldset": {
        borderColor: "#4f46e5",
        borderWidth: 1.5,
      },
    },
    "& .MuiInputLabel-root": {
      color: "#64748b",
    },
  };

  const sectionTitle = {
    fontSize: 17,
    fontWeight: 750,
    color: "#172554",
  };

  const gridStyle = {
    display: "grid",
    gridTemplateColumns: {
      xs: "1fr",
      sm: "repeat(2, minmax(0, 1fr))",
    },
    gap: 2.5,
  };

  return (
    <AdminDrawer>
      <Box
        sx={{
          minHeight: "100vh",
          background: "#f4f6fb",
          px: { xs: 2, md: 4 },
          py: 4,
        }}
      >
        <Box sx={{ maxWidth: 1200, mx: "auto" }}>
          {/* PAGE HEADER */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
              mb: 3.5,
            }}
          >
            <Box>
              <Breadcrumbs sx={{ mb: 1.2 }}>
                <Link
                  href="#"
                  underline="hover"
                  color="text.secondary"
                  fontSize={13}
                >
                  Dashboard
                </Link>

                <Link
                  href="#"
                  underline="hover"
                  color="text.secondary"
                  fontSize={13}
                >
                  Wholesalers
                </Link>

                <Typography color="primary" fontSize={13} fontWeight={600}>
                  Add New
                </Typography>
              </Breadcrumbs>

              <Typography
                sx={{
                  fontSize: { xs: 25, md: 30 },
                  fontWeight: 800,
                  color: "#172554",
                  letterSpacing: "-0.7px",
                }}
              >
                Add Wholesaler
              </Typography>

              <Typography color="#64748b" fontSize={14} sx={{ mt: 0.7 }}>
                Create and manage your business supplier information.
              </Typography>
            </Box>
          </Stack>

          {/* MAIN CARD */}
          <Paper
            elevation={0}
            sx={{
              borderRadius: 3,
              border: "1px solid #e2e8f0",
              overflow: "hidden",
              boxShadow: "0 8px 30px rgba(15, 23, 42, 0.045)",
            }}
          >
            {/* CARD HEADER */}
            <Box
              sx={{
                px: { xs: 2.5, md: 4 },
                py: 3,
                background: "linear-gradient(110deg, #eef2ff, #f8faff)",
                display: "flex",
                alignItems: "center",
                gap: 2,
              }}
            >
              <Avatar
                sx={{
                  width: 54,
                  height: 54,
                  borderRadius: 2.5,
                  bgcolor: "#3730a3",
                }}
              >
                <StorefrontIcon sx={{ fontSize: 28 }} />
              </Avatar>

              <Box sx={{ flex: 1 }}>
                <Typography fontSize={19} fontWeight={750} color="#172554">
                  Wholesaler Details
                </Typography>

                <Typography fontSize={13} color="#64748b" sx={{ mt: 0.4 }}>
                  Fill in the details to register a new wholesaler.
                </Typography>
              </Box>

              <Chip
                label="New Entry"
                sx={{
                  bgcolor: "#e0e7ff",
                  color: "#3730a3",
                  fontWeight: 700,
                  display: { xs: "none", sm: "flex" },
                }}
              />
            </Box>

            <Divider />

            <Box sx={{ p: { xs: 2.5, md: 4 } }}>
              {/* VALIDATION ALERT */}
              {Object.keys(validate).some((key) => validate[key]) && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  Please correct the errors in the form.
                </Alert>
              )}

              {/* BUSINESS INFORMATION */}
              <Stack
                direction="row"
                spacing={1.5}
                sx={{ alignItems: "center", mb: 2.5 }}
              >
                <Avatar
                  sx={{
                    width: 40,
                    height: 40,
                    bgcolor: "#eef2ff",
                    color: "#4f46e5",
                  }}
                >
                  <ApartmentIcon fontSize="small" />
                </Avatar>

                <Box>
                  <Typography sx={sectionTitle}>
                    Business Information
                  </Typography>

                  <Typography fontSize={12.5} color="#64748b">
                    Enter wholesaler and company details
                  </Typography>
                </Box>
              </Stack>

              <Box sx={gridStyle}>
                {/* WHOLESALER NAME */}
                <TextField
                  fullWidth
                  required
                  label="Wholesaler Name"
                  placeholder="Enter wholesaler name"
                  sx={inputStyle}
                  name="Wholesaler_Name"
                  value={wholesellar.Wholesaler_Name}
                  onChange={handlchange}
                  error={Boolean(validate.Wholesaler_Name)}
                  helperText={validate.Wholesaler_Name || ""}
                />

                {/* COMPANY NAME */}
                <TextField
                  fullWidth
                  required
                  label="Company Name"
                  placeholder="Enter company name"
                  value={wholesellar.Company_Name}
                  name="Company_Name"
                  onChange={handlchange}
                  error={Boolean(validate.Company_Name)}
                  helperText={validate.Company_Name || ""}
                  sx={inputStyle}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <BusinessIcon color="action" />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </Box>

              <Divider sx={{ my: 4 }} />

              {/* CONTACT INFORMATION */}
              <Stack
                direction="row"
                spacing={1.5}
                sx={{ alignItems: "center", mb: 2.5 }}
              >
                <Avatar
                  sx={{
                    width: 40,
                    height: 40,
                    bgcolor: "#ecfdf5",
                    color: "#059669",
                  }}
                >
                  <PersonOutlinedIcon fontSize="small" />
                </Avatar>

                <Box>
                  <Typography sx={sectionTitle}>
                    Contact Information
                  </Typography>

                  <Typography fontSize={12.5} color="#64748b">
                    Add contact person and communication details
                  </Typography>
                </Box>
              </Stack>

              <Box sx={gridStyle}>
                {/* CONTACT PERSON */}
                <TextField
                  fullWidth
                  required
                  label="Contact Person"
                  placeholder="Enter contact person"
                  sx={inputStyle}
                  name="Contact_person"
                  value={wholesellar.Contact_person}
                  onChange={handlchange}
                  error={Boolean(validate.Contact_person)}
                  helperText={validate.Contact_person || ""}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonOutlinedIcon color="action" />
                        </InputAdornment>
                      ),
                    },
                  }}
                />

                {/* MOBILE NUMBER */}
                <TextField
                  fullWidth
                  required
                  label="Mobile Number"
                  placeholder="Enter mobile number"
                  sx={inputStyle}
                  name="Mobile_number"
                  value={wholesellar.Mobile_number}
                  onChange={handlchange}
                  error={Boolean(validate.Mobile_number)}
                  helperText={validate.Mobile_number || ""}
                  slotProps={{
                    htmlInput: {
                      maxLength: 10,
                    },
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <PhoneOutlinedIcon color="action" />
                        </InputAdornment>
                      ),
                    },
                  }}
                />

                {/* EMAIL */}
                <TextField
                  fullWidth
                  required
                  label="Email Address"
                  placeholder="example@company.com"
                  sx={inputStyle}
                  name="Email"
                  value={wholesellar.Email}
                  onChange={handlchange}
                  error={Boolean(validate.Email)}
                  helperText={validate.Email || ""}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailOutlinedIcon color="action" />
                        </InputAdornment>
                      ),
                    },
                  }}
                />

                {/* GST NUMBER */}
                <TextField
                  fullWidth
                  label="GST Number"
                  placeholder="Enter GST number"
                  sx={inputStyle}
                  name="GST_Number"
                  value={wholesellar.GST_Number}
                  onChange={handlchange}
                  error={Boolean(validate.GST_Number)}
                  helperText={validate.GST_Number || ""}
                  slotProps={{
                    htmlInput: {
                      maxLength: 15,
                    },
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <ReceiptLongOutlinedIcon color="action" />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </Box>

              <Divider sx={{ my: 4 }} />

              {/* ADDRESS AND STATUS */}
              <Stack
                direction="row"
                spacing={1.5}
                sx={{ alignItems: "center", mb: 2.5 }}
              >
                <Avatar
                  sx={{
                    width: 40,
                    height: 40,
                    bgcolor: "#fff7ed",
                    color: "#ea580c",
                  }}
                >
                  <LocationOnOutlinedIcon fontSize="small" />
                </Avatar>

                <Box>
                  <Typography sx={sectionTitle}>
                    Address & Status
                  </Typography>

                  <Typography fontSize={12.5} color="#64748b">
                    Provide business location and account status
                  </Typography>
                </Box>
              </Stack>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "2fr 1fr",
                  },
                  gap: 2.5,
                }}
              >
                {/* ADDRESS */}
                <TextField
                  fullWidth
                  required
                  multiline
                  rows={3}
                  label="Complete Address"
                  placeholder="Enter street, city, state and postal code"
                  name="Address"
                  value={wholesellar.Address}
                  onChange={handlchange}
                  error={Boolean(validate.Address)}
                  helperText={validate.Address || ""}
                  sx={{
                    ...inputStyle,
                    "& .MuiOutlinedInput-root": {
                      ...inputStyle["& .MuiOutlinedInput-root"],
                      alignItems: "flex-start",
                    },
                  }}
                />

                {/* STATUS */}
                <TextField
                  select
                  fullWidth
                  label="Wholesaler Status"
                  name="status"
                  value={wholesellar.status}
                  onChange={handlchange}
                  error={Boolean(validate.status)}
                  helperText={validate.status || ""}
                  sx={{
                    ...inputStyle,
                    alignSelf: "start",
                  }}
                >
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="Inactive">Inactive</MenuItem>
                </TextField>
              </Box>

              {/* FOOTER */}
              <Divider sx={{ my: 4 }} />

              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{
                  alignItems: { xs: "stretch", sm: "center" },
                  justifyContent: "space-between",
                }}
              >
                <Typography fontSize={12.5} color="#64748b">
                  * Required fields must be completed.
                </Typography>

                <Stack
                  direction="row"
                  spacing={1.5}
                  sx={{ justifyContent: "flex-end" }}
                >
                  <Button
                    variant="outlined"
                    color="inherit"
                    onClick={() => {
                      setwholesellar(initialForm);
                      setvalidate({});
                    }}
                    sx={{
                      borderRadius: 2,
                      px: 3,
                      py: 1.2,
                      textTransform: "none",
                      fontWeight: 650,
                      borderColor: "#d1d5db",
                    }}
                  >
                    Cancel
                  </Button>

                  <Button
                    variant="contained"
                    startIcon={<SaveOutlinedIcon />}
                    onClick={handlesubmit}
                    sx={{
                      borderRadius: 2,
                      px: 3,
                      py: 1.2,
                      textTransform: "none",
                      fontWeight: 700,
                      bgcolor: "#3730a3",
                      boxShadow: "none",
                      "&:hover": {
                        bgcolor: "#312e81",
                        boxShadow: "0 5px 15px rgba(55,48,163,0.2)",
                      },
                    }}
                  >
                    Save Wholesaler
                  </Button>
                </Stack>
              </Stack>
            </Box>
          </Paper>

          <Typography
            
            fontSize={12}
            color="#94a3b8"
            sx={{ mt: 3 , textAlign:"center" }}
          >
            Wholesaler Management • Admin Dashboard
          </Typography>
        </Box>
      </Box>
    </AdminDrawer>
  );
}
