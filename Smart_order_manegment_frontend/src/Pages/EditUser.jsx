
import React, { useEffect, useState } from "react";
import Drawers1 from "../Component/Drawers1";
import api from "../axiosInstance";

import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import EditIcon from "@mui/icons-material/Edit";
import Swal from "sweetalert2";
import PageHeader from "../ReuseComponent/PageHeader";

export default function EditUser() {
  const [user, setuser] = useState({
    username: "",
    email: "",
    Phone: "",
    password: "",
  });

  const [confirmpass, setconfirmpass] = useState("");
  const [errors, seterrors] = useState({});
  const [loading, setloading] = useState(false);

  const userId = localStorage.getItem("userId");

  useEffect(() => {
    setuser({
      username: localStorage.getItem("username") || "",
      email: localStorage.getItem("email") || "",
      Phone: localStorage.getItem("numner") || "",
      password: "",
    });
  }, []);

  const validateField = (name, value) => {
    switch (name) {
      case "username":
        if (!value.trim()) {
          return "Username is required";
        }

        if (value.trim().length < 3) {
          return "Username must be at least 3 characters";
        }

        if (!/^[a-zA-Z ]+$/.test(value.trim())) {
          return "Username can contain only letters and spaces";
        }

        return "";

      case "email":
        if (!value.trim()) {
          return "Email is required";
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
          return "Please enter a valid email address";
        }

        return "";

      case "Phone":
        if (!value.trim()) {
          return "Phone number is required";
        }

        if (!/^[6-9][0-9]{9}$/.test(value.trim())) {
          return "Enter a valid Indian mobile number (10 digits starting with 6-9)";
        }

        return "";

      case "password":
        if (!value) {
          return "";
        }

        if (value.length < 8) {
          return "Password must contain at least 8 characters";
        }

        if (!/[A-Z]/.test(value)) {
          return "At least one uppercase letter is required";
        }

        if (!/[a-z]/.test(value)) {
          return "At least one lowercase letter is required";
        }

        if (!/[0-9]/.test(value)) {
          return "At least one number is required";
        }

        if (!/[^A-Za-z0-9]/.test(value)) {
          return "At least one special character is required";
        }

        return "";

      default:
        return "";
    }
  };

  const handleChange = (e) => {
    const { name } = e.target;
    let { value } = e.target;

    // Phone: allow only 10 digits
    if (name === "Phone") {
      value = value.replace(/\D/g, "").slice(0, 10);
    }

    setuser((prev) => ({
      ...prev,
      [name]: value,
    }));

    seterrors((prev) => ({
      ...prev,
      [name]: validateField(name, value),
    }));

    if (name === "password" && confirmpass) {
      seterrors((prev) => ({
        ...prev,
        confirmpass:
          value !== confirmpass ? "Passwords do not match" : "",
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!userId) {
      Swal.fire("Error", "User ID not found. Please login again.", "error");
      return;
    }

    const newErrors = {
      username: validateField("username", user.username),
      email: validateField("email", user.email),
      Phone: validateField("Phone", user.Phone),
      password: validateField("password", user.password),
      confirmpass: "",
    };

    if (user.password && !confirmpass) {
      newErrors.confirmpass = "Confirm password is required";
    } else if (user.password !== confirmpass && confirmpass) {
      newErrors.confirmpass = "Passwords do not match";
    }

    seterrors(newErrors);

    if (Object.values(newErrors).some((error) => error !== "")) {
      return;
    }

    try {
      setloading(true);

      const payload = {
        username: user.username.trim(),
        email: user.email.trim(),
        Phone: user.Phone.trim(),
      };

      if (user.password) {
        payload.password = user.password;
      }

      const res = await api.put(
        `/auth/user/update/${userId}`,
        payload
      );

      const updatedUser = res.data?.data || {};

      localStorage.setItem(
        "username",
        updatedUser.username ?? user.username.trim()
      );

      localStorage.setItem(
        "email",
        updatedUser.email ?? user.email.trim()
      );

      localStorage.setItem(
        "numner",
        updatedUser.Phone ?? user.Phone.trim()
      );

      await Swal.fire({
        title: "Profile Updated!",
        text:
          res.data?.message ||
          "Your profile has been updated successfully.",
        icon: "success",
        confirmButtonColor: "#6366f1",
      });

      setuser((prev) => ({
        ...prev,
        password: "",
      }));

      setconfirmpass("");

      seterrors({});
    } catch (error) {
      Swal.fire(
        "Update Failed",
        error.response?.data?.message || "Something went wrong.",
        "error"
      );
    } finally {
      setloading(false);
    }
  };

  return (
    <Drawers1>
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#f5f7fc",
          pt: { xs: 10, md: 12 },
          px: { xs: 2, sm: 3, md: 4 },
          pb: 6,
        }}
      >
        <PageHeader
          backPath="/home"
          breadcrumbs={[
            { label: "dashboard", path: "/home" },
            { label: "Edit User" },
          ]}
        />

        <Box sx={{ mb: 3 }}>
          <Typography
            variant="h4"
            fontWeight={800}
            color="#111827"
            sx={{ fontSize: { xs: 25, md: 30 } }}
          >
            Edit Profile
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Update your personal information and account details.
          </Typography>
        </Box>

        <Box sx={{ maxWidth: 850, mx: "auto" }}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, sm: 4 },
              borderRadius: 3,
              border: "1px solid #e5e7eb",
              boxShadow: "0 8px 30px rgba(15,23,42,0.05)",
            }}
          >
            <Stack
              direction="row"
              spacing={2}
              alignItems="center"
              sx={{ mb: 4 }}
            >
              <Avatar
                sx={{
                  width: 58,
                  height: 58,
                  bgcolor: "#eef2ff",
                  color: "#6366f1",
                }}
              >
                <EditIcon fontSize="large" />
              </Avatar>

              <Box>
                <Typography fontWeight={700} fontSize={18}>
                  Personal Details
                </Typography>

                <Typography color="text.secondary" fontSize={13}>
                  Manage your profile information
                </Typography>
              </Box>
            </Stack>

            <Box component="form" onSubmit={handleSubmit}>
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Username"
                    name="username"
                    value={user.username}
                    onChange={handleChange}
                    error={Boolean(errors.username)}
                    helperText={errors.username}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Email Address"
                    name="email"
                    type="email"
                    value={user.email}
                    onChange={handleChange}
                    error={Boolean(errors.email)}
                    helperText={errors.email}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Phone Number"
                    name="Phone"
                    type="tel"
                    value={user.Phone}
                    onChange={handleChange}
                    inputProps={{
                      maxLength: 10,
                      inputMode: "numeric",
                    }}
                    error={Boolean(errors.Phone)}
                    helperText={
                      errors.Phone ||
                      "Enter 10 digit Indian mobile number"
                    }
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Typography
                    fontWeight={700}
                    color="#111827"
                    sx={{ mt: 1 }}
                  >
                    Change Password (Optional)
                  </Typography>

                  <Typography
                    color="text.secondary"
                    fontSize={13}
                    sx={{ mb: 2 }}
                  >
                    Leave blank if you do not want to change your password.
                  </Typography>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="New Password"
                    name="password"
                    type="password"
                    value={user.password}
                    onChange={handleChange}
                    error={Boolean(errors.password)}
                    helperText={errors.password}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Confirm New Password"
                    type="password"
                    value={confirmpass}
                    onChange={(e) => {
                      const value = e.target.value;

                      setconfirmpass(value);

                      seterrors((prev) => ({
                        ...prev,
                        confirmpass:
                          value !== user.password
                            ? "Passwords do not match"
                            : "",
                      }));
                    }}
                    error={Boolean(errors.confirmpass)}
                    helperText={errors.confirmpass}
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2}
                    justifyContent="flex-end"
                    sx={{ mt: 2 }}
                  >
                    <Button
                      variant="outlined"
                      color="inherit"
                      onClick={() => window.history.back()}
                      disabled={loading}
                      sx={{
                        borderRadius: 2,
                        px: 4,
                        py: 1.2,
                        textTransform: "none",
                      }}
                    >
                      Cancel
                    </Button>

                    <Button
                      type="submit"
                      variant="contained"
                      disabled={loading}
                      sx={{
                        borderRadius: 2,
                        px: 4,
                        py: 1.2,
                        bgcolor: "#6366f1",
                        textTransform: "none",
                        fontWeight: 700,
                        "&:hover": {
                          bgcolor: "#4f46e5",
                        },
                      }}
                    >
                      {loading ? (
                        <CircularProgress size={23} color="inherit" />
                      ) : (
                        "Update Profile"
                      )}
                    </Button>
                  </Stack>
                </Grid>
              </Grid>
            </Box>
          </Paper>
        </Box>
      </Box>
    </Drawers1>
  );
}
