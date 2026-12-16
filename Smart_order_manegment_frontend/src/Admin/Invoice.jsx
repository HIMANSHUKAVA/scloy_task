
import React, { useEffect, useState } from "react";
import axios from "axios";

import AdminDrawer from "./AdminDrawer";
import PageHeader from "../ReuseComponent/PageHeader";
import InvoiceTemplate from "../Component/InvoiceTemplate";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";

// Customer ID extract karva mate
function getCustomerId(item) {
  return String(item?.userId?._id || item?.userId || "");
}

// Wholesaler ID extract karva mate
function getWholesalerId(item) {
  return String(item?.Wholesaler_ID?._id || item?.Wholesaler_ID || "");
}

export default function Invoice() {
  const api_url = import.meta.env.VITE_API_URL;

  const [order, setorder] = useState([]);
  const [purchase, setpurchase] = useState([]);

  // Dropdown states
  const [invoiceType, setinvoiceType] = useState("");
  const [selectedParty, setselectedParty] = useState("");
  const [selectedInvoice, setselectedInvoice] = useState("");

  // Invoice data states
  const [purchaseInvoice, setpurchaseInvoice] = useState(null);
  const [orderdeta, setorderdeta] = useState(null);
  const [orderPayment, setorderPayment] = useState(null);
  const [activeStatus, setactiveStatus] = useState(null);

  // Fetch sales orders
  function handlorderdetail() {
    axios
      .get(`${api_url}/order/admin/fetchorderbyadmin`, {
        withCredentials: true,
      })
      .then((res) => {
        // console.log(res);
        
        setorder(res.data.deta || res.data.data || []);
      })
      .catch((er) => {
        // console.log(er);
      });
  }

  // Fetch purchase orders
  function handlpurchaseorder() {
    axios
      .get(`${api_url}/purchase/viewpurchaseorder`, {
        withCredentials: true,
      })
      .then((res) => {
        setpurchase(res.data.data || []);
      })
      .catch((er) => {
        // console.log(er);
      });
  }

  useEffect(() => {
    handlorderdetail();
    handlpurchaseorder();
  }, []);

  // Unique wholesaler list
  const wholesalerList = [
    ...new Map(
      purchase
        .filter((item) => getWholesalerId(item))
        .map((item) => [
          getWholesalerId(item),
          {
            id: getWholesalerId(item),
            name:
              item.Wholesaler_ID?.Wholesaler_Name ||
              `Wholesaler ${getWholesalerId(item).slice(-6)}`,
          },
        ])
    ).values(),
  ];

  // Unique customer list
  const customerList = [
    ...new Map(
      order
        .filter((item) => getCustomerId(item))
        .map((item) => {
          const customer = item.userId;

          return [
            getCustomerId(item),
            {
              id: getCustomerId(item),
              name:
                customer?.name ||
                customer?.username ||
                customer?.fullName ||
                customer?.firstName ||
                customer?.email ||
                `Customer ${getCustomerId(item).slice(-6)}`,
            },
          ];
        })
    ).values(),
  ];

  // Third dropdown: selected wholesaler na orders
  const filteredPurchase = purchase.filter(
    (item) => getWholesalerId(item) === selectedParty
  );

  // Third dropdown: selected customer na orders
  const filteredOrders = order.filter(
    (item) => getCustomerId(item) === selectedParty
  );

  // Dropdown type change
  function handleTypeChange(value) {
    setinvoiceType(value);
    setselectedParty("");
    setselectedInvoice("");

    setpurchaseInvoice(null);
    setorderdeta(null);
    setorderPayment(null);
    setactiveStatus(null);
  }

  // Party change
  function handlePartyChange(value) {
    setselectedParty(value);
    setselectedInvoice("");

    setpurchaseInvoice(null);
    setorderdeta(null);
    setorderPayment(null);
    setactiveStatus(null);
  }

  // Invoice selection change
  function handleInvoiceChange(value) {
    setselectedInvoice(value);

    setpurchaseInvoice(null);
    setorderdeta(null);
    setorderPayment(null);
    setactiveStatus(null);
  }

  // Generate Purchase Invoice
  function handlgeneratepurchase() {
    if (!selectedInvoice) return;

    axios
      .get(
        `${api_url}/purchase/viewpurchaseorder/${selectedInvoice}`,
        {
          withCredentials: true,
        }
      )
      .then((res) => {
        setpurchaseInvoice(res.data.data);
        setorderdeta(null);
        setorderPayment(null);
        setactiveStatus("purchase");
      })
      .catch((er) => {
        // console.log(er);
      });
  }

  // Generate Sales Invoice
  function handlgenerateorder() {
    if (!selectedInvoice) return;

    axios
      .get(
        `${api_url}/order/admin/single-order/${selectedInvoice}`,
        {
          withCredentials: true,
        }
      )
      .then((res) => {
        setorderdeta(res.data.deta);
        setorderPayment(res.data.payment || null);

        setpurchaseInvoice(null);
        setactiveStatus("sales");
      })
      .catch((er) => {
        // console.log(er);
      });
  }

  function formatDate(value) {
    if (!value) return "-";

    return new Date(value).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  // Purchase invoice props
  const purchaseInvoiceProps = purchaseInvoice
    ? {
        invoiceNo: `INV-${purchaseInvoice.PO_Number}`,
        partyTitle: "BILL TO",

        billTo: {
          name: "Smart Order Management",
          company: "",
          email: localStorage.getItem("email") || "",
          mobile: "",
          address: "Bhavnagar, Gujarat, India",
        },

        details: [
          {
            label: "Invoice Date",
            value: formatDate(new Date()),
          },
          {
            label: "PO Number",
            value: purchaseInvoice.PO_Number,
          },
          {
            label: "Supplier",
            value:
              purchaseInvoice.Wholesaler_ID?.Wholesaler_Name || "-",
          },
          {
            label: "Order Date",
            value: formatDate(purchaseInvoice.Order_Date),
          },
          {
            label: "Expected Delivery",
            value: formatDate(
              purchaseInvoice.Expected_Delivery_Date
            ),
          },
          {
            label: "Status",
            value: purchaseInvoice.Status,
          },
        ],

        products: (purchaseInvoice.Products || []).map((item) => ({
          name: item.Product_Name,
          quantity: item.Quantity,
          price: item.Purchase_Price,
          total: item.Total,
        })),

        subtotal: purchaseInvoice.Subtotal,
        taxLabel: `Tax (${purchaseInvoice.Tax}%)`,
        taxAmount:
          (Number(purchaseInvoice.Subtotal || 0) *
            Number(purchaseInvoice.Tax || 0)) /
          100,

        grandTotal: purchaseInvoice.Grand_Total,
        totalPaid: purchaseInvoice.Total_Paid,
        remainingAmount: purchaseInvoice.Remaining_Amount,
        paymentStatus: purchaseInvoice.Payment_Status,
      }
    : null;

  // Sales invoice props
  const salesInvoiceProps = orderdeta
    ? {
        invoiceNo: `INV-${orderdeta.orderNumber}`,
        partyTitle: "BILL TO",

        billTo: {
          name:
            orderdeta.userId?.name ||
            orderdeta.userId?.username ||
            orderdeta.userId?.fullName ||
            orderdeta.userId?.email ||
            "Customer",

          company: "",
          email: orderdeta.userId?.email || "",
          mobile: orderdeta.userId?.mobile || "",
          address:
            orderdeta.userId?.address ||
            `Customer ID: ${getCustomerId(orderdeta)}`,
        },

        details: [
          {
            label: "Invoice Date",
            value: formatDate(orderdeta.createdAt),
          },
          {
            label: "Order Number",
            value: orderdeta.orderNumber,
          },
          {
            label: "Order Date",
            value: formatDate(orderdeta.createdAt),
          },
          {
            label: "Order Status",
            value: orderdeta.orderStatus,
          },
          {
            label: "Payment Status",
            value: orderPayment?.Payment_Status || "-",
          },
        ],

        products: (orderdeta.products || []).map((item) => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          total: item.total || item.price * item.quantity,
        })),

        subtotal: orderdeta.subtotal,
        taxLabel: "Tax",
        taxAmount: orderdeta.taxAmount,
        grandTotal: orderdeta.grandTotal,

        totalPaid: orderPayment?.Total_Paid || 0,
        remainingAmount: orderPayment?.Remaining_Amount || 0,
        paymentStatus: orderPayment?.Payment_Status || "-",
      }
    : null;

  return (
    <AdminDrawer>
      <Box
        sx={{
          minHeight: "100vh",
          width: "100%",
          minWidth: 0,
          boxSizing: "border-box",
          p: { xs: 2, sm: 3, md: 4 },
          bgcolor: "#f8fafc",
        }}
      >
        <PageHeader
          title="Invoice View"
          subtitle="Select invoice type, party and order to generate invoice."
          backPath="/admin/home"
          breadcrumbs={[
            { label: "Dashboard", path: "/admin/home" },
            { label: "View Invoice" },
          ]}
        />

        <Paper
          elevation={0}
          sx={{
            mt: 3,
            p: { xs: 2, sm: 3 },
            borderRadius: 3,
            border: "1px solid #e2e8f0",
          }}
        >
          <Typography variant="h6" fontWeight={700} mb={3}>
            Generate Invoice
          </Typography>

          <Grid container spacing={3}>
            {/* First Dropdown: Invoice Type */}
            <Grid size={{ xs: 12, md: 4 }}>
              <FormControl fullWidth>
                <InputLabel>Select Invoice Type</InputLabel>

                <Select
                  value={invoiceType}
                  label="Select Invoice Type"
                  onChange={(e) => handleTypeChange(e.target.value)}
                >
                  <MenuItem value="purchase">
                    Purchase Order
                  </MenuItem>

                  <MenuItem value="sales">
                    Sales Order
                  </MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Second Dropdown: Wholesaler / Customer */}
            <Grid size={{ xs: 12, md: 4 }}>
              <FormControl fullWidth disabled={!invoiceType}>
                <InputLabel>
                  {invoiceType === "purchase"
                    ? "Select Wholesaler"
                    : "Select Customer"}
                </InputLabel>

                <Select
                  value={selectedParty}
                  label={
                    invoiceType === "purchase"
                      ? "Select Wholesaler"
                      : "Select Customer"
                  }
                  onChange={(e) => handlePartyChange(e.target.value)}
                >
                  {invoiceType === "purchase" &&
                    wholesalerList.map((item) => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.name}
                      </MenuItem>
                    ))}

                  {invoiceType === "sales" &&
                    customerList.map((item) => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.name}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Third Dropdown: Orders */}
            <Grid size={{ xs: 12, md: 4 }}>
              <FormControl fullWidth disabled={!selectedParty}>
                <InputLabel>
                  Select Order
                </InputLabel>

                <Select
                  value={selectedInvoice}
                  label="Select Order"
                  onChange={(e) =>
                    handleInvoiceChange(e.target.value)
                  }
                >
                  {invoiceType === "purchase" &&
                    filteredPurchase.map((item) => (
                      <MenuItem key={item._id} value={item._id}>
                        {item.PO_Number || item._id}
                      </MenuItem>
                    ))}

                  {invoiceType === "sales" &&
                    filteredOrders.map((item) => (
                      <MenuItem key={item._id} value={item._id}>
                        {item.orderNumber || item.Order_Number || item._id}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Generate Button */}
            <Grid size={{ xs: 12 }}>
              <Button
                fullWidth
                variant="contained"
                sx={{
                  py: 1.4,
                  borderRadius: 2,
                  fontWeight: 700,
                }}
                disabled={!invoiceType || !selectedParty || !selectedInvoice}
                onClick={
                  invoiceType === "purchase"
                    ? handlgeneratepurchase
                    : handlgenerateorder
                }
              >
                Generate Invoice
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Purchase Invoice */}
        {activeStatus === "purchase" && purchaseInvoiceProps && (
          <InvoiceTemplate {...purchaseInvoiceProps} />
        )}

        {/* Sales Invoice */}
        {activeStatus === "sales" && salesInvoiceProps && (
          <InvoiceTemplate {...salesInvoiceProps} />
        )}
      </Box>
    </AdminDrawer>
  );
}
