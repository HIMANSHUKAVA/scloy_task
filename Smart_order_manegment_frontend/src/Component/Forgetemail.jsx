import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import React, { useState } from "react";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import EmailIcon from "@mui/icons-material/Email";
import Button from "@mui/material/Button";
import Swal from "sweetalert2";
import api from "../axiosInstance";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Auth from "../ReuseComponent/AuthLanguageDropdown"
export default function Forgetemail() {
  const { t } = useTranslation();

  const [email, setemail] = useState("");
  const [loading, setloading] = useState(false);

  const handlchnageemail = (e) => {
    setemail(e.target.value);
  };

  const navigate = useNavigate();

  const handlsubmit = (e) => {
    e.preventDefault();

    if (!email) {
      Swal.fire({
        icon: "warning",
        title: t("forgotEmailRequired"),
        text: t("forgotEnterEmail"),
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      Swal.fire({
        icon: "error",
        title: t("forgotInvalidEmail"),
        text: t("forgotEnterValidEmail"),
      });
      setemail("");
      return;
    }

    setloading(true);

    api
      .post(`/editauth/forgot-password`, { email })
      .then((res) => {
        Swal.fire({
          icon: "success",
          title: t("forgotOtpSent"),
          text: res.data.message || t("forgotOtpSentMessage"),
          confirmButtonColor: "#2563eb",
        });

        navigate(`/otp/${encodeURIComponent(email)}`);
      })
      .catch((er) => {
        Swal.fire({
          icon: "error",
          title: t("forgotFailed"),
          text:
            er.response?.data?.message || t("somethingWentWrong"),
          confirmButtonColor: "#2563eb",
        });
      })
      .finally(() => {
        setloading(false);
      });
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
              <LockOutlinedIcon fontSize="large" />
            </Box>

            <Typography variant="h4" fontWeight={700} color="#172554">
              {t("forgotPasswordTitle")}
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1 }}>
              {t("forgotPasswordSubtitle")}
            </Typography>
          </Box>

          <Box component="form" onSubmit={handlsubmit} noValidate>
            <TextField
              fullWidth
              type="email"
              name="email"
              placeholder={t("forgotEmailPlaceholder")}
              value={email}
              onChange={handlchnageemail}
              required
              sx={{ mb: 2.5 }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon sx={{ color: "#64748b", fontSize: 22 }} />
                    </InputAdornment>
                  ),
                },
              }}
            />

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
              {loading ? t("forgotSendingOtp") : t("submit")}
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}