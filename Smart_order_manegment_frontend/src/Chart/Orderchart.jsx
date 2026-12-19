import React, { useEffect, useState } from "react";

import api from "../axiosInstance";

import { BarChart } from "@mui/x-charts/BarChart";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
export default function Orderchart() {
  const [orderchart, setorderchart] = useState([]);
  const api_url = import.meta.env.VITE_API_URL;
  useEffect(() => {
    api
      .get(`/order/admin/orderchart`)
      .then((res) => {
        setorderchart(res.data.data);
      })
      .catch((error) => {
        // console.log(er);
        if (error.response?.data?.code === "SESSION_REPLACED") {
          return;
        }
      });
  }, []);

  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const chartdeta = orderchart.map((item) => ({
    month: `${monthNames[item._id.month - 1]} ${item._id.year}`,
    total: item.totalorders,
    pending: item.pendingOrders,
    delivered: item.deliveredOrders,
  }));
  return (
    <>
      <Paper sx={{ p: 3, borderRadius: 3, width: "100%" }}>
        <Typography variant="h6" fontWeight={700} mb={2}>
          Order Analytics
        </Typography>
        <BarChart
          dataset={chartdeta}
          xAxis={[
            {
              scaleType: "band",
              dataKey: "month",
              label: "Months",
            },
          ]}
          series={[
            { dataKey: "total", label: "Total Orders" },
            { dataKey: "pending", label: "Pending Orders" },
            { dataKey: "delivered", label: "Delivered Orders" },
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
