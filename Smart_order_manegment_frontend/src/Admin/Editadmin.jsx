import api from "../axiosInstance";
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import AdminDrawer from "./AdminDrawer";
import PageHeader from "../ReuseComponent/PageHeader";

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

export default function Editadmin() {
  const { t } = useTranslation();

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

      Swal.fire({
        title: t("error"),
        text:
          error.response?.data?.message ||
          t("unableToLoadAdminDetails"),
        icon: "error",
        confirmButtonColor: "#6254e8",
      });
    } finally {
      setLoading(false);
    }
  }, [t]);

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
          ? t("passwordsDoNotMatch")
          : "",
    }));
  };

  const handleConfirmPassword = (e) => {
    const value = e.target.value;

    setconfirmpass(value);

    setErrors((prev) => ({
      ...prev,
      confirmpass:
        value !== newpass ? t("passwordsDoNotMatch") : "",
    }));
  };

  const tablefields = [
    {
      id: 1,
      name: "username",
      label: t("enterUsername"),
      type: "text",
      value: deta.username,
      event: handleChange,
    },
    {
      id: 2,
      name: "email",
      label: t("enterEmail"),
      type: "email",
      value: deta.email,
      event: handleChange,
    },
    {
      id: 3,
      name: "Phone",
      label: t("enterPhoneNumber"),
      type: "tel",
      value: deta.Phone,
      event: handleChange,
    },
    {
      id: 4,
      name: "password",
      label: t("enterNewPassword"),
      type: "password",
      value: newpass,
      event: handleNewPassword,
    },
    {
      id: 5,
      name: "confirmpass",
      label: t("enterConfirmPassword"),
      type: "password",
      value: confirmpass,
      event: handleConfirmPassword,
    },
  ];

  const validate = () => {
    const newErrors = {};

    if (!deta.username.trim()) {
      newErrors.username = t("usernameRequired");
    } else if (deta.username.trim().length < 3) {
      newErrors.username = t("usernameMinLength");
    }

    if (!deta.email.trim()) {
      newErrors.email = t("emailRequired");
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(deta.email.trim())
    ) {
      newErrors.email = t("validEmailRequired");
    }

    if (!deta.Phone.trim()) {
      newErrors.Phone = t("phoneNumberRequired");
    } else if (!/^[6-9][0-9]{9}$/.test(deta.Phone.trim())) {
      newErrors.Phone = t("validIndianMobileNumber");
    }

    if (newpass) {
      if (newpass.length < 8) {
        newErrors.password = t("passwordMinLength");
      } else if (!/[A-Z]/.test(newpass)) {
        newErrors.password = t("passwordUppercaseRequired");
      } else if (!/[a-z]/.test(newpass)) {
        newErrors.password = t("passwordLowercaseRequired");
      } else if (!/[0-9]/.test(newpass)) {
        newErrors.password = t("passwordNumberRequired");
      } else if (!/[^A-Za-z0-9]/.test(newpass)) {
        newErrors.password = t("passwordSpecialCharacterRequired");
      }

      if (!confirmpass) {
        newErrors.confirmpass = t("confirmPasswordRequired");
      } else if (newpass !== confirmpass) {
        newErrors.confirmpass = t("passwordsDoNotMatch");
      }
    } else if (confirmpass) {
      newErrors.confirmpass = t("enterNewPasswordFirst");
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handlesubmit = async (e) => {
    e.preventDefault();

    if (!userId) {
      Swal.fire({
        title: t("error"),
        text: t("adminIdNotFoundLoginAgain"),
        icon: "error",
        confirmButtonColor: "#6254e8",
      });
      return;
    }

    if (!validate()) return;

    const result = await Swal.fire({
      title: t("areYouSure"),
      text: t("updateAdminProfileConfirmation"),
      icon: "question",
      showCancelButton: true,
      confirmButtonText: t("yesUpdate"),
      cancelButtonText: t("cancel"),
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
        updatedData,
      );

      await Swal.fire({
        title: t("updated"),
        text: t("adminProfileUpdatedSuccessfully"),
        icon: "success",
        confirmButtonColor: "#6254e8",
      });

      navigate("/admin/home");
    } catch (error) {
      if (error.response?.data?.code === "SESSION_REPLACED") {
        return;
      }

      Swal.fire({
        title: t("updateFailed"),
        text:
          error.response?.data?.message ||
          t("somethingWentWrong"),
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
            { label: t("dashboard"), path: "/admin/home" },
            { label: t("editAdminDetails") },
          ]}
        />

        <Box sx={{ mb: 3 }}>
          <Typography variant="h5" fontWeight={700} color="#20243a">
            {t("editAdmin")}
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            {t("updateAdminAccountCredentials")}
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
              {t("loadingAdminDetails")}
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
                        ? t("enter10DigitIndianMobileNumber")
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
                                        (prev) => !prev,
                                      );
                                    } else {
                                      setShowConfirmPassword(
                                        (prev) => !prev,
                                      );
                                    }
                                  }}
                                  disabled={submitting}
                                  aria-label={
                                    showCurrentPassword
                                      ? t("hidePassword")
                                      : t("showPassword")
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
                {submitting ? t("updating") : t("update")}
              </Button>
            </Box>
          )}
        </Paper>
      </Box>
    </AdminDrawer>
  );
}