import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Avatar from "@mui/material/Avatar";
import Stack from "@mui/material/Stack";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Button from "@mui/material/Button";

import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import PersonAddAlt1RoundedIcon from "@mui/icons-material/PersonAddAlt1Rounded";
import PersonOffRoundedIcon from "@mui/icons-material/PersonOffRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";

import api from "../axiosInstance";
import Swal from "sweetalert2";
import AdminDrawer from "./AdminDrawer";

// Dashboard charts
import Orderchart from "../Chart/Orderchart";
import Productchart from "../Chart/Productchart";
import OderCard from "../Component/OderCard";
import PageHeader from "../ReuseComponent/PageHeader";

export default function AdminHome() {
  const { t } = useTranslation();

  const [deta, setdeta] = useState([]);
  const [loading, setLoading] = useState(true);

  // FETCH USERS
  const fetchUsers = useCallback(async () => {
    setLoading(true);

    try {
      const res = await api.get(`/auth/admin/getdeta`);

      setdeta(res.data.data || []);
    } catch (er) {
      Swal.fire(
        t("error"),
        er.response?.data?.message || t("unableToFetchUsers"),
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // STATISTICS
  const totalUsers = deta.length;

  const activeUsers = deta.filter((user) =>
    Boolean(user.isActive)
  ).length;

  const disabledUsers = totalUsers - activeUsers;

  const activePercentage =
    totalUsers > 0
      ? Math.round((activeUsers / totalUsers) * 100)
      : 0;

  // STATISTICS CARD
  const StatCard = ({
    title,
    value,
    subtitle,
    icon,
    color,
    background,
  }) => (
    <Card
      elevation={0}
      sx={{
        width: "100%",
        minWidth: 0,
        height: "100%",
        boxSizing: "border-box",
        border: "1px solid #e5e7eb",
        borderRadius: 3,
        transition: "0.25s",
        "&:hover": {
          transform: {
            xs: "none",
            sm: "translateY(-4px)",
          },
          boxShadow: "0 10px 25px rgba(15,23,42,0.07)",
        },
      }}
    >
      <CardContent
        sx={{
          p: { xs: 2, sm: 2.5 },
          "&:last-child": {
            pb: { xs: 2, sm: 2.5 },
          },
        }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          sx={{
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography
              color="#64748b"
              fontWeight={600}
              fontSize={{ xs: 13, sm: 14 }}
            >
              {title}
            </Typography>

            <Typography
              fontSize={{ xs: 27, sm: 29 }}
              fontWeight={800}
              color="#111827"
              sx={{ mt: 1 }}
            >
              {value}
            </Typography>

            <Typography
              fontSize={{ xs: 11, sm: 12 }}
              color="#94a3b8"
              sx={{
                mt: 0.7,
                lineHeight: 1.5,
              }}
            >
              {subtitle}
            </Typography>
          </Box>

          <Avatar
            variant="rounded"
            sx={{
              width: { xs: 48, sm: 56 },
              height: { xs: 48, sm: 56 },
              flexShrink: 0,
              bgcolor: background,
              color: color,
              borderRadius: 2.5,
            }}
          >
            {icon}
          </Avatar>
        </Stack>
      </CardContent>
    </Card>
  );

  return (
    <AdminDrawer>
      <Box
        sx={{
          width: "100%",
          maxWidth: "100%",
          minWidth: 0,
          minHeight: "100vh",
          boxSizing: "border-box",
          p: {
            xs: 1.5,
            sm: 2.5,
            md: 3,
            lg: 4,
          },
          background: "#f8fafc",
          overflowX: "hidden",
        }}
      >
        <PageHeader
          backPath="/admin/home"
          breadcrumbs={[
            { label: t("userManagement") },
            {
              label: t("dashboard"),
              path: "/admin/home",
            },
          ]}
        />

        {/* PAGE HEADER */}

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{
            justifyContent: "space-between",
            alignItems: {
              xs: "stretch",
              sm: "center",
            },
            mb: {
              xs: 2.5,
              sm: 3.5,
            },
          }}
        >
          <Box>
            <Typography
              fontSize={{ xs: 22, sm: 26 }}
              fontWeight={800}
              color="#111827"
            >
              {t("userManagement")}
            </Typography>

            <Typography
              color="#94a3b8"
              fontSize={12}
              sx={{ mt: 0.7 }}
            >
              {t("dashboard")} / {t("users")} / {t("manageUsers")}
            </Typography>
          </Box>

          <Button
            fullWidth
            variant="outlined"
            startIcon={<RefreshRoundedIcon />}
            onClick={fetchUsers}
            disabled={loading}
            sx={{
              width: {
                xs: "100%",
                sm: "auto",
              },
              textTransform: "none",
              fontWeight: 700,
              borderRadius: 2,
              borderColor: "#dbe1ea",
              color: "#475569",
              px: 2.5,
              py: 1.1,
              whiteSpace: "nowrap",
            }}
          >
            {loading ? t("refreshing") : t("refreshData")}
          </Button>
        </Stack>

        {/* STATISTICS CARDS */}

        <Box
          sx={{
            display: "grid",
            width: "100%",
            minWidth: 0,
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              sm: "repeat(2, minmax(0, 1fr))",
              lg: "repeat(4, minmax(0, 1fr))",
            },
            gap: {
              xs: 1.5,
              sm: 2,
              md: 2.5,
            },
            mb: {
              xs: 2.5,
              sm: 3.5,
            },
          }}
        >
          <StatCard
            title={t("totalUsers")}
            value={totalUsers}
            subtitle={t("allRegisteredAccounts")}
            icon={<PeopleAltRoundedIcon />}
            color="#4f46e5"
            background="#eef2ff"
          />

          <StatCard
            title={t("activeUsers")}
            value={activeUsers}
            subtitle={t("currentlyEnabledAccounts")}
            icon={<PersonAddAlt1RoundedIcon />}
            color="#059669"
            background="#d1fae5"
          />

          <StatCard
            title={t("disabledUsers")}
            value={disabledUsers}
            subtitle={t("currentlyDisabledAccounts")}
            icon={<PersonOffRoundedIcon />}
            color="#dc2626"
            background="#fee2e2"
          />

          <StatCard
            title={t("activeRate")}
            value={`${activePercentage}%`}
            subtitle={t("activeAccountsPercentage")}
            icon={<TrendingUpRoundedIcon />}
            color="#d97706"
            background="#fef3c7"
          />
        </Box>

        {/* ORDER & PRODUCT CHARTS */}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              lg: "repeat(2, minmax(0, 1fr))",
            },
            gap: {
              xs: 2,
              sm: 2.5,
            },
            width: "100%",
            minWidth: 0,
            mb: {
              xs: 2.5,
              sm: 3.5,
            },
            alignItems: "stretch",
            "& > *": {
              minWidth: 0,
              width: "100%",
            },
          }}
        >
          <Orderchart />
          <Productchart />
        </Box>

        {/* USER TABLE SECTION */}

        <OderCard />

        {/* FOOTER */}

        <Box
          sx={{
            textAlign: "center",
            mt: 4,
            pb: 2,
          }}
        >
          <Typography fontSize={11} color="#94a3b8">
            {t("orderFlowAdminPanel")} • {t("userManagement")}
          </Typography>
        </Box>
      </Box>
    </AdminDrawer>
  );
}