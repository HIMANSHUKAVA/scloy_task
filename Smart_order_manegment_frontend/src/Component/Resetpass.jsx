import Typography from "@mui/material/Typography";
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Swal from "sweetalert2";
import axios from "axios";
export default function Resetpass() {
  const [password, setpassword] = useState("");
  const [confirmpass, setconfirmpass] = useState("");
  const [loading, setloading] = useState(false);
  const [showpassword, setshowpassword] = useState(false);
  const [showconfirmpassword, setshowconfirmpassword] = useState(false);
  const api_url = import.meta.env.VITE_API_URL;

  const location = useLocation();
  const navigate = useNavigate();

  const resttoken = location.state?.resettoken;

  const handlsubmit = (e) => {
    e.preventDefault();

    if (!password) {
      Swal.fire({
        icon: "warning",
        title: "Password Required",
        text: "Please enter your new password.",
      });
      return;
    }

    if (password.length < 8) {
      Swal.fire({
        icon: "warning",
        title: "Invalid Password",
        text: "Password must contain at least 8 characters.",
      });
      return;
    }

    if (!/[A-Z]/.test(password)) {
      Swal.fire({
        icon: "warning",
        title: "Invalid Password",
        text: "At least one uppercase letter is required.",
      });
      return;
    }

    if (!/[a-z]/.test(password)) {
      Swal.fire({
        icon: "warning",
        title: "Invalid Password",
        text: "At least one lowercase letter is required.",
      });
      return;
    }

    if (!/[0-9]/.test(password)) {
      Swal.fire({
        icon: "warning",
        title: "Invalid Password",
        text: "At least one number is required.",
      });
      return;
    }

    if (!/[^A-Za-z0-9]/.test(password)) {
      Swal.fire({
        icon: "warning",
        title: "Invalid Password",
        text: "At least one special character is required.",
      });
      return;
    }

    if (!confirmpass) {
      Swal.fire({
        icon: "warning",
        title: "Confirm Password Required",
        text: "Please confirm your new password.",
      });
      return;
    }

    if (password !== confirmpass) {
      Swal.fire({
        icon: "error",
        title: "Password Mismatch",
        text: "Password and confirm password do not match.",
      });
      return;
    }

    if (!resttoken) {
      Swal.fire({
        icon: "error",
        title: "Invalid Session",
        text: "Please verify your OTP again.",
      });
      return;
    }

    setloading(true);

    axios
      .post(`${api_url}/editauth/reset-password`, {
        resettoken: resttoken,
        newpass: password,
        confirmpass: confirmpass,
      })
      .then((res) => {
        Swal.fire({
          icon: "success",
          title: "Password Reset Successfully",
          text:
            res.data.message || "Your password has been updated successfully.",
          confirmButtonColor: "#2563eb",
        }).then(() => {
          navigate("/login");
        });
      })
      .catch((er) => {
        Swal.fire({
          icon: "error",
          title: "Password Reset Failed",
          text:
            er.response?.data?.message ||
            "Something went wrong. Please try again.",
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
              Reset Password
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1 }}>
              Create a new password for your account
            </Typography>
          </Box>

          <Box component="form" onSubmit={handlsubmit} noValidate>
            <Typography fontWeight={600} color="#334155" sx={{ mb: 1 }}>
              New Password
            </Typography>

            <TextField
              fullWidth
              type={showpassword ? "text" : "password"}
              placeholder="Enter new password"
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
                      >
                        {showpassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            <Typography fontWeight={600} color="#334155" sx={{ mb: 1 }}>
              Confirm Password
            </Typography>

            <TextField
              fullWidth
              type={showconfirmpassword ? "text" : "password"}
              placeholder="Confirm new password"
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
              {loading ? "Processing..." : "Reset Password"}
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
