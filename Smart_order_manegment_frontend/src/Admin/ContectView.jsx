import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";

import api from "../axiosInstance";
import Swal from "sweetalert2";
import PageHeader from "../ReuseComponent/PageHeader";

import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import InputAdornment from "@mui/material/InputAdornment";

import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import SendIcon from "@mui/icons-material/Send";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";

import AdminDrawer from "../Admin/AdminDrawer";

export default function ContectView() {
  const { t, i18n } = useTranslation();

  // --------------------------------
  // STATES
  // --------------------------------

  const [deta, setdeta] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [reply, setReply] = useState({});
  const [updatingId, setUpdatingId] = useState(null);

  // --------------------------------
  // FETCH CONTACT MESSAGES
  // --------------------------------

  const FetchContact = useCallback(async () => {
    setLoading(true);

    try {
      const res = await api.get(`/contect/admin/contect/view`);

      const contactData = res.data.data || [];

      setdeta(contactData);

      const replyData = {};

      contactData.forEach((item) => {
        replyData[item._id] = item.adminReply || "";
      });

      setReply(replyData);
    } catch (error) {
      if (error.response?.data?.code === "SESSION_REPLACED") {
        return;
      }

      Swal.fire({
        title: t("error"),
        text:
          error.response?.data?.message || t("unableToFetchContactMessages"),
        icon: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [t]);

  // --------------------------------
  // USE EFFECT
  // --------------------------------

  useEffect(() => {
    FetchContact();
  }, [FetchContact]);

  // --------------------------------
  // UPDATE REPLY
  // --------------------------------

  const HandleUpdate = async (id) => {
    const adminReply = reply[id]?.trim();

    if (!adminReply) {
      Swal.fire({
        title: t("replyRequired"),
        text: t("pleaseEnterReplyBeforeUpdating"),
        icon: "warning",
      });

      return;
    }

    setUpdatingId(id);

    try {
      const res = await api.put(`/contect/admin/contect/update/${id}`, {
        adminReply,
      });

      setdeta((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, ...res.data.data } : item,
        ),
      );

      Swal.fire({
        title: t("replyUpdated"),
        text: t("adminReplySavedSuccessfully"),
        icon: "success",
        confirmButtonColor: "#253b80",
      });
    } catch (error) {
      Swal.fire({
        title: t("updateFailed"),
        text: error.response?.data?.message || t("unableToUpdateReply"),
        icon: "error",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  // --------------------------------
  // SEARCH FILTER
  // --------------------------------

  const filteredData = useMemo(() => {
    const searchText = search.toLowerCase().trim();

    return deta.filter((item) =>
      [item.userid, item.email, item.subject, item.message, item.adminReply]
        .join(" ")
        .toLowerCase()
        .includes(searchText),
    );
  }, [deta, search]);

  // --------------------------------
  // DATE FORMAT
  // --------------------------------

  const FormatDate = (date) => {
    if (!date) return t("notAvailable");

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return t("notAvailable");
    }

    return parsedDate.toLocaleDateString(i18n.language, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // --------------------------------
  // MAIN UI
  // --------------------------------

  return (
    <AdminDrawer>
      <Box
        sx={{
          p: { xs: 2, sm: 2.5, md: 3 },
          minHeight: "100vh",
          width: "100%",
          minWidth: 0,
          boxSizing: "border-box",
          bgcolor: "#f5f7fb",
          mt: 0,
        }}
      >
        {/* HEADER */}

        <PageHeader
          backPath="/admin/home"
          breadcrumbs={[
            { label: t("dashboard"), path: "/admin/home" },
            { label: t("usersQuery") },
          ]}
        />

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
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <SupportAgentIcon sx={{ fontSize: 32, color: "#253b80" }} />

              <Typography variant="h5" fontWeight={800} color="#172554">
                {t("contactManagement")}
              </Typography>
            </Stack>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {t("manageCustomerQueriesAndRespond")}
            </Typography>
          </Box>

          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={FetchContact}
            disabled={loading}
            sx={{
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 700,
              borderColor: "#253b80",
              color: "#253b80",
              width: { xs: "100%", sm: "auto" },
            }}
          >
            {t("refresh")}
          </Button>
        </Stack>

        {/* MAIN TABLE CARD */}

        <Paper
          elevation={0}
          sx={{
            width: "100%",
            minWidth: 0,
            border: "1px solid #e5e7eb",
            borderRadius: 3,
            overflow: "hidden",
          }}
        >
          {/* TABLE HEADER */}

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{
              justifyContent: "space-between",
              alignItems: { xs: "stretch", sm: "center" },
              p: 2.5,
            }}
          >
            <Box>
              <Typography fontWeight={800} fontSize={18}>
                {t("customerMessages")}
              </Typography>

              <Typography variant="caption" color="text.secondary">
                {t("viewQueriesAndSendReplies")}
              </Typography>
            </Box>

            <TextField
              size="small"
              placeholder={t("searchContacts")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{
                width: { xs: "100%", sm: 280 },
                minWidth: 0,
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                  bgcolor: "#f9fafb",
                },
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Stack>

          {/* TABLE */}

          <TableContainer
            sx={{
              width: "100%",
              maxHeight: 650,
              overflowX: "auto",
            }}
          >
            <Table stickyHeader sx={{ minWidth: 1250 }}>
              <TableHead>
                <TableRow>
                  {[
                    t("number"),
                    t("userId"),
                    t("customer"),
                    t("subject"),
                    t("message"),
                    t("adminReply"),
                    t("status"),
                    t("date"),
                    t("action"),
                  ].map((heading, index) => (
                    <TableCell
                      key={index}
                      sx={{
                        bgcolor: "#172554",
                        color: "#fff",
                        fontWeight: 700,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {heading}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 7 }}>
                      <CircularProgress />

                      <Typography sx={{ mt: 1 }} color="text.secondary">
                        {t("loadingContactMessages")}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : filteredData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 7 }}>
                      <Typography fontWeight={700}>
                        {t("noContactMessagesFound")}
                      </Typography>

                      <Typography variant="body2" color="text.secondary">
                        {t("noMessagesMatchYourSearch")}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredData.map((item, index) => (
                    <TableRow
                      key={item._id}
                      hover
                      sx={{
                        "&:hover": {
                          bgcolor: "#f8faff",
                        },
                      }}
                    >
                      {/* NUMBER */}

                      <TableCell>{index + 1}</TableCell>

                      {/* USER ID */}

                      <TableCell sx={{ minWidth: 170 }}>
                        <Typography
                          variant="caption"
                          fontWeight={600}
                          sx={{ wordBreak: "break-all" }}
                        >
                          {item.userid}
                        </Typography>
                      </TableCell>

                      {/* CUSTOMER */}

                      <TableCell sx={{ minWidth: 190 }}>
                        <Typography fontWeight={700} fontSize={13}>
                          {item.email}
                        </Typography>
                      </TableCell>

                      {/* SUBJECT */}

                      <TableCell sx={{ minWidth: 150 }}>
                        <Typography fontWeight={700} fontSize={13}>
                          {item.subject}
                        </Typography>
                      </TableCell>

                      {/* MESSAGE */}

                      <TableCell
                        sx={{
                          minWidth: 220,
                          maxWidth: 260,
                        }}
                      >
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            whiteSpace: "normal",
                            wordBreak: "break-word",
                          }}
                        >
                          {item.message}
                        </Typography>
                      </TableCell>

                      {/* ADMIN REPLY */}

                      <TableCell sx={{ minWidth: 240 }}>
                        {item.resolved && item.adminReply ? (
                          <Paper
                            elevation={0}
                            sx={{
                              p: 1.5,
                              bgcolor: "#ecfdf5",
                              border: "1px solid #bbf7d0",
                              borderRadius: 2,
                            }}
                          >
                            <Typography
                              variant="caption"
                              color="success.dark"
                              fontWeight={800}
                            >
                              {t("adminResponse")}
                            </Typography>

                            <Typography
                              variant="body2"
                              sx={{
                                mt: 0.5,
                                color: "#166534",
                                whiteSpace: "pre-wrap",
                                wordBreak: "break-word",
                              }}
                            >
                              {item.adminReply}
                            </Typography>
                          </Paper>
                        ) : (
                          <TextField
                            fullWidth
                            size="small"
                            multiline
                            minRows={2}
                            maxRows={4}
                            placeholder={t("writeAdminReply")}
                            value={reply[item._id] ?? ""}
                            onChange={(e) =>
                              setReply((prev) => ({
                                ...prev,
                                [item._id]: e.target.value,
                              }))
                            }
                          />
                        )}
                      </TableCell>

                      {/* STATUS */}

                      <TableCell>
                        <Chip
                          label={item.resolved ? t("resolved") : t("pending")}
                          size="small"
                          color={item.resolved ? "success" : "warning"}
                          sx={{ fontWeight: 700 }}
                        />
                      </TableCell>

                      {/* DATE */}

                      <TableCell sx={{ whiteSpace: "nowrap" }}>
                        <Typography variant="body2">
                          {FormatDate(item.createdAt)}
                        </Typography>
                      </TableCell>

                      {/* ACTION */}

                      <TableCell>
                        <Button
                          variant="contained"
                          size="small"
                          startIcon={
                            updatingId === item._id ? (
                              <CircularProgress size={15} color="inherit" />
                            ) : (
                              <SendIcon />
                            )
                          }
                          disabled={
                            updatingId === item._id || !reply[item._id]?.trim()
                          }
                          onClick={() => HandleUpdate(item._id)}
                          sx={{
                            bgcolor: "#253b80",
                            borderRadius: 2,
                            textTransform: "none",
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                            "&:hover": {
                              bgcolor: "#172554",
                            },
                          }}
                        >
                          {updatingId === item._id
                            ? t("updating")
                            : t("update")}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* FOOTER */}

          <Box
            sx={{
              p: 2,
              borderTop: "1px solid #e5e7eb",
              bgcolor: "#fafbff",
            }}
          >
            <Typography variant="caption" color="text.secondary">
              {t("showingContactMessages", {
                shown: filteredData.length,
                total: deta.length,
              })}
            </Typography>
          </Box>
        </Paper>
      </Box>
    </AdminDrawer>
  );
}
