
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import api from "../axiosInstance";

import { BarChart } from "@mui/x-charts/BarChart";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";

export default function Productchart() {
  const { t, i18n } = useTranslation();

  const [productchart, setproductchart] = useState([]);

  useEffect(() => {
    api
      .get(`/view/admin/productchart`)
      .then((res) => {
        setproductchart(res.data.data);
      })
      .catch((error) => {
        if (error.response?.data?.code === "SESSION_REPLACED") {
          return;
        }
      });
  }, []);

  const locale =
    i18n.resolvedLanguage === "hi"
      ? "hi-IN"
      : i18n.resolvedLanguage === "gu"
        ? "gu-IN"
        : "en-IN";

  return (
    <Paper
      sx={{
        p: 3,
        borderRadius: 3,
        width: "100%",
        minWidth: 0,
      }}
    >
      <Typography variant="h6" fontWeight={700} mb={2}>
        {t("productPriceAnalytics")}
      </Typography>

      <BarChart
        dataset={productchart}
        xAxis={[
          {
            scaleType: "band",
            dataKey: "productName",
            label: t("products"),
          },
        ]}
        series={[
          {
            dataKey: "price",
            label: t("productPrice"),
            valueFormatter: (value) =>
              `₹${value?.toLocaleString(locale)}`,
          },
        ]}
        height={350}
        borderRadius={6}
        grid={{ horizontal: true }}
        margin={{ left: 80, right: 30, top: 30, bottom: 70 }}
      />
    </Paper>
  );
}
