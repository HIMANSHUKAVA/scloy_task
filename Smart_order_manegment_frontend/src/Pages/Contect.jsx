import React, { useState } from "react";
import Drawers1 from "../Component/Drawers1";
import Swal from "sweetalert2";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Avatar from "@mui/material/Avatar";
import Divider from "@mui/material/Divider";
import PageHeader from "../ReuseComponent/PageHeader";

import ContactSupportOutlinedIcon from "@mui/icons-material/ContactSupportOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import SubjectOutlinedIcon from "@mui/icons-material/SubjectOutlined";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import InputAdornment from "@mui/material/InputAdornment";

import api from "../axiosInstance";

export default function Contect() {
  const { t } = useTranslation();

  const savedName =
    localStorage.getItem("username") || localStorage.getItem("name") || "";

  const savedEmail = localStorage.getItem("email") || "";

  const [formData, setFormData] = useState({
    name: savedName,
    email: savedEmail,
    subject: "",
    message: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const HandleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const ValidateForm = () => {
    let newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = t("pleaseEnterName");
    }

    if (!formData.email.trim()) {
      newErrors.email = t("pleaseEnterEmail");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = t("validEmail");
    }

    if (!formData.subject.trim()) {
      newErrors.subject = t("pleaseEnterSubject");
    }

    if (!formData.message.trim()) {
      newErrors.message = t("pleaseEnterMessage");
    } else if (formData.message.trim().length < 10) {
      newErrors.message = t("messageMinLength");
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const HandleSubmit = async (e) => {
    e.preventDefault();

    if (!ValidateForm()) return;

    setLoading(true);

    const payload = {
      userid: localStorage.getItem("userId"),
      email: formData.email.trim(),
      subject: formData.subject.trim(),
      message: formData.message.trim(),
    };

    try {
      const response = await api.post(
        `/contect/user/contect/add`,
        { payload }
      );

      Swal.fire({
        title: t("messageSubmitted"),
        text:
          response.data.message ||
          t("messageSubmittedSuccessfully"),
        icon: "success",
        confirmButtonColor: "#253b80",
      });

      setFormData((prev) => ({
        ...prev,
        subject: "",
        message: "",
      }));

      setErrors({});
    } catch (error) {
      if (error.response?.data?.code === "SESSION_REPLACED") {
        return;
      }
    } finally {
      setLoading(false);
    }
  };

  const fadeUp = {
    hidden: { opacity: 0, y: 35 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" },
    },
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
            { label: t("contactUs") },
          ]}
        />

        <Box sx={{ maxWidth: 1450, mx: "auto" }}>
          <motion.div initial="hidden" animate="visible" variants={fadeUp}>
            <Box sx={{ mb: 4 }}>
              <Typography
                variant="h4"
                sx={{ fontWeight: 850, color: "#172554" }}
              >
                {t("contactUs")}
              </Typography>

              <Typography sx={{ mt: 0.8, color: "text.secondary" }}>
                {t("contactSubtitle")}
              </Typography>
            </Box>
          </motion.div>

          <Grid container spacing={3}>
            {/* LEFT INFORMATION SECTION */}
            <Grid size={{ xs: 12, md: 5 }}>
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7 }}
                style={{ height: "100%" }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    height: "100%",
                    minHeight: { xs: 350, md: 570 },
                    borderRadius: 4,
                    p: { xs: 3, md: 4 },
                    color: "#fff",
                    overflow: "hidden",
                    position: "relative",
                    background:
                      "linear-gradient(145deg,#172554 0%,#253b80 55%,#536dce 100%)",
                  }}
                >
                  <Box
                    sx={{
                      position: "absolute",
                      width: 250,
                      height: 250,
                      borderRadius: "50%",
                      border: "1px solid rgba(255,255,255,0.12)",
                      top: -100,
                      right: -80,
                    }}
                  />

                  <Box
                    sx={{
                      position: "absolute",
                      width: 180,
                      height: 180,
                      borderRadius: "50%",
                      bgcolor: "rgba(255,255,255,0.06)",
                      bottom: -70,
                      left: -60,
                    }}
                  />

                  <Box sx={{ position: "relative", zIndex: 1 }}>
                    <Avatar
                      sx={{
                        width: 75,
                        height: 75,
                        bgcolor: "rgba(255,255,255,0.15)",
                        mb: 3,
                      }}
                    >
                      <ContactSupportOutlinedIcon sx={{ fontSize: 40 }} />
                    </Avatar>

                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 850,
                        mb: 2,
                        lineHeight: 1.3,
                      }}
                    >
                      {t("letsTalk")}
                      <br />
                      {t("weAreHereForYou")}
                    </Typography>

                    <Typography
                      sx={{
                        color: "#dbe5ff",
                        lineHeight: 1.9,
                        fontSize: 14,
                        mb: 5,
                      }}
                    >
                      {t("contactDescription")}
                    </Typography>

                    <Divider
                      sx={{
                        borderColor: "rgba(255,255,255,0.2)",
                        mb: 3,
                      }}
                    />

                    <Stack spacing={3}>
                      <Stack
                        direction="row"
                        spacing={2}
                        sx={{ alignItems: "center" }}
                      >
                        <Avatar
                          sx={{
                            bgcolor: "rgba(255,255,255,0.15)",
                            width: 45,
                            height: 45,
                          }}
                        >
                          <SupportAgentOutlinedIcon />
                        </Avatar>

                        <Box>
                          <Typography sx={{ fontWeight: 750 }}>
                            {t("customerSupport")}
                          </Typography>

                          <Typography
                            variant="caption"
                            sx={{ color: "#dbe5ff" }}
                          >
                            {t("assistYou")}
                          </Typography>
                        </Box>
                      </Stack>

                      <Stack
                        direction="row"
                        spacing={2}
                        sx={{ alignItems: "center" }}
                      >
                        <Avatar
                          sx={{
                            bgcolor: "rgba(255,255,255,0.15)",
                            width: 45,
                            height: 45,
                          }}
                        >
                          <ShoppingBagOutlinedIcon />
                        </Avatar>

                        <Box>
                          <Typography sx={{ fontWeight: 750 }}>
                            {t("orderAssistance")}
                          </Typography>

                          <Typography
                            variant="caption"
                            sx={{ color: "#dbe5ff" }}
                          >
                            {t("getOrderHelp")}
                          </Typography>
                        </Box>
                      </Stack>

                      <Stack
                        direction="row"
                        spacing={2}
                        sx={{ alignItems: "center" }}
                      >
                        <Avatar
                          sx={{
                            bgcolor: "rgba(255,255,255,0.15)",
                            width: 45,
                            height: 45,
                          }}
                        >
                          <EmailOutlinedIcon />
                        </Avatar>

                        <Box>
                          <Typography sx={{ fontWeight: 750 }}>
                            {t("emailSupport")}
                          </Typography>

                          <Typography
                            variant="caption"
                            sx={{ color: "#dbe5ff" }}
                          >
                            {t("sendQueries")}
                          </Typography>
                        </Box>
                      </Stack>
                    </Stack>
                  </Box>
                </Paper>
              </motion.div>
            </Grid>

            {/* CONTACT FORM */}
            <Grid size={{ xs: 12, md: 7 }}>
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7 }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    borderRadius: 4,
                    p: { xs: 2.5, sm: 3.5, md: 4 },
                    border: "1px solid #e7ebf3",
                    bgcolor: "#fff",
                  }}
                >
                  <Typography
                    variant="h5"
                    sx={{ fontWeight: 850, color: "#172554" }}
                  >
                    {t("sendUsMessage")}
                  </Typography>

                  <Typography
                    sx={{
                      color: "text.secondary",
                      fontSize: 13,
                      mt: 0.8,
                      mb: 3,
                    }}
                  >
                    {t("contactFormDescription")}
                  </Typography>

                  <Box component="form" onSubmit={HandleSubmit}>
                    <Stack spacing={2.5}>
                      {/* NAME */}
                      <Box>
                        <Typography
                          sx={{
                            fontWeight: 700,
                            fontSize: 13,
                            mb: 1,
                            color: "#334155",
                          }}
                        >
                          {t("fullName")}
                        </Typography>

                        <TextField
                          fullWidth
                          name="name"
                          placeholder={t("enterFullName")}
                          value={formData.name}
                          onChange={HandleChange}
                          error={!!errors.name}
                          helperText={errors.name}
                          slotProps={{
                            input: {
                              startAdornment: (
                                <AccountCircleOutlinedIcon
                                  sx={{ color: "#64748b", mr: 1 }}
                                />
                              ),
                            },
                          }}
                        />
                      </Box>

                      {/* EMAIL */}
                      <Box>
                        <Typography
                          sx={{
                            fontWeight: 700,
                            fontSize: 13,
                            mb: 1,
                            color: "#334155",
                          }}
                        >
                          {t("emailAddress")}
                        </Typography>

                        <TextField
                          fullWidth
                          name="email"
                          type="email"
                          placeholder={t("enterEmail")}
                          value={formData.email}
                          onChange={HandleChange}
                          error={!!errors.email}
                          helperText={errors.email}
                          slotProps={{
                            input: {
                              startAdornment: (
                                <InputAdornment position="start">
                                  <EmailOutlinedIcon
                                    sx={{ color: "#64748b" }}
                                  />
                                </InputAdornment>
                              ),
                            },
                          }}
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: 2.5,
                              bgcolor: "#fafbff",
                            },
                          }}
                        />
                      </Box>

                      {/* SUBJECT */}
                      <Box>
                        <Typography
                          sx={{
                            fontWeight: 700,
                            fontSize: 13,
                            mb: 1,
                            color: "#334155",
                          }}
                        >
                          {t("subject")}
                        </Typography>

                        <TextField
                          fullWidth
                          name="subject"
                          placeholder={t("enterSubject")}
                          value={formData.subject}
                          onChange={HandleChange}
                          error={!!errors.subject}
                          helperText={errors.subject}
                          slotProps={{
                            input: {
                              startAdornment: (
                                <InputAdornment position="start">
                                  <SubjectOutlinedIcon
                                    sx={{ color: "#64748b" }}
                                  />
                                </InputAdornment>
                              ),
                            },
                          }}
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: 2.5,
                              bgcolor: "#fafbff",
                            },
                          }}
                        />
                      </Box>

                      {/* MESSAGE */}
                      <Box>
                        <Typography
                          sx={{
                            fontWeight: 700,
                            fontSize: 13,
                            mb: 1,
                            color: "#334155",
                          }}
                        >
                          {t("yourMessage")}
                        </Typography>

                        <TextField
                          fullWidth
                          multiline
                          rows={5}
                          name="message"
                          placeholder={t("writeMessage")}
                          value={formData.message}
                          onChange={HandleChange}
                          error={!!errors.message}
                          helperText={errors.message}
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: 2.5,
                              bgcolor: "#fafbff",
                            },
                          }}
                        />

                        <Typography
                          variant="caption"
                          sx={{
                            display: "block",
                            textAlign: "right",
                            mt: 0.5,
                            color: "text.secondary",
                          }}
                        >
                          {formData.message.length} {t("characters")}
                        </Typography>
                      </Box>

                      {/* SUBMIT */}
                      <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        disabled={loading}
                        endIcon={<SendOutlinedIcon />}
                        sx={{
                          py: 1.6,
                          borderRadius: 2.5,
                          fontWeight: 800,
                          fontSize: 15,
                          textTransform: "none",
                          background:
                            "linear-gradient(135deg,#253b80,#536dce)",
                          boxShadow: "0 8px 20px rgba(37,59,128,0.2)",
                          "&:hover": {
                            background:
                              "linear-gradient(135deg,#192c65,#4059b4)",
                          },
                        }}
                      >
                        {loading ? t("submitting") : t("sendMessage")}
                      </Button>

                      <Typography
                        variant="caption"
                        sx={{
                          color: "text.secondary",
                          textAlign: "center",
                        }}
                      >
                        {t("thankYouContact")}
                      </Typography>
                    </Stack>
                  </Box>
                </Paper>
              </motion.div>
            </Grid>
          </Grid>
        </Box>
      </Box>
    </Drawers1>
  );
}
