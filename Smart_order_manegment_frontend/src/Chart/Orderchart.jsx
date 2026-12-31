
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import api from "../axiosInstance";

import { BarChart } from "@mui/x-charts/BarChart";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";

export default function Orderchart() {
  const { t, i18n } = useTranslation();

  const [orderchart, setorderchart] = useState([]);

  useEffect(() => {
    api
      .get(`/order/admin/orderchart`)
      .then((res) => {
        setorderchart(res.data.data);
      })
      .catch((error) => {
        if (error.response?.data?.code === "SESSION_REPLACED") {
          return;
        }
      });
  }, []);

  const monthNames = {
    en: [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ],
    hi: [
      "जन", "फ़र", "मार्च", "अप्रैल", "मई", "जून",
      "जुलाई", "अग", "सित", "अक्टू", "नव", "दिस",
    ],
    gu: [
      "જાન્યુ", "ફેબ્રુ", "માર્ચ", "એપ્રિલ", "મે", "જૂન",
      "જુલાઈ", "ઑગ", "સપ્ટે", "ઑક્ટો", "નવે", "ડિસે",
    ],
  };

  const language = i18n.resolvedLanguage?.split("-")[0] || "en";
  const selectedMonths = monthNames[language] || monthNames.en;

  const chartdeta = orderchart.map((item) => ({
    month: `${selectedMonths[item._id.month - 1]} ${item._id.year}`,
    total: item.totalorders,
    pending: item.pendingOrders,
    delivered: item.deliveredOrders,
  }));

  return (
    <>
      <Paper sx={{ p: 3, borderRadius: 3, width: "100%" }}>
        <Typography variant="h6" fontWeight={700} mb={2}>
          {t("orderAnalytics")}
        </Typography>

        <BarChart
          dataset={chartdeta}
          xAxis={[
            {
              scaleType: "band",
              dataKey: "month",
              label: t("months"),
            },
          ]}
          series={[
            {
              dataKey: "total",
              label: t("totalOrders"),
            },
            {
              dataKey: "pending",
              label: t("pendingOrders"),
            },
            {
              dataKey: "delivered",
              label: t("deliveredOrders"),
            },
          ]}
          height={350}
          borderRadius={6}
          grid={{ horizontal: true }}
          margin={{ left: 50, right: 20, top: 30, bottom: 50 }}
        />
      </Paper>
    </>
  );
}
