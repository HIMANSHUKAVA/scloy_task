import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import Auth from "../ReuseComponent/AuthLanguageDropdown"
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";

import Swal from "sweetalert2";
import api from "../axiosInstance";

export default function Resetpass() {
  const { t } = useTranslation();

  const [password, setpassword] = useState("");
  const [confirmpass, setconfirmpass] = useState("");
  const [loading, setloading] = useState(false);
  const [showpassword, setshowpassword] = useState(false);
  const [showconfirmpassword, setshowconfirmpassword] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const resttoken = location.state?.resettoken;

  const handlsubmit = (e) => {
    e.preventDefault();

    if (!password) {
      Swal.fire({
        icon: "warning",
        title: t("registerPasswordRequired"),
        text: t("registerPasswordRequired"),
      });
      return;
    }

    if (password.length < 8) {
      Swal.fire({
        icon: "warning",
        title: t("resetInvalidPasswordTitle"),
        text: t("registerPasswordMinLength"),
      });
      return;
    }

    if (!/[A-Z]/.test(password)) {
      Swal.fire({
        icon: "warning",
        title: t("resetInvalidPasswordTitle"),
        text: t("registerPasswordUppercase"),
      });
      return;
    }

    if (!/[a-z]/.test(password)) {
      Swal.fire({
        icon: "warning",
        title: t("resetInvalidPasswordTitle"),
        text: t("registerPasswordLowercase"),
      });
      return;
    }

    if (!/[0-9]/.test(password)) {
      Swal.fire({
        icon: "warning",
        title: t("resetInvalidPasswordTitle"),
        text: t("registerPasswordNumber"),
      });
      return;
    }

    if (!/[^A-Za-z0-9]/.test(password)) {
      Swal.fire({
        icon: "warning",
        title: t("resetInvalidPasswordTitle"),
        text: t("registerPasswordSpecialCharacter"),
      });
      return;
    }

    if (!confirmpass) {
      Swal.fire({
        icon: "warning",
        title: t("resetConfirmPasswordRequired"),
        text: t("resetEnterConfirmPassword"),
      });
      return;
    }

    if (password !== confirmpass) {
      Swal.fire({
        icon: "error",
        title: t("resetPasswordMismatch"),
        text: t("resetPasswordMismatchMessage"),
      });
      return;
    }

    if (!resttoken) {
      Swal.fire({
        icon: "error",
        title: t("resetInvalidSession"),
        text: t("resetVerifyOtpAgain"),
      });
      return;
    }

    setloading(true);

    api
      .post(`/editauth/reset-password`, {
        resettoken: resttoken,
        newpass: password,
        confirmpass: confirmpass,
      })
      .then((res) => {
        Swal.fire({
          icon: "success",
          title: t("resetSuccessTitle"),
          text: res.data.message || t("resetSuccessMessage"),
          confirmButtonColor: "#2563eb",
        }).then(() => {
          navigate("/login");
        });
      })
      .catch((er) => {
        Swal.fire({
          icon: "error",
          title: t("resetFailedTitle"),
          text: er.response?.data?.message || t("somethingWentWrong"),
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
              {t("resetPasswordTitle")}
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1 }}>
              {t("resetPasswordSubtitle")}
            </Typography>
          </Box>

          <Box component="form" onSubmit={handlsubmit} noValidate>
            <Typography fontWeight={600} color="#334155" sx={{ mb: 1 }}>
              {t("resetNewPassword")}
            </Typography>

            <TextField
              fullWidth
              type={showpassword ? "text" : "password"}
              placeholder={t("resetEnterNewPassword")}
              value={password}
              onChange={(e) => setpassword(e.target.value)}
              sx={{ mb: 3 }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon sx={{ color: "#64748b" }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setshowpassword(!showpassword)}
                        edge="end"
                        aria-label={t("registerTogglePasswordVisibility")}
                      >
                        {showpassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            <Typography fontWeight={600} color="#334155" sx={{ mb: 1 }}>
              {t("resetConfirmPassword")}
            </Typography>

            <TextField
              fullWidth
              type={showconfirmpassword ? "text" : "password"}
              placeholder={t("resetConfirmNewPassword")}
              value={confirmpass}
              onChange={(e) => setconfirmpass(e.target.value)}
              sx={{ mb: 3 }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon sx={{ color: "#64748b" }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() =>
                          setshowconfirmpassword(!showconfirmpassword)
                        }
                        edge="end"
                        aria-label={t("registerTogglePasswordVisibility")}
                      >
                        {showconfirmpassword ? (
                          <VisibilityOff />
                        ) : (
                          <Visibility />
                        )}
                      </IconButton>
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
              {loading ? t("resetProcessing") : t("resetButton")}
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}