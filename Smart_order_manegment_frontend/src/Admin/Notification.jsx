
import React, { useEffect, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";

import api from "../axiosInstance";
import AdminDrawer from "./AdminDrawer";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Divider from "@mui/material/Divider";
import Avatar from "@mui/material/Avatar";
import CircularProgress from "@mui/material/CircularProgress";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Tooltip from "@mui/material/Tooltip";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";

import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import MailIcon from "@mui/icons-material/Mail";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import MarkEmailReadIcon from "@mui/icons-material/MarkEmailRead";
import RefreshIcon from "@mui/icons-material/Refresh";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import DeleteIcon from "@mui/icons-material/Delete";

import PageHeader from "../ReuseComponent/PageHeader";

export default function Notification() {
  const { t, i18n } = useTranslation();

  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const showMessage = useCallback((message, severity = "success") => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  }, []);

  // Fetch all notifications
  const FetchNotifications = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get(`/all`);

      const data = response.data.deta;

      const list = Array.isArray(data)
        ? data
        : data?.notifications || data?.result || data?.data || [];

      setNotifications(Array.isArray(list) ? list : []);
    } catch (error) {
      if (error.response?.data?.code === "SESSION_REPLACED") {
        return;
      }

      showMessage(t("unableToLoadNotifications"), "error");
    } finally {
      setLoading(false);
    }
  }, [showMessage, t]);

  useEffect(() => {
    FetchNotifications();
  }, [FetchNotifications]);

  // Mark single notification as read
  const MarkAsRead = async (id) => {
    try {
      await api.put(`/read/${id}`, {});

      setNotifications((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, isRead: true } : item
        )
      );

      showMessage(t("notificationMarkedAsRead"));
    } catch (error) {
      showMessage(
        error.response?.data?.message || t("unableToMarkNotificationAsRead"),
        "error"
      );
    }
  };

  // Mark all notifications as read
  const MarkAllRead = async () => {
    try {
      await api.put(`/read-all`, {});

      setNotifications((prev) =>
        prev.map((item) => ({ ...item, isRead: true }))
      );

      showMessage(t("allNotificationsMarkedAsRead"));
    } catch (error) {
      showMessage(
        error.response?.data?.message || t("unableToMarkAllAsRead"),
        "error"
      );
    }
  };

  // Delete notification
  const DeleteNotification = async (id) => {
    try {
      await api.delete(`/delete/${id}`);

      setNotifications((prev) => prev.filter((item) => item._id !== id));

      showMessage(t("notificationDeletedSuccessfully"));
    } catch (error) {
      showMessage(
        error.response?.data?.message || t("unableToDeleteNotification"),
        "error"
      );
    }
  };

  const unreadCount = notifications.filter((item) => !item.isRead).length;
  const readCount = notifications.length - unreadCount;

  const filteredNotifications = notifications.filter((item) => {
    if (filter === "unread") return !item.isRead;
    if (filter === "read") return item.isRead;
    return true;
  });

  const GetNotificationIcon = (type) => {
    switch (type) {
      case "order":
        return <ShoppingBagIcon />;

      case "lowstock":
        return <WarningAmberIcon />;

      case "stockout":
        return <Inventory2Icon />;

      case "contact":
        return <MailIcon />;

      case "cancellation":
        return <DeleteIcon />;

      default:
        return <NotificationsActiveIcon />;
    }
  };

  const GetNotificationColor = (type) => {
    switch (type) {
      case "order":
        return "#2563eb";

      case "lowstock":
        return "#d97706";

      case "stockout":
        return "#dc2626";

      case "contact":
        return "#7c3aed";

      case "cancellation":
        return "#e11d48";

      default:
        return "#64748b";
    }
  };

  // Translate notification type only for display
  const GetNotificationType = (type) => {
    const typeTranslations = {
      order: "notificationTypeOrder",
      lowstock: "notificationTypeLowStock",
      stockout: "notificationTypeStockOut",
      contact: "notificationTypeContact",
      cancellation: "notificationTypeCancellation",
    };

    return typeTranslations[type] ? t(typeTranslations[type]) : type;
  };

  // Format date according to selected language
  const FormatDate = (date) => {
    if (!date) return t("dateUnavailable");

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return t("dateUnavailable");
    }

    const language = i18n.language?.split("-")[0];

    const locale =
      language === "hi"
        ? "hi-IN"
        : language === "gu"
          ? "gu-IN"
          : "en-IN";

    return parsedDate.toLocaleString(locale, {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const statistics = [
    {
      title: t("totalNotifications"),
      value: notifications.length,
      icon: <NotificationsActiveIcon />,
      color: "#4f46e5",
      bg: "#eef2ff",
    },
    {
      title: t("unreadNotifications"),
      value: unreadCount,
      icon: <MailIcon />,
      color: "#ea580c",
      bg: "#fff7ed",
    },
    {
      title: t("readNotifications"),
      value: readCount,
      icon: <DoneAllIcon />,
      color: "#059669",
      bg: "#ecfdf5",
    },
  ];

  return (
    <AdminDrawer>
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#f8fafc",
          p: { xs: 2, md: 3 },
        }}
      >
        <PageHeader
          backPath="/admin/home"
          breadcrumbs={[
            { label: t("dashboard"), path: "/admin/home" },
            { label: t("notifications") },
          ]}
        />

        {/* Header */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            mb: 3,
          }}
        >
          <Box>
            <Typography variant="h4" fontWeight={800} color="#0f172a">
              {t("notifications")}
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              {t("manageStoreActivitiesAndUpdates")}
            </Typography>
          </Box>

          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={FetchNotifications}
              disabled={loading}
              sx={{
                borderRadius: 2,
                textTransform: "none",
              }}
            >
              {t("refresh")}
            </Button>

            <Button
              variant="contained"
              startIcon={<DoneAllIcon />}
              onClick={MarkAllRead}
              disabled={unreadCount === 0}
              sx={{
                borderRadius: 2,
                textTransform: "none",
                bgcolor: "#4f46e5",
                "&:hover": {
                  bgcolor: "#4338ca",
                },
              }}
            >
              {t("markAllRead")}
            </Button>
          </Stack>
        </Stack>

        {/* Statistics */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(3, 1fr)",
            },
            gap: 2,
            mb: 3,
            mt: 6,
          }}
        >
          {statistics.map((item) => (
            <Paper
              key={item.title}
              elevation={0}
              sx={{
                p: 2.5,
                border: "1px solid #e2e8f0",
                borderRadius: 3,
              }}
            >
              <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                <Box>
                  <Typography color="text.secondary" sx={{ fontSize: 14 }}>
                    {item.title}
                  </Typography>

                  <Typography
                    variant="h4"
                    fontWeight={800}
                    color="#0f172a"
                    sx={{ mt: 1 }}
                  >
                    {item.value}
                  </Typography>
                </Box>

                <Avatar
                  sx={{
                    bgcolor: item.bg,
                    color: item.color,
                    width: 48,
                    height: 48,
                  }}
                >
                  {item.icon}
                </Avatar>
              </Stack>
            </Paper>
          ))}
        </Box>

        {/* Notification List */}
        <Paper
          elevation={0}
          sx={{
            border: "1px solid #e2e8f0",
            borderRadius: 3,
            overflow: "hidden",
          }}
        >
          <Box sx={{ px: 2.5, pt: 2 }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1}
              sx={{
                justifyContent: "space-between",
                alignItems: { xs: "flex-start", sm: "center" },
              }}
            >
              <Typography variant="h6" fontWeight={800}>
                {t("recentActivity")}
              </Typography>

              <Chip
                label={`${unreadCount} ${t("unread")}`}
                color="primary"
                size="small"
                variant="outlined"
              />
            </Stack>

            <Tabs
              value={filter}
              onChange={(e, value) => setFilter(value)}
              sx={{
                mt: 1,
                "& .MuiTab-root": {
                  textTransform: "none",
                  fontWeight: 600,
                },
              }}
            >
              <Tab
                label={`${t("all")} (${notifications.length})`}
                value="all"
              />
              <Tab
                label={`${t("unread")} (${unreadCount})`}
                value="unread"
              />
              <Tab
                label={`${t("read")} (${readCount})`}
                value="read"
              />
            </Tabs>
          </Box>

          <Divider />

          {loading ? (
            <Box sx={{ py: 8, textAlign: "center" }}>
              <CircularProgress />

              <Typography color="text.secondary" sx={{ mt: 2 }}>
                {t("loadingNotifications")}
              </Typography>
            </Box>
          ) : filteredNotifications.length === 0 ? (
            <Box sx={{ py: 8, textAlign: "center" }}>
              <Avatar
                sx={{
                  width: 64,
                  height: 64,
                  mx: "auto",
                  mb: 2,
                  bgcolor: "#f1f5f9",
                  color: "#64748b",
                }}
              >
                <NotificationsActiveIcon fontSize="large" />
              </Avatar>

              <Typography fontWeight={700} sx={{ fontSize: 18 }}>
                {t("noNotificationsFound")}
              </Typography>

              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                {t("youAreAllCaughtUp")}
              </Typography>
            </Box>
          ) : (
            <Stack divider={<Divider />}>
              {filteredNotifications.map((item) => {
                const color = GetNotificationColor(item.type);

                return (
                  <Box
                    key={item._id}
                    sx={{
                      p: { xs: 2, md: 2.5 },
                      bgcolor: item.isRead ? "#fff" : "#f8faff",
                      transition: "0.2s",
                      "&:hover": {
                        bgcolor: "#f1f5f9",
                      },
                    }}
                  >
                    <Stack
                      direction="row"
                      spacing={2}
                      sx={{ alignItems: "flex-start" }}
                    >
                      <Avatar
                        sx={{
                          bgcolor: `${color}15`,
                          color,
                          width: 46,
                          height: 46,
                        }}
                      >
                        {GetNotificationIcon(item.type)}
                      </Avatar>

                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Stack
                          direction="row"
                          sx={{
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: 1,
                          }}
                        >
                          <Typography fontWeight={700} color="#0f172a">
                            {item.title}
                          </Typography>

                          {!item.isRead && (
                            <Chip
                              label={t("new")}
                              size="small"
                              color="primary"
                              sx={{
                                height: 22,
                                fontSize: 11,
                              }}
                            />
                          )}
                        </Stack>

                        <Typography
                          color="text.secondary"
                          sx={{
                            fontSize: 14,
                            mt: 0.5,
                          }}
                        >
                          {item.message}
                        </Typography>

                        <Stack
                          direction="row"
                          spacing={0.7}
                          sx={{
                            alignItems: "center",
                            mt: 1.2,
                            flexWrap: "wrap",
                          }}
                        >
                          <AccessTimeIcon
                            sx={{
                              fontSize: 15,
                              color: "#94a3b8",
                            }}
                          />

                          <Typography
                            sx={{
                              fontSize: 12,
                              color: "text.secondary",
                            }}
                          >
                            {FormatDate(item.createdAt)}
                          </Typography>

                          <Chip
                            label={GetNotificationType(item.type)}
                            size="small"
                            sx={{
                              height: 21,
                              fontSize: 11,
                              bgcolor: `${color}15`,
                              color,
                              fontWeight: 700,
                            }}
                          />
                        </Stack>
                      </Box>

                      <Stack direction="row" spacing={0.5}>
                        {!item.isRead && (
                          <Tooltip title={t("markAsRead")}>
                            <IconButton
                              size="small"
                              onClick={() => MarkAsRead(item._id)}
                              sx={{ color: "#4f46e5" }}
                            >
                              <MarkEmailReadIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}

                        <Tooltip title={t("delete")}>
                          <IconButton
                            size="small"
                            onClick={() => DeleteNotification(item._id)}
                            sx={{
                              color: "#ef4444",
                              "&:hover": {
                                bgcolor: "#fef2f2",
                              },
                            }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </Stack>
                  </Box>
                );
              })}
            </Stack>
          )}
        </Paper>
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() =>
          setSnackbar((prev) => ({ ...prev, open: false }))
        }
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() =>
            setSnackbar((prev) => ({ ...prev, open: false }))
          }
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </AdminDrawer>
  );
}
