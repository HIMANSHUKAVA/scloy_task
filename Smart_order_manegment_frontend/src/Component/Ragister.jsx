import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Container from "@mui/material/Container";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import Alert from "@mui/material/Alert";
import Auth from "../ReuseComponent/AuthLanguageDropdown"
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";

import api from "../axiosInstance";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

export default function Ragister() {
  const { t } = useTranslation();

  const [deta, setdeta] = useState({
    username: "",
    email: "",
    password: "",
    Phone: "",
  });

  const [errors, setErrors] = useState({});
  const [showpassword, setshowpassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  // Individual field validation
  const validateField = (name, value) => {
    switch (name) {
      case "username":
        if (!value.trim()) {
          return t("registerUsernameRequired");
        }

        if (value.trim().length < 3) {
          return t("registerUsernameMinLength");
        }

        if (!/^[a-zA-Z ]+$/.test(value.trim())) {
          return t("registerUsernameLettersOnly");
        }

        return "";

      case "email":
        if (!value.trim()) {
          return t("registerEmailRequired");
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
          return t("registerValidEmail");
        }

        return "";

      case "password":
        if (!value) {
          return t("registerPasswordRequired");
        }

        if (value.length < 8) {
          return t("registerPasswordMinLength");
        }

        if (!/[A-Z]/.test(value)) {
          return t("registerPasswordUppercase");
        }

        if (!/[a-z]/.test(value)) {
          return t("registerPasswordLowercase");
        }

        if (!/[0-9]/.test(value)) {
          return t("registerPasswordNumber");
        }

        if (!/[^A-Za-z0-9]/.test(value)) {
          return t("registerPasswordSpecialCharacter");
        }

        return "";

      case "Phone":
        if (!value.trim()) {
          return t("registerPhoneRequired");
        }

        if (!/^[6-9][0-9]{9}$/.test(value.trim())) {
          return t("registerValidIndianPhone");
        }

        return "";

      default:
        return "";
    }
  };

  // Handle input changes
  const handlchaneevent = (e) => {
    const { name } = e.target;
    let { value } = e.target;

    if (name === "Phone") {
      value = value.replace(/\D/g, "").slice(0, 10);
    }

    setdeta((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: validateField(name, value),
    }));

    setError("");
  };

  // Validate all fields
  const validateForm = () => {
    const newErrors = {};

    Object.keys(deta).forEach((key) => {
      newErrors[key] = validateField(key, deta[key]);
    });

    setErrors(newErrors);

    return Object.values(newErrors).every((item) => item === "");
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const payload = {
        username: deta.username.trim(),
        email: deta.email.trim().toLowerCase(),
        password: deta.password,
        phone: deta.Phone.trim(),
      };

      const res = await api.post(`/auth/ragister`, payload);

      localStorage.setItem("role", res.data.data.role);
      localStorage.setItem("username", res.data.data.username);
      localStorage.setItem("email", res.data.data.email);
      localStorage.setItem("userId", res.data.data.id);

      setdeta({
        username: "",
        email: "",
        password: "",
        Phone: "",
      });

      setErrors({});

      Swal.fire({
        text: res.data.message,
        icon: "success",
        title: t("registerSuccessTitle"),
      });

      navigate("/home");
    } catch (er) {
      Swal.fire({
        icon: "error",
        title: t("registerFailedTitle"),
        text: er.response?.data?.message || t("registerFailedMessage"),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "#f4f6fb",
        py: 4,
      }}
    >
      <Auth/>
      <Container maxWidth="sm">
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 5 },
            borderRadius: 4,
            border: "1px solid #e8eaf0",
            boxShadow: "0 12px 40px rgba(0,0,0,0.06)",
          }}
        >
          {/* Heading */}
          <Box sx={{ textAlign: "center", mb: 4 }}>
            <Box
              sx={{
                width: 55,
                height: 55,
                borderRadius: 3,
                bgcolor: "#e8efff",
                color: "#2563eb",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mx: "auto",
                mb: 2,
              }}
            >
              <PersonIcon fontSize="large" />
            </Box>

            <Typography variant="h4" fontWeight={700} color="#172554">
              {t("registerCreateAccount")}
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1 }}>
              {t("registerSubtitle")}
            </Typography>
          </Box>

          {/* Registration Form */}
          <Box component="form" onSubmit={handleSubmit} noValidate>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            {/* Username */}
            <Typography fontWeight={600} sx={{ mb: 1 }}>
              {t("registerUsername")}
            </Typography>

            <TextField
              fullWidth
              name="username"
              placeholder={t("registerEnterName")}
              value={deta.username}
              onChange={handlchaneevent}
              error={Boolean(errors.username)}
              helperText={errors.username}
              required
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon sx={{ color: "#64748b" }} />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{ mb: 2.5 }}
            />

            {/* Email */}
            <Typography fontWeight={600} sx={{ mb: 1 }}>
              {t("registerEmailAddress")}
            </Typography>

            <TextField
              fullWidth
              type="email"
              name="email"
              placeholder={t("registerEnterEmail")}
              value={deta.email}
              onChange={handlchaneevent}
              error={Boolean(errors.email)}
              helperText={errors.email}
              required
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon sx={{ color: "#64748b" }} />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{ mb: 2.5 }}
            />

            {/* Phone */}
            <Typography fontWeight={600} sx={{ mb: 1 }}>
              {t("registerPhoneNumber")}
            </Typography>

            <TextField
              fullWidth
              type="tel"
              name="Phone"
              placeholder={t("registerEnterPhone")}
              value={deta.Phone}
              onChange={handlchaneevent}
              error={Boolean(errors.Phone)}
              helperText={
                errors.Phone || t("registerPhoneHint")
              }
              required
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon sx={{ color: "#64748b" }} />
                    </InputAdornment>
                  ),
                },
                htmlInput: {
                  maxLength: 10,
                  inputMode: "numeric",
                },
              }}
              sx={{ mb: 2.5 }}
            />

            {/* Password */}
            <Typography fontWeight={600} sx={{ mb: 1 }}>
              {t("registerPassword")}
            </Typography>

            <TextField
              fullWidth
              type={showpassword ? "text" : "password"}
              name="password"
              placeholder={t("registerEnterPassword")}
              value={deta.password}
              onChange={handlchaneevent}
              error={Boolean(errors.password)}
              helperText={
                errors.password || t("registerPasswordHint")
              }
              required
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon sx={{ color: "#64748b" }} />
                    </InputAdornment>
                  ),

                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        type="button"
                        onClick={() => setshowpassword(!showpassword)}
                        edge="end"
                        aria-label={t("registerTogglePasswordVisibility")}
                      >
                        {showpassword ? (
                          <VisibilityOffIcon />
                        ) : (
                          <VisibilityIcon />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
              sx={{ mb: 3 }}
            />

            {/* Submit Button */}
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading}
              sx={{
                py: 1.5,
                borderRadius: 2,
                textTransform: "none",
                fontSize: "16px",
                fontWeight: 600,
                bgcolor: "#2563eb",
                "&:hover": {
                  bgcolor: "#1d4ed8",
                },
              }}
            >
              {loading
                ? t("registerRegistering")
                : t("registerCreateAccount")}
            </Button>
          </Box>

          {/* Login Link */}
          <Typography
            color="text.secondary"
            sx={{ mt: 3, textAlign: "center" }}
          >
            {t("registerAlreadyHaveAccount")}{" "}
            <Box
              component={Link}
              to="/"
              sx={{
                color: "#2563eb",
                fontWeight: 600,
                textDecoration: "none",
                "&:hover": {
                  textDecoration: "underline",
                },
              }}
            >
              {t("registerLoginNow")}
            </Box>
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
}