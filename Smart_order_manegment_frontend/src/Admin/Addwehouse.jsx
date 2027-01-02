import React, { useState, useCallback, useMemo } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useTranslation } from "react-i18next";

import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import InputAdornment from "@mui/material/InputAdornment";
import Divider from "@mui/material/Divider";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import CircularProgress from "@mui/material/CircularProgress";

import {
  Warehouse,
  MapPin,
  UserRound,
  Phone,
  Hash,
  Save,
  RotateCcw,
  Building2,
  CheckCircle2,
} from "lucide-react";

import AdminDrawer from "./AdminDrawer";
import PageHeader from "../ReuseComponent/PageHeader";
import api from "../axiosInstance";

// INITIAL FORM
const initialForm = {
  warehouseName: "",
  warehouseCode: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  contactPerson: "",
  contactNumber: "",
  status: "Active",
};

// COMMON FIELD STYLE
const fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px",
    backgroundColor: "#fff",
    minHeight: 52,

    "& fieldset": {
      borderColor: "#e2e8f0",
    },

    "&:hover fieldset": {
      borderColor: "#a5b4fc",
    },

    "&.Mui-focused fieldset": {
      borderColor: "#4f46e5",
      borderWidth: "1.5px",
    },
  },

  "& .MuiInputLabel-root.Mui-focused": {
    color: "#4f46e5",
  },

  "& .MuiFormHelperText-root": {
    marginLeft: "4px",
    minHeight: "18px",
  },
};

// SECTION HEADING
const SectionHeading = React.memo(({ icon: Icon, title, subtitle }) => (
  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2.5 }}>
    <Box
      sx={{
        width: 42,
        height: 42,
        borderRadius: "11px",
        bgcolor: "#eef2ff",
        color: "#4f46e5",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <Icon size={21} />
    </Box>

    <Box>
      <Typography fontWeight={700} fontSize="15px" color="#1e293b">
        {title}
      </Typography>

      <Typography fontSize="12px" color="#94a3b8" mt={0.3}>
        {subtitle}
      </Typography>
    </Box>
  </Stack>
));

// REUSABLE TEXT FIELD
const Field = React.memo(
  ({
    name,
    label,
    placeholder,
    icon: Icon,
    htmlInputProps,
    multiline = false,
    minRows,
    value,
    error,
    onChange,
  }) => (
    <TextField
      fullWidth
      required
      name={name}
      label={label}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      error={Boolean(error)}
      helperText={error || " "}
      multiline={multiline}
      minRows={minRows}
      sx={fieldSx}
      slotProps={{
        input: {
          startAdornment: Icon ? (
            <InputAdornment position="start">
              <Icon size={17} color="#94a3b8" />
            </InputAdornment>
          ) : undefined,
        },
        htmlInput: htmlInputProps,
      }}
    />
  ),
);

export default function Addwehouse() {
  const { t } = useTranslation();

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // VALIDATION
  const validateForm = useCallback(() => {
    const newErrors = {};

    const nameRegex = /^[\p{L}\s.'-]+$/u;
    const codeRegex = /^[A-Z0-9_-]{2,20}$/;

    if (!form.warehouseName.trim()) {
      newErrors.warehouseName = t("warehouseNameRequired");
    } else if (form.warehouseName.trim().length < 2) {
      newErrors.warehouseName = t("warehouseNameLength");
    }

    if (!form.warehouseCode.trim()) {
      newErrors.warehouseCode = t("warehouseCodeRequired");
    } else if (!codeRegex.test(form.warehouseCode.trim())) {
      newErrors.warehouseCode = t("warehouseCodeInvalid");
    }

    if (!form.address.trim()) {
      newErrors.address = t("warehouseAddressRequired");
    } else if (form.address.trim().length < 5) {
      newErrors.address = t("warehouseAddressLength");
    }

    if (!form.city.trim()) {
      newErrors.city = t("warehouseCityRequired");
    } else if (!nameRegex.test(form.city.trim())) {
      newErrors.city = t("warehouseCityInvalid");
    }

    if (!form.state.trim()) {
      newErrors.state = t("warehouseStateRequired");
    } else if (!nameRegex.test(form.state.trim())) {
      newErrors.state = t("warehouseStateInvalid");
    }

    if (!/^\d{6}$/.test(form.pincode)) {
      newErrors.pincode = t("warehouseInvalidPincode");
    }

    if (!form.contactPerson.trim()) {
      newErrors.contactPerson = t("warehouseContactPersonRequired");
    } else if (!nameRegex.test(form.contactPerson.trim())) {
      newErrors.contactPerson = t("warehouseContactPersonInvalid");
    }

    if (!/^[6-9]\d{9}$/.test(form.contactNumber)) {
      newErrors.contactNumber = t("warehouseInvalidContactNumber");
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }, [form, t]);

  // INPUT CHANGE
  const handleChange = useCallback((event) => {
    const { name, value } = event.target;

    let updatedValue = value;

    if (name === "warehouseCode") {
      updatedValue = value.toUpperCase().replace(/\s/g, "");
    }

    if (name === "pincode") {
      updatedValue = value.replace(/\D/g, "").slice(0, 6);
    }

    if (name === "contactNumber") {
      updatedValue = value.replace(/\D/g, "").slice(0, 10);
    }

    setForm((prev) => ({
      ...prev,
      [name]: updatedValue,
    }));

    setErrors((prev) => {
      if (!prev[name]) return prev;

      return {
        ...prev,
        [name]: "",
      };
    });
  }, []);

  // RESET FORM
  const handleReset = useCallback(() => {
    setForm(initialForm);
    setErrors({});
  }, []);

  // SUBMIT FORM
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    if (!validateForm()) {
      Swal.fire({
        icon: "warning",
        title: t("warehouseValidationError"),
        text: t("warehouseCheckFields"),
      });

      return;
    }

    const payload = {
      ...form,
      warehouseName: form.warehouseName.trim(),
      warehouseCode: form.warehouseCode.trim().toUpperCase(),
      address: form.address.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      contactPerson: form.contactPerson.trim(),
    };

    try {
      setLoading(true);

      const response = await api.post(`/wp/warehouse/add`, payload);
      if (response.data?.success === false) {
        throw new Error(response.data.message || t("warehouseAddFailed"));
      }

      await Swal.fire({
        icon: "success",
        title: t("warehouseAddedSuccess"),
        text: response.data?.message || "",
        timer: 1800,
        showConfirmButton: false,
      });

      handleReset();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: t("warehouseAddFailed"),
        text:
          error.response?.data?.message ||
          error.message ||
          t("warehouseSomethingWentWrong"),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        width: "100%",
        bgcolor: "#f5f7fb",
      }}
    >
      <AdminDrawer />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          width: 0,
          mt:6,
          boxSizing: "border-box",
          p: {
            xs: 2,
            sm: 3,
            md: 3.5,
          },
        }}
      >
        {/* PAGE HEADER */}
        <Box sx={{ mb: 3 }}>
          <PageHeader
            title={t("addWarehouseTitle")}
            subtitle={t("addWarehouseDescription")}
            backPath="/admin/viewwerhouse"
            breadcrumbs={[
              {
                label: t("dashboard"),
                path: "/admin/home",
              },

              {
                label : t("viewwerohour"),
                path : "/admin/viewwerhouse"
                
              },
              {
                label: t("addWarehouseTitle"),
              },
            ]}
          />
        </Box>

        {/* FORM CARD */}
        <Paper
          elevation={0}
          sx={{
            width: "100%",
            maxWidth: 1050,
            mx: "auto",
            border: "1px solid #e8edf5",
            borderRadius: "16px",
            overflow: "hidden",
            bgcolor: "#fff",
          }}
        >
          {/* CARD HEADER */}
          <Box
            sx={{
              px: { xs: 2.5, sm: 3.5 },
              py: 2.5,
              borderBottom: "1px solid #edf0f5",
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Box
                sx={{
                  width: 45,
                  height: 45,
                  borderRadius: "12px",
                  bgcolor: "#4f46e5",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Warehouse size={23} />
              </Box>

              <Box>
                <Typography fontWeight={750} color="#0f172a" fontSize="15px">
                  {t("warehouseBasicInformation")}
                </Typography>

                <Typography fontSize="12px" color="#94a3b8" mt={0.3}>
                  {t("warehouseFormSubtitle")}
                </Typography>
              </Box>

              <Box sx={{ flexGrow: 1 }} />

              <Chip
                icon={<CheckCircle2 size={15} />}
                label={t("warehouseNewEntry")}
                sx={{
                  display: { xs: "none", sm: "flex" },
                  bgcolor: "#eef2ff",
                  color: "#4f46e5",
                  fontWeight: 600,
                  borderRadius: "8px",
                }}
              />
            </Stack>
          </Box>

          {/* FORM BODY */}
          <Box
            component="form"
            onSubmit={handleSubmit}
            noValidate
            sx={{
              p: {
                xs: 2.5,
                sm: 3.5,
                md: 4,
              },
            }}
          >
            {/* WAREHOUSE INFORMATION */}
            <SectionHeading
              icon={Building2}
              title={t("warehouseInformation")}
              subtitle={t("warehouseInformationSubtitle")}
            />

            <Grid container columnSpacing={2.5} rowSpacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Field
                  name="warehouseName"
                  label={t("warehouseName")}
                  placeholder={t("warehouseNamePlaceholder")}
                  value={form.warehouseName}
                  error={errors.warehouseName}
                  onChange={handleChange}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Field
                  name="warehouseCode"
                  label={t("warehouseCode")}
                  placeholder="WH001"
                  icon={Hash}
                  value={form.warehouseCode}
                  error={errors.warehouseCode}
                  onChange={handleChange}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Field
                  name="address"
                  label={t("warehouseAddress")}
                  placeholder={t("warehouseAddressPlaceholder")}
                  icon={MapPin}
                  multiline
                  minRows={2}
                  value={form.address}
                  error={errors.address}
                  onChange={handleChange}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Field
                  name="city"
                  label={t("warehouseCity")}
                  placeholder={t("warehouseCityPlaceholder")}
                  value={form.city}
                  error={errors.city}
                  onChange={handleChange}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Field
                  name="state"
                  label={t("warehouseState")}
                  placeholder={t("warehouseStatePlaceholder")}
                  value={form.state}
                  error={errors.state}
                  onChange={handleChange}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Field
                  name="pincode"
                  label={t("warehousePincode")}
                  placeholder="360001"
                  htmlInputProps={{
                    maxLength: 6,
                    inputMode: "numeric",
                  }}
                  value={form.pincode}
                  error={errors.pincode}
                  onChange={handleChange}
                />
              </Grid>
            </Grid>

            <Divider
              sx={{
                my: 3.5,
                borderColor: "#edf0f5",
              }}
            />

            {/* CONTACT INFORMATION */}
            <SectionHeading
              icon={UserRound}
              title={t("warehouseContactInformation")}
              subtitle={t("warehouseContactSubtitle")}
            />

            <Grid container columnSpacing={2.5} rowSpacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Field
                  name="contactPerson"
                  label={t("warehouseContactPerson")}
                  placeholder={t("warehouseContactPersonPlaceholder")}
                  icon={UserRound}
                  value={form.contactPerson}
                  error={errors.contactPerson}
                  onChange={handleChange}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Field
                  name="contactNumber"
                  label={t("warehouseContactNumber")}
                  placeholder="9876543210"
                  icon={Phone}
                  htmlInputProps={{
                    maxLength: 10,
                    inputMode: "numeric",
                  }}
                  value={form.contactNumber}
                  error={errors.contactNumber}
                  onChange={handleChange}
                />
              </Grid>
            </Grid>

            <Divider
              sx={{
                my: 3.5,
                borderColor: "#edf0f5",
              }}
            />

            {/* WAREHOUSE STATUS */}
            <SectionHeading
              icon={CheckCircle2}
              title={t("warehouseStatus")}
              subtitle={t("warehouseStatusSubtitle")}
            />

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  fullWidth
                  label={t("warehouseStatus")}
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  sx={fieldSx}
                >
                  <MenuItem value="Active">{t("warehouseActive")}</MenuItem>

                  <MenuItem value="Inactive">{t("warehouseInactive")}</MenuItem>
                </TextField>
              </Grid>
            </Grid>

            {/* ACTION BUTTONS */}
            <Box
              sx={{
                mt: 3.5,
                pt: 3,
                borderTop: "1px solid #edf0f5",
                display: "flex",
                justifyContent: "flex-end",
                flexWrap: "wrap",
                gap: 1.5,
              }}
            >
              <Button
                type="button"
                variant="outlined"
                disabled={loading}
                onClick={handleReset}
                startIcon={<RotateCcw size={17} />}
                sx={{
                  px: 2.5,
                  py: 1.2,
                  borderRadius: "9px",
                  textTransform: "none",
                  fontWeight: 650,
                  color: "#475569",
                  borderColor: "#cbd5e1",
                  "&:hover": {
                    borderColor: "#64748b",
                    bgcolor: "#f8fafc",
                  },
                }}
              >
                {t("warehouseReset")}
              </Button>

              <Button
                type="submit"
                variant="contained"
                disabled={loading}
                startIcon={
                  loading ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <Save size={17} />
                  )
                }
                sx={{
                  px: 3,
                  py: 1.2,
                  borderRadius: "9px",
                  textTransform: "none",
                  fontWeight: 700,
                  bgcolor: "#4f46e5",
                  boxShadow: "0 4px 12px rgba(79,70,229,0.2)",
                  "&:hover": {
                    bgcolor: "#4338ca",
                    boxShadow: "0 5px 15px rgba(79,70,229,0.3)",
                  },
                }}
              >
                {loading ? t("warehouseSaving") : t("warehouseSave")}
              </Button>
            </Box>
          </Box>
        </Paper>


      </Box>
    </Box>
  );
}
