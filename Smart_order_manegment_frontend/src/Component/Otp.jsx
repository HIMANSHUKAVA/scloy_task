import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import React, { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import TextField from "@mui/material/TextField";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import Auth from "../ReuseComponent/AuthLanguageDropdown"
import api from "../axiosInstance";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";

export default function Otp() {
  const { t } = useTranslation();

  const [otp, setotp] = useState(["", "", "", "", "", ""]);
  const [loading, setloading] = useState(false);
  const [resendloading, setresendloading] = useState(false);

  const inputRefs = useRef([]);

  const { email } = useParams();

  const navigate = useNavigate();

  // OTP Input Change
  const handlchangeotp = (index, value) => {
    if (!/^[0-9]?$/.test(value)) return;

    const updateotp = [...otp];
    updateotp[index] = value;

    setotp(updateotp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Backspace Handling
  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === "Enter") {
      handlsubmit();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();

    const pastedValue = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pastedValue) return;

    const updatedOtp = ["", "", "", "", "", ""];

    pastedValue.split("").forEach((digit, index) => {
      updatedOtp[index] = digit;
    });

    setotp(updatedOtp);

    inputRefs.current[Math.min(pastedValue.length, 5)]?.focus();
  };

  // Verify OTP API
  const handlsubmit = async () => {
    const finalotp = otp.join("");

    if (finalotp.length !== 6) {
      Swal.fire({
        icon: "warning",
        title: t("otpInvalidTitle"),
        text: t("otpCompleteSixDigits"),
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    try {
      setloading(true);

      const res = await api.post(`/editauth/verify-otp`, {
        email: email,
        otp: finalotp,
      });

      await Swal.fire({
        icon: "success",
        title: t("otpVerifiedTitle"),
        text: res.data.message || t("otpVerifiedSuccessfully"),
        confirmButtonColor: "#2563eb",
      });

      navigate("/reset/pass", {
        state: {
          resettoken: res.data.resetToken,
        },
      });
    } catch (er) {
      Swal.fire({
        icon: "error",
        title: t("otpVerificationFailed"),
        text:
          er.response?.data?.message || t("otpInvalidTryAgain"),
        confirmButtonColor: "#2563eb",
      });
    } finally {
      setloading(false);
    }
  };

  // Resend OTP API
  const handleresendotp = async () => {
    try {
      setresendloading(true);

      const res = await api.post(`/editauth/forgot-password`, {
        email: email,
      });

      setotp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();

      Swal.fire({
        icon: "success",
        title: t("otpResentTitle"),
        text: res.data.message || t("otpNewSentSuccessfully"),
        confirmButtonColor: "#2563eb",
      });
    } catch (er) {
      Swal.fire({
        icon: "error",
        title: t("otpResendFailed"),
        text:
          er.response?.data?.message || t("otpUnableToResend"),
        confirmButtonColor: "#2563eb",
      });
    } finally {
      setresendloading(false);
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
              <LockOutlinedIcon fontSize="large" />
            </Box>

            <Typography variant="h4" fontWeight={700} color="#172554">
              {t("otpVerificationTitle")}
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1 }}>
              {t("otpVerificationSubtitle")}
            </Typography>
          </Box>

          {/* OTP Inputs */}
          <Stack
            direction="row"
            spacing={1.5}
            sx={{
              mb: 3,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {otp.map((digit, index) => (
              <TextField
                key={index}
                inputRef={(el) => (inputRefs.current[index] = el)}
                value={digit}
                onChange={(e) =>
                  handlchangeotp(index, e.target.value)
                }
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                slotProps={{
                  htmlInput: {
                    maxLength: 1,
                    inputMode: "numeric",
                    style: {
                      textAlign: "center",
                      fontSize: "22px",
                      fontWeight: 600,
                      padding: "12px 0",
                    },
                  },
                }}
                sx={{
                  width: 48,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                  },
                }}
              />
            ))}
          </Stack>

          {/* Verify Button */}
          <Button
            type="button"
            fullWidth
            variant="contained"
            onClick={handlsubmit}
            disabled={loading || resendloading}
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
            {loading ? t("otpVerifying") : t("otpVerifyButton")}
          </Button>

          {/* Resend OTP */}
          <Box sx={{ textAlign: "center", mt: 3 }}>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 1 }}
            >
              {t("otpNotReceived")}
            </Typography>

            <Button
              variant="text"
              onClick={handleresendotp}
              disabled={resendloading || loading}
              sx={{
                textTransform: "none",
                fontWeight: 600,
                color: "#2563eb",
              }}
            >
              {resendloading ? t("otpSending") : t("otpResendButton")}
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}