
import api from "../axiosInstance";
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminDrawer from "./AdminDrawer";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import Swal from "sweetalert2";
import PageHeader from "../ReuseComponent/PageHeader";

export default function Editadmin() {
  const userId = localStorage.getItem("userId");
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [deta, setdeta] = useState({
    username: "",
    email: "",
    Phone: "",
  });

  const [newpass, setnewpass] = useState("");
  const [confirmpass, setconfirmpass] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchAdmin = useCallback(async () => {
    try {
      const res = await api.get("/auth/admin/finduserbyid");

      setdeta({
        username: res.data.data?.username || "",
        email: res.data.data?.email || "",
        Phone: res.data.data?.Phone || "",
      });
    } catch (error) {
      if (error.response?.data?.code === "SESSION_REPLACED") {
        return;
      }

      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coZXJyb3Ip__*/;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdmin();
  }, [fetchAdmin]);

  const handleChange = (e) => {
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
      [name]: "",
    }));
  };

  const handleNewPassword = (e) => {
    const value = e.target.value;

    setnewpass(value);

    setErrors((prev) => ({
      ...prev,
      password: "",
      confirmpass:
        confirmpass && value !== confirmpass
          ? "Passwords do not match"
          : "",
    }));
  };

  const handleConfirmPassword = (e) => {
    const value = e.target.value;

    setconfirmpass(value);

    setErrors((prev) => ({
      ...prev,
      confirmpass:
        value !== newpass ? "Passwords do not match" : "",
    }));
  };

  const tablefields = [
    {
      id: 1,
      name: "username",
      label: "Enter the username",
      type: "text",
      value: deta.username,
      event: handleChange,
    },
    {
      id: 2,
      name: "email",
      label: "Enter the email",
      type: "email",
      value: deta.email,
      event: handleChange,
    },
    {
      id: 3,
      name: "Phone",
      label: "Enter the phone number",
      type: "tel",
      value: deta.Phone,
      event: handleChange,
    },
    {
      id: 4,
      name: "password",
      label: "Enter the new password",
      type: "password",
      value: newpass,
      event: handleNewPassword,
    },
    {
      id: 5,
      name: "confirmpass",
      label: "Enter the confirm password",
      type: "password",
      value: confirmpass,
      event: handleConfirmPassword,
    },
  ];

  const validate = () => {
    const newErrors = {};

    if (!deta.username.trim()) {
      newErrors.username = "Username is required";
    } else if (deta.username.trim().length < 3) {
      newErrors.username = "Username must be at least 3 characters";
    }

    if (!deta.email.trim()) {
      newErrors.email = "Email is required";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(deta.email.trim())
    ) {
      newErrors.email = "Please enter a valid email";
    }

    if (!deta.Phone.trim()) {
      newErrors.Phone = "Phone number is required";
    } else if (!/^[6-9][0-9]{9}$/.test(deta.Phone.trim())) {
      newErrors.Phone =
        "Enter a valid Indian mobile number starting with 6-9";
    }

    if (newpass) {
      if (newpass.length < 8) {
        newErrors.password = "Password must be at least 8 characters";
      } else if (!/[A-Z]/.test(newpass)) {
        newErrors.password = "At least one uppercase letter required";
      } else if (!/[a-z]/.test(newpass)) {
        newErrors.password = "At least one lowercase letter required";
      } else if (!/[0-9]/.test(newpass)) {
        newErrors.password = "At least one number required";
      } else if (!/[^A-Za-z0-9]/.test(newpass)) {
        newErrors.password = "At least one special character required";
      }

      if (!confirmpass) {
        newErrors.confirmpass = "Confirm password is required";
      } else if (newpass !== confirmpass) {
        newErrors.confirmpass = "Passwords do not match";
      }
    } else if (confirmpass) {
      newErrors.confirmpass = "Enter a new password first";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handlesubmit = async (e) => {
    e.preventDefault();

    if (!userId) {
      Swal.fire(
        "Error",
        "Admin ID not found. Please login again.",
        "error"
      );
      return;
    }

    if (!validate()) return;

    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Do you want to update your admin profile?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Update",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#6254e8",
      cancelButtonColor: "#d33",
    });

    if (!result.isConfirmed) return;

    const updatedData = {
      username: deta.username.trim(),
      email: deta.email.trim(),
      phone: deta.Phone.trim(),
    };

    if (newpass) {
      updatedData.password = newpass;
    }

    try {
      setSubmitting(true);

      await api.put(
        `/auth/admin/updatebyuser/${userId}`,
        updatedData
      );

      await Swal.fire({
        title: "Updated!",
        text: "Admin profile updated successfully.",
        icon: "success",
        confirmButtonColor: "#6254e8",
      });

      navigate("/admin/home");
    } catch (error) {
      Swal.fire({
        title: "Update Failed!",
        text:
          error.response?.data?.message ||
          "Something went wrong.",
        icon: "error",
        confirmButtonColor: "#6254e8",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminDrawer>
      <Box
        sx={{
          minHeight: "100%",
          bgcolor: "#f7f8fc",
          p: { xs: 2, sm: 3, md: 4 },
        }}
      >
        <PageHeader
          backPath="/admin/home"
          breadcrumbs={[
            { label: "Dashboard", path: "/admin/home" },
            { label: "Edit AdminDetails" },
          ]}
        />

        <Box sx={{ mb: 3 }}>
          <Typography variant="h5" fontWeight={700} color="#20243a">
            Edit Admin
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Update admin account credentials
          </Typography>
        </Box>

        <Paper
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            flexDirection: "column",
            width: "100%",
            maxWidth: 750,
            mx: "auto",
            p: { xs: 2, sm: 4 },
            mt: { xs: 3, sm: 6 },
            borderRadius: 3,
          }}
        >
          {loading ? (
            <Typography color="text.secondary">
              Loading admin details...
            </Typography>
          ) : (
            <Box
              component="form"
              onSubmit={handlesubmit}
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 3,
                width: "100%",
              }}
            >
              {tablefields.map((item) => {
                const isPassword = item.name === "password";
                const isConfirmPassword =
                  item.name === "confirmpass";

                const isPasswordField =
                  isPassword || isConfirmPassword;

                const showCurrentPassword = isPassword
                  ? showPassword
                  : showConfirmPassword;

                return (
                  <TextField
                    key={item.id}
                    fullWidth
                    label={item.label}
                    name={item.name}
                    id={item.name}
                    type={
                      isPasswordField
                        ? showCurrentPassword
                          ? "text"
                          : "password"
                        : item.type
                    }
                    value={item.value}
                    error={Boolean(errors[item.name])}
                    helperText={
                      errors[item.name] ||
                      (item.name === "Phone"
                        ? "Enter 10 digit Indian mobile number"
                        : "")
                    }
                    onChange={item.event}
                    disabled={submitting}
                    slotProps={{
                      htmlInput:
                        item.name === "Phone"
                          ? {
                              maxLength: 10,
                              inputMode: "numeric",
                            }
                          : {},
                      input: isPasswordField
                        ? {
                            endAdornment: (
                              <InputAdornment position="end">
                                <IconButton
                                  edge="end"
                                  onClick={() => {
                                    if (isPassword) {
                                      setShowPassword(
                                        (prev) => !prev
                                      );
                                    } else {
                                      setShowConfirmPassword(
                                        (prev) => !prev
                                      );
                                    }
                                  }}
                                  disabled={submitting}
                                  aria-label={
                                    showCurrentPassword
                                      ? "Hide password"
                                      : "Show password"
                                  }
                                >
                                  {showCurrentPassword ? (
                                    <VisibilityOff />
                                  ) : (
                                    <Visibility />
                                  )}
                                </IconButton>
                              </InputAdornment>
                            ),
                          }
                        : {},
                    }}
                    autoComplete={
                      isPasswordField
                        ? "new-password"
                        : "off"
                    }
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2.5,
                        backgroundColor: "#f8f9fc",
                        transition: "all 0.3s ease",
                        "& fieldset": {
                          borderColor: "#e0e3eb",
                        },
                        "&:hover fieldset": {
                          borderColor: "#6254e8",
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: "#6254e8",
                          borderWidth: 2,
                        },
                      },
                      "& .MuiInputLabel-root.Mui-focused": {
                        color: "#6254e8",
                      },
                      "& .MuiOutlinedInput-input": {
                        py: 1.8,
                        fontSize: "15px",
                      },
                    }}
                  />
                );
              })}

              <Button
                type="submit"
                variant="contained"
                disabled={submitting}
                sx={{
                  borderRadius: 2,
                  p: 2,
                  bgcolor: "#6254e8",
                  transition: "all 0.3s",
                  "&:hover": {
                    bgcolor: "#5142c5",
                  },
                }}
              >
                {submitting ? "Updating..." : "Update"}
              </Button>
            </Box>
          )}
        </Paper>
      </Box>
    </AdminDrawer>
  );
}
