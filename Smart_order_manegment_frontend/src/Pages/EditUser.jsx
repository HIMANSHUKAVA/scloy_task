import React, { useEffect, useState } from "react";
import Drawers1 from "../Component/Drawers1";
import api from "../axiosInstance";
import { useTranslation } from "react-i18next";

import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";

import EditIcon from "@mui/icons-material/Edit";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

import Swal from "sweetalert2";
import PageHeader from "../ReuseComponent/PageHeader";

export default function EditUser() {
  const { t } = useTranslation();

  const [user, setUser] = useState({
    username: "",
    email: "",
    Phone: "",
    password: "",
  });

  const [confirmPass, setConfirmPass] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Fetch logged-in user's latest profile
  useEffect(() => {
    let active = true;

    const fetchUser = async () => {
      try {
        setFetching(true);

        const res = await api.get("/auth/user/profile");

        if (!active) return;

        setUser({
          Id: res.data.data._id,
          username: res.data.data.username || "",
          email: res.data.data.email || "",
          Phone: res.data.data.Phone || "",
          password: "",
        });
      } catch (error) {
        if (!active) return;

        Swal.fire({
          title: t("unableLoadProfile"),
          text:
            error.response?.data?.message || t("loginAndTryAgain"),
          icon: "error",
          confirmButtonColor: "#6366f1",
        });
      } finally {
        if (active) {
          setFetching(false);
        }
      }
    };

    fetchUser();

    return () => {
      active = false;
    };
  }, [t]);

  // Field validation
  const validateField = (name, value) => {
    switch (name) {
      case "username":
        if (!value.trim()) {
          return t("usernameRequired");
        }

        if (value.trim().length < 3) {
          return t("usernameMinLength");
        }

        if (!/^[a-zA-Z ]+$/.test(value.trim())) {
          return t("usernameLettersOnly");
        }

        return "";

      case "email":
        if (!value.trim()) {
          return t("emailRequired");
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
          return t("validEmailAddress");
        }

        return "";

      case "Phone":
        if (!value.trim()) {
          return t("phoneRequired");
        }

        if (!/^[6-9][0-9]{9}$/.test(value.trim())) {
          return t("validIndianMobile");
        }

        return "";

      case "password":
        if (!value) return "";

        if (value.length < 8) {
          return t("passwordMinLength");
        }

        if (!/[A-Z]/.test(value)) {
          return t("passwordUppercase");
        }

        if (!/[a-z]/.test(value)) {
          return t("passwordLowercase");
        }

        if (!/[0-9]/.test(value)) {
          return t("passwordNumber");
        }

        if (!/[^A-Za-z0-9]/.test(value)) {
          return t("passwordSpecial");
        }

        return "";

      default:
        return "";
    }
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name } = e.target;
    let { value } = e.target;

    if (name === "Phone") {
      value = value.replace(/\D/g, "").slice(0, 10);
    }

    setUser((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: validateField(name, value),
    }));

    if (name === "password") {
      setErrors((prev) => ({
        ...prev,
        confirmpass:
          confirmPass && value !== confirmPass
            ? t("passwordMismatch")
            : "",
      }));
    }
  };

  // Submit profile update
  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {
      username: validateField("username", user.username),
      email: validateField("email", user.email),
      Phone: validateField("Phone", user.Phone),
      password: validateField("password", user.password),
      confirmpass: "",
    };

    if (user.password && !confirmPass) {
      newErrors.confirmpass = t("confirmPasswordRequired");
    } else if (user.password !== confirmPass) {
      newErrors.confirmpass = t("passwordMismatch");
    }

    setErrors(newErrors);

    if (Object.values(newErrors).some((error) => error !== "")) {
      return;
    }

    try {
      setLoading(true);

      const payload = {
        username: user.username.trim(),
        email: user.email.trim(),
        phone: user.Phone.trim(),
      };

      if (user.password) {
        payload.password = user.password;
      }

      const res = await api.put(`/auth/user/update/${user.Id}`, payload);

      const updatedUser = res.data?.data || {};

      setUser((prev) => ({
        ...prev,
        username: updatedUser.username ?? payload.username,
        email: updatedUser.email ?? payload.email,
        Phone: updatedUser.Phone ?? payload.phone,
        password: "",
      }));

      setConfirmPass("");
      setShowPassword(false);
      setShowConfirmPassword(false);
      setErrors({});

      await Swal.fire({
        title: t("profileUpdated"),
        text:
          res.data?.message || t("profileUpdatedSuccessfully"),
        icon: "success",
        confirmButtonColor: "#6366f1",
      });
    } catch (error) {
      Swal.fire({
        title: t("updateFailed"),
        text:
          error.response?.data?.message || t("somethingWentWrong"),
        icon: "error",
        confirmButtonColor: "#6366f1",
      });
    } finally {
      setLoading(false);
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
            { label: t("dashboard"), path: "/home" },
            { label: t("editUser") },
          ]}
        />

        <Box sx={{ mb: 3 }}>
          <Typography
            variant="h4"
            fontWeight={800}
            color="#111827"
            sx={{ fontSize: { xs: 25, md: 30 } }}
          >
            {t("editProfile")}
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            {t("updatePersonalInformation")}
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
            {/* Profile Header */}
            <Box
              sx={{
                display: "flex",
                flexDirection: "row",
                gap: 2,
                alignItems: "center",
                mb: 4,
              }}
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
                  {t("personalDetails")}
                </Typography>

                <Typography color="text.secondary" fontSize={13}>
                  {t("manageProfileInformation")}
                </Typography>
              </Box>
            </Box>

            {fetching ? (
              <Box
                sx={{
                  minHeight: 250,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <CircularProgress />
              </Box>
            ) : (
              <Box component="form" onSubmit={handleSubmit}>
                <Grid container spacing={2.5}>
                  {/* Username */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label={t("username")}
                      name="username"
                      value={user.username}
                      onChange={handleChange}
                      error={Boolean(errors.username)}
                      helperText={errors.username}
                    />
                  </Grid>

                  {/* Email */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label={t("emailAddress")}
                      name="email"
                      type="email"
                      value={user.email}
                      onChange={handleChange}
                      error={Boolean(errors.email)}
                      helperText={errors.email}
                    />
                  </Grid>

                  {/* Phone */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label={t("phoneNumber")}
                      name="Phone"
                      type="tel"
                      value={user.Phone}
                      onChange={handleChange}
                      slotProps={{
                        htmlInput: {
                          maxLength: 10,
                          inputMode: "numeric",
                        },
                      }}
                      error={Boolean(errors.Phone)}
                      helperText={
                        errors.Phone || t("enter10DigitMobile")
                      }
                    />
                  </Grid>

                  {/* Password Heading */}
                  <Grid size={{ xs: 12 }}>
                    <Typography
                      fontWeight={700}
                      color="#111827"
                      sx={{ mt: 1 }}
                    >
                      {t("changePasswordOptional")}
                    </Typography>

                    <Typography
                      color="text.secondary"
                      fontSize={13}
                      sx={{ mb: 2 }}
                    >
                      {t("leaveBlankPassword")}
                    </Typography>
                  </Grid>

                  {/* New Password */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label={t("newPassword")}
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={user.password}
                      onChange={handleChange}
                      error={Boolean(errors.password)}
                      helperText={errors.password}
                      autoComplete="new-password"
                      slotProps={{
                        input: {
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                edge="end"
                                onClick={() =>
                                  setShowPassword((prev) => !prev)
                                }
                                disabled={loading}
                                aria-label={
                                  showPassword
                                    ? t("hidePassword")
                                    : t("showPassword")
                                }
                              >
                                {showPassword ? (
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
                  </Grid>

                  {/* Confirm Password */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label={t("confirmNewPassword")}
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPass}
                      onChange={(e) => {
                        const value = e.target.value;

                        setConfirmPass(value);

                        setErrors((prev) => ({
                          ...prev,
                          confirmpass:
                            value !== user.password
                              ? t("passwordMismatch")
                              : "",
                        }));
                      }}
                      error={Boolean(errors.confirmpass)}
                      helperText={errors.confirmpass}
                      autoComplete="new-password"
                      slotProps={{
                        input: {
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                edge="end"
                                onClick={() =>
                                  setShowConfirmPassword((prev) => !prev)
                                }
                                disabled={loading}
                                aria-label={
                                  showConfirmPassword
                                    ? t("hidePassword")
                                    : t("showPassword")
                                }
                              >
                                {showConfirmPassword ? (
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
                  </Grid>

                  {/* Action Buttons */}
                  <Grid size={{ xs: 12 }}>
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: {
                          xs: "column",
                          sm: "row",
                        },
                        gap: 2,
                        justifyContent: "flex-end",
                        mt: 2,
                      }}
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
                        {t("cancel")}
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
                          t("updateProfile")
                        )}
                      </Button>
                    </Box>
                  </Grid>
                </Grid>
              </Box>
            )}
          </Paper>
        </Box>
      </Box>
    </Drawers1>
  );
}
