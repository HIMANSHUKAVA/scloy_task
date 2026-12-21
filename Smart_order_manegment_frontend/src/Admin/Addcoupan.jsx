import React, { useState } from "react";
import AdminDrawer from "../Admin/AdminDrawer";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import PercentIcon from "@mui/icons-material/Percent";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import ToggleOnOutlinedIcon from "@mui/icons-material/ToggleOnOutlined";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import Box from "@mui/material/Box";
import PageHeader from "../ReuseComponent/PageHeader";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import api from "../axiosInstance";
import Swal from "sweetalert2";
import RefreshOutlinedIcon from "@mui/icons-material/RefreshOutlined";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import Button from "@mui/material/Button";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import { useNavigate } from "react-router-dom";
export default function Addcoupan() {
  const [coupan, setcoupan] = useState({
    couponCode: "",
    discountType: "",
    discountValue: "",
    minOrderAmount: "",
    maxDiscount: "",
    startDate: "",
    expiryDate: "",
    usageLimit: "",
    isActive: true,
  });

  const [error, seterror] = useState([]);
  const [loading, setloading] = useState(false);

  const primary = "#6366f1";
  const dark = "#111827";
  const muted = "#64748b";
  const handlchangeoupan = (e) => {
    setcoupan({
      ...coupan,
      [e.target.name]: e.target.value,
    });

    seterror((prev) => ({
      ...prev,
      [name]: "",
    }));
  };
  // validetion

  const validetion = () => {
    const er = {};

    // Coupon Code
    if (!coupan.couponCode.trim()) {
      er.couponCode = "Coupon code is required";
    } else if (!/^[A-Z0-9]+$/i.test(coupan.couponCode.trim())) {
      er.couponCode = "Only letters and numbers allowed";
    }

    // Discount Type
    if (!coupan.discountType) {
      er.discountType = "Discount type is required";
    }

    // Discount Value
    if (coupan.discountValue === "" || Number(coupan.discountValue) <= 0) {
      er.discountValue = "Enter valid discount value";
    } else if (
      coupan.discountType === "Percentage" &&
      Number(coupan.discountValue) > 100
    ) {
      er.discountValue = "Percentage cannot exceed 100";
    }

    // Minimum Order Amount
    if (coupan.minOrderAmount === "" || Number(coupan.minOrderAmount) < 0) {
      er.minOrderAmount = "Enter valid minimum order amount";
    }

    // Maximum Discount
    if (coupan.maxDiscount !== "" && Number(coupan.maxDiscount) < 0) {
      er.maxDiscount = "Maximum discount cannot be negative";
    }

    // Usage Limit
    if (coupan.usageLimit === "" || Number(coupan.usageLimit) < 1) {
      er.usageLimit = "Usage limit must be at least 1";
    }

    // Start Date
    if (!coupan.startDate) {
      er.startDate = "Start date is required";
    }

    // Expiry Date
    if (!coupan.expiryDate) {
      er.expiryDate = "Expiry date is required";
    } else if (
      coupan.startDate &&
      new Date(coupan.expiryDate) <= new Date(coupan.startDate)
    ) {
      er.expiryDate = "Expiry date must be after start date";
    }

    // Status
    if (coupan.isActive === "") {
      er.isActive = "Please select coupon status";
    }

    seterror(er);

    return Object.keys(er).length === 0;
  };

  const formfield = [
    {
      name: "couponCode",
      icon: <ConfirmationNumberOutlinedIcon />,
      placeholder: "Enter the coupon code",
    },
    {
      name: "discountType",
      icon: <PercentIcon />,
      value: ["Percentage", "Fixed"],
      type: "Select",
    },

    {
      name: "discountValue",
      icon: <LocalOfferOutlinedIcon />,
      placeholder: "Enter the discount value",
    },
    {
      name: "minOrderAmount",
      icon: <ShoppingCartOutlinedIcon />,
      placeholder: "Enter the minimum amount",
    },
    {
      name: "maxDiscount",
      icon: <CurrencyRupeeIcon />,
      placeholder: "Enter the maximum discount",
    },
    {
      name: "startDate",
      icon: <CalendarMonthOutlinedIcon />,
      placeholder: "Starting date",
      type: "date",
    },
    {
      name: "expiryDate",
      icon: <CalendarMonthOutlinedIcon />,
      placeholder: "Expiry date",
      type: "date",
    },
    {
      name: "usageLimit",
      icon: <GroupsOutlinedIcon />,
      placeholder: "Maximum users",
    },
    {
      name: "isActive",
      icon: <ToggleOnOutlinedIcon />,
      type: "switch",
    },
  ];

  const navigate = useNavigate();

  const handlsubmit = (e) => {
    e.preventDefault();

    if (!validetion()) {
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Please fill all required fields correctly.",
        confirmButtonColor: "#6366f1",
      });
      return;
    }

    setloading(true);

    api
      .post("/coupan/add", coupan)
      .then((res) => {
        Swal.fire({
          icon: "success",
          title: "Coupon Added!",
          text: res.data.message || "Coupon added successfully.",
          confirmButtonColor: "#6366f1",
        });

        navigate("/admin/home")


        setcoupan({
          couponCode: "",
          discountType: "",
          discountValue: "",
          minOrderAmount: "",
          maxDiscount: "",
          startDate: "",
          expiryDate: "",
          usageLimit: "",
          isActive: true,
        });

        seterror({});
      })
      .catch((er) => {
        Swal.fire({
          icon: "error",
          title: "Failed!",
          text:
            er.response?.data?.message ||
            "Something went wrong while adding coupon.",
          confirmButtonColor: "#6366f1",
        });
      })
      .finally(() => {
        setloading(false);
      });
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
        setcoupan({
          couponCode: "",
          discountType: "",
          discountValue: "",
          minOrderAmount: "",
          maxDiscount: "",
          startDate: "",
          expiryDate: "",
          usageLimit: "",
          isActive: true,
        });

        seterror({});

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
    <>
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
            backPath="/admin/viewcoupan"
            breadcrumbs={[
              {label : "Coupans" , to : "/admin/viewcoupan"},
              { label: "Add Coupan" }
            ]}
          />

          {/* Header */}
          <Box>
            <Stack direction="row" sx={{ alignItems: "center", gap: 2 }}>
              <Box
                sx={{
                  border: "1px solid grey",
                  borderRadius: 2,
                  bgcolor: "#4f46e5",
                  p: 1,
                }}
              >
                <ConfirmationNumberOutlinedIcon
                  sx={{ fontSize: "60px", color: "white" }}
                />
              </Box>
              <Box>
                <Typography variant="h4">Add Coupan</Typography>
                <Typography variant="body2">
                  Create a New Coupan And Set A Discount Details
                </Typography>
              </Box>
            </Stack>
          </Box>
          <Divider sx={{ mt: 2 }} />

          <Box sx={{ mt: 3 }} component="form" onSubmit={handlsubmit}>
            <Grid container spacing={3}>
              {formfield.map((item, index) => (
                <Grid size={{ xs: 12, sm: 6 }} key={index}>
                  {item.type === "Select" ? (
                    <TextField
                      select
                      fullWidth
                      label="Discount Type"
                      name={item.name}
                      value={coupan[item.name]}
                      onChange={handlchangeoupan}
                      error={Boolean(error[item.name])}
                      helperText={error[item.name] || ""}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            {item.icon}
                          </InputAdornment>
                        ),
                      }}
                    >
                      {item.value.map((option) => (
                        <MenuItem key={option} value={option}>
                          {option}
                        </MenuItem>
                      ))}
                    </TextField>
                  ) : item.type === "switch" ? (
                    <FormControlLabel
                      control={
                        <Switch
                          checked={coupan.isActive}
                          onChange={(e) =>
                            setcoupan({
                              ...coupan,
                              isActive: e.target.checked,
                            })
                          }
                        />
                      }
                      label="Coupon Active"
                    />
                  ) : (
                    <TextField
                      fullWidth
                      name={item.name}
                      label={item.name}
                      placeholder={item.placeholder}
                      type={
                        item.type === "date"
                          ? "date"
                          : [
                                "discountValue",
                                "minOrderAmount",
                                "maxDiscount",
                                "usageLimit",
                              ].includes(item.name)
                            ? "number"
                            : "text"
                      }
                      value={coupan[item.name]}
                      onChange={handlchangeoupan}
                      error={Boolean(error[item.name])}
                      helperText={error[item.name] || ""}
                      slotProps={{
                        input: {
                          startAdornment: (
                            <InputAdornment position="start">
                              {item.icon}
                            </InputAdornment>
                          ),
                        },
                        inputLabel:
                          item.type === "date" ? { shrink: true } : {},
                      }}
                    />
                  )}
                </Grid>
              ))}
            </Grid>

            <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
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
                disabled={loading}
              >
                {loading ? "processing" : "Add Coupan"}
              </Button>
            </Box>
          </Box>
        </Box>
      </AdminDrawer>
    </>
  );
}
