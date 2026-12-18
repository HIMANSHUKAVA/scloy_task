
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import React, { useRef, useState } from "react";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import TextField from "@mui/material/TextField";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";

export default function Otp() {
  const [otp, setotp] = useState(["", "", "", "", "", ""]);
  const [loading, setloading] = useState(false);
  const [resendloading, setresendloading] = useState(false);

  const inputRefs = useRef([]);

  const { email } = useParams();

  const api_url = import.meta.env.VITE_API_URL;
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
        title: "Invalid OTP",
        text: "Please enter the complete 6-digit OTP.",
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    try {
      setloading(true);

      const res = await axios.post(
        `${api_url}/editauth/verify-otp`,
        {
          email: email,
          otp: finalotp,
        }
      );

      await Swal.fire({
        icon: "success",
        title: "OTP Verified",
        text: res.data.message || "OTP verified successfully.",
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
        title: "Verification Failed",
        text:
          er.response?.data?.message ||
          "Invalid OTP. Please try again.",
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

      const res = await axios.post(
        `${api_url}/editauth/forgot-password`,
        {
          email: email,
        }
      );

      setotp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();

      Swal.fire({
        icon: "success",
        title: "OTP Resent",
        text: res.data.message || "New OTP sent successfully.",
        confirmButtonColor: "#2563eb",
      });

    } catch (er) {
      Swal.fire({
        icon: "error",
        title: "Resend Failed",
        text:
          er.response?.data?.message ||
          "Unable to resend OTP. Please try again.",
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
              OTP Verification
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1 }}>
              Enter the valid OTP to update your password.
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
                  maxLength: 1,
                  inputMode: "numeric",
                  style: {
                    textAlign: "center",
                    fontSize: "22px",
                    fontWeight: 600,
                    padding: "12px 0",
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
            {loading ? "Verifying..." : "Verify OTP"}
          </Button>

          {/* Resend OTP */}
          <Box sx={{ textAlign: "center", mt: 3 }}>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 1 }}
            >
              Didn't receive the OTP?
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
              {resendloading ? "Sending..." : "Resend OTP"}
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
