
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import AdminDrawer from "../Admin/AdminDrawer";

import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import PercentIcon from "@mui/icons-material/Percent";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import ToggleOnOutlinedIcon from "@mui/icons-material/ToggleOnOutlined";
import RefreshOutlinedIcon from "@mui/icons-material/RefreshOutlined";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";

import Box from "@mui/material/Box";
import PageHeader from "../ReuseComponent/PageHeader";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import Button from "@mui/material/Button";

import api from "../axiosInstance";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export default function Addcoupan() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const initialCoupon = {
    couponCode: "",
    discountType: "",
    discountValue: "",
    minOrderAmount: "",
    maxDiscount: "",
    startDate: "",
    expiryDate: "",
    usageLimit: "",
    isActive: true,
  };

  const [coupan, setcoupan] = useState(initialCoupon);
  const [error, seterror] = useState({});
  const [loading, setloading] = useState(false);

  const primary = "#6366f1";

  // Handle input changes
  const handlchangeoupan = (e) => {
    const { name, value } = e.target;

    setcoupan((prev) => ({
      ...prev,
      [name]: value,
    }));

    seterror((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // Validation
  const validetion = () => {
    const er = {};

    if (!coupan.couponCode.trim()) {
      er.couponCode = t("couponCodeRequired");
    } else if (!/^[A-Z0-9]+$/i.test(coupan.couponCode.trim())) {
      er.couponCode = t("couponCodeInvalid");
    }

    if (!coupan.discountType) {
      er.discountType = t("discountTypeRequired");
    }

    if (
      coupan.discountValue === "" ||
      Number(coupan.discountValue) <= 0
    ) {
      er.discountValue = t("validDiscountValue");
    } else if (
      coupan.discountType === "Percentage" &&
      Number(coupan.discountValue) > 100
    ) {
      er.discountValue = t("percentageLimit");
    }

    if (
      coupan.minOrderAmount === "" ||
      Number(coupan.minOrderAmount) < 0
    ) {
      er.minOrderAmount = t("validMinimumOrderAmount");
    }

    if (
      coupan.maxDiscount !== "" &&
      Number(coupan.maxDiscount) < 0
    ) {
      er.maxDiscount = t("maximumDiscountNegative");
    }

    if (
      coupan.usageLimit === "" ||
      Number(coupan.usageLimit) < 1
    ) {
      er.usageLimit = t("usageLimitMinimum");
    }

    if (!coupan.startDate) {
      er.startDate = t("startDateRequired");
    }

    if (!coupan.expiryDate) {
      er.expiryDate = t("expiryDateRequired");
    } else if (
      coupan.startDate &&
      new Date(coupan.expiryDate) <= new Date(coupan.startDate)
    ) {
      er.expiryDate = t("expiryDateAfterStart");
    }

    seterror(er);

    return Object.keys(er).length === 0;
  };

  const formfield = [
    {
      name: "couponCode",
      label: "couponCode",
      icon: <ConfirmationNumberOutlinedIcon />,
      placeholder: "enterCouponCode",
    },
    {
      name: "discountType",
      label: "discountType",
      icon: <PercentIcon />,
      value: ["Percentage", "Fixed"],
      type: "Select",
    },
    {
      name: "discountValue",
      label: "discountValue",
      icon: <LocalOfferOutlinedIcon />,
      placeholder: "enterDiscountValue",
    },
    {
      name: "minOrderAmount",
      label: "minOrderAmount",
      icon: <ShoppingCartOutlinedIcon />,
      placeholder: "enterMinimumAmount",
    },
    {
      name: "maxDiscount",
      label: "maxDiscount",
      icon: <CurrencyRupeeIcon />,
      placeholder: "enterMaximumDiscount",
    },
    {
      name: "startDate",
      label: "startDate",
      icon: <CalendarMonthOutlinedIcon />,
      placeholder: "startingDate",
      type: "date",
    },
    {
      name: "expiryDate",
      label: "expiryDate",
      icon: <CalendarMonthOutlinedIcon />,
      placeholder: "expiryDate",
      type: "date",
    },
    {
      name: "usageLimit",
      label: "usageLimit",
      icon: <GroupsOutlinedIcon />,
      placeholder: "maximumUsers",
    },
    {
      name: "isActive",
      icon: <ToggleOnOutlinedIcon />,
      type: "switch",
    },
  ];

  // Submit coupon
  const handlsubmit = (e) => {
    e.preventDefault();

    if (!validetion()) {
      Swal.fire({
        icon: "warning",
        title: t("validationError"),
        text: t("fillRequiredFields"),
        confirmButtonColor: primary,
      });
      return;
    }

    setloading(true);

    api
      .post("/coupan/add", coupan)
      .then((res) => {
        Swal.fire({
          icon: "success",
          title: t("couponAdded"),
          text: res.data.message || t("couponAddedSuccessfully"),
          confirmButtonColor: primary,
        });

        navigate("/admin/home");

        setcoupan(initialCoupon);
        seterror({});
      })
      .catch((er) => {
        Swal.fire({
          icon: "error",
          title: t("failed"),
          text:
            er.response?.data?.message ||
            t("couponAddFailed"),
          confirmButtonColor: primary,
        });
      })
      .finally(() => {
        setloading(false);
      });
  };

  // Reset form
  const handlereset = () => {
    Swal.fire({
      title: t("areYouSure"),
      text: t("clearCouponDetails"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: primary,
      cancelButtonColor: "#64748b",
      confirmButtonText: t("yesReset"),
      cancelButtonText: t("cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        setcoupan(initialCoupon);
        seterror({});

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
          backPath="/admin/viewcoupan"
          breadcrumbs={[
            { label: t("coupons"), to: "/admin/viewcoupan" },
            { label: t("addCoupon") },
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
              <Typography variant="h4">
                {t("addCoupon")}
              </Typography>

              <Typography variant="body2">
                {t("createCouponDescription")}
              </Typography>
            </Box>
          </Stack>
        </Box>

        <Divider sx={{ mt: 2 }} />

        <Box sx={{ mt: 3 }} component="form" onSubmit={handlsubmit}>
          <Grid container spacing={3}>
            {formfield.map((item) => (
              <Grid size={{ xs: 12, sm: 6 }} key={item.name}>
                {item.type === "Select" ? (
                  <TextField
                    select
                    fullWidth
                    label={t(item.label)}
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
                        {option === "Percentage"
                          ? t("percentage")
                          : t("fixed")}
                      </MenuItem>
                    ))}
                  </TextField>
                ) : item.type === "switch" ? (
                  <FormControlLabel
                    control={
                      <Switch
                        checked={coupan.isActive}
                        onChange={(e) => {
                          setcoupan((prev) => ({
                            ...prev,
                            isActive: e.target.checked,
                          }));
                        }}
                      />
                    }
                    label={t("couponActive")}
                  />
                ) : (
                  <TextField
                    fullWidth
                    name={item.name}
                    label={t(item.label)}
                    placeholder={t(item.placeholder)}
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

          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 2,
              mt: 3,
              flexWrap: "wrap",
            }}
          >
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
              {loading ? t("processing") : t("addCoupon")}
            </Button>
          </Box>
        </Box>
      </Box>
    </AdminDrawer>
  );
}
