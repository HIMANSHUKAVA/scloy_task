
import React from "react";
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
export default function InvoiceTemplate({
  invoiceNo,
  billTo,
  partyTitle,
  details,
  products,
  subtotal,
  taxLabel,
  taxAmount,
  grandTotal,
  totalPaid,
  remainingAmount,
  paymentStatus,
}) {
  function formatCurrency(value) {
    return `Rs. ${Number(value || 0).toLocaleString("en-IN")}`;
  }

  return (
    <Paper
      elevation={0}
      sx={{
        maxWidth: 1000,
        mx: "auto",
        mt: 5,
        p: { xs: 2, sm: 4, md: 5 },
        border: "1px solid #e2e8f0",
        borderRadius: 2,
        bgcolor: "#fff",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          bgcolor: "#263f7a",
          color: "#fff",
          p: { xs: 2, sm: 3 },
          borderRadius: 2,
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Smart Order Management
          </Typography>
          <Typography variant="body2" mt={1}>
            Bhavnagar, Gujarat, India
          </Typography>
          <Typography variant="body2" mt={0.5}>
            kavahimanshi@gmail.com
          </Typography>
          <Typography variant="body2" mt={0.5}>
            +91 9601972547
          </Typography>
        </Box>

        <Box textAlign={{ xs: "left", sm: "right" }}>
          <Typography variant="h3" fontWeight={700}>
            INVOICE
          </Typography>
          <Typography variant="body2" mt={1}>
            Invoice No: {invoiceNo}
          </Typography>
        </Box>
      </Box>

      {/* Bill To and Invoice Details */}
      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Box sx={{ bgcolor: "#f3f5f9", p: 2.5, borderRadius: 2, minHeight: 150 }}>
            <Typography fontWeight={700} color="#263f7a" mb={1.5}>
              {partyTitle}
            </Typography>

            <Typography fontWeight={700}>
              {billTo?.name || "-"}
            </Typography>

            <Typography variant="body2" mt={0.5}>
              {billTo?.company || ""}
            </Typography>

            <Typography variant="body2" color="text.secondary" mt={1}>
              {billTo?.email || "-"}
            </Typography>

            <Typography variant="body2" color="text.secondary">
              {billTo?.mobile || "-"}
            </Typography>

            <Typography variant="body2" color="text.secondary">
              {billTo?.address || "-"}
            </Typography>
          </Box>
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <Box sx={{ bgcolor: "#eef2ff", p: 2.5, borderRadius: 2, minHeight: 150 }}>
            <Typography fontWeight={700} color="#263f7a" mb={1.5}>
              INVOICE DETAILS
            </Typography>

            {details?.map((item, index) => (
              <Typography variant="body2" mb={1} key={index}>
                {item.label}: {item.value || "-"}
              </Typography>
            ))}
          </Box>
        </Grid>
      </Grid>

      {/* Products */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" fontWeight={700} color="#263f7a" mb={2}>
          ORDER SUMMARY
        </Typography>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow
                sx={{
                  bgcolor: "#263f7a",
                  "& th": {
                    color: "#fff",
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  },
                }}
              >
                <TableCell>PRODUCT</TableCell>
                <TableCell align="center">QTY</TableCell>
                <TableCell align="right">PRICE</TableCell>
                <TableCell align="right">TOTAL</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {products?.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>{item.name}</TableCell>
                  <TableCell align="center">{item.quantity}</TableCell>
                  <TableCell align="right">
                    {formatCurrency(item.price)}
                  </TableCell>
                  <TableCell align="right">
                    {formatCurrency(item.total)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {/* Total */}
      <Box sx={{ mt: 3, ml: "auto", width: { xs: "100%", sm: "45%" } }}>
        <Box display="flex" justifyContent="space-between" mb={1.5}>
          <Typography color="text.secondary">Subtotal</Typography>
          <Typography>{formatCurrency(subtotal)}</Typography>
        </Box>

        <Box display="flex" justifyContent="space-between" mb={1.5}>
          <Typography color="text.secondary">{taxLabel}</Typography>
          <Typography>{formatCurrency(taxAmount)}</Typography>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Box
          sx={{
            bgcolor: "#263f7a",
            color: "#fff",
            p: 2,
            borderRadius: 2,
            display: "flex",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Typography fontWeight={700}>GRAND TOTAL</Typography>
          <Typography fontWeight={700}>
            {formatCurrency(grandTotal)}
          </Typography>
        </Box>

        <Box display="flex" justifyContent="space-between" mt={2}>
          <Typography color="text.secondary">Total Paid</Typography>
          <Typography>{formatCurrency(totalPaid)}</Typography>
        </Box>

        <Box display="flex" justifyContent="space-between" mt={1}>
          <Typography color="text.secondary">Remaining Amount</Typography>
          <Typography>{formatCurrency(remainingAmount)}</Typography>
        </Box>

        <Box display="flex" justifyContent="space-between" mt={1}>
          <Typography color="text.secondary">Payment Status</Typography>
          <Typography fontWeight={700}>{paymentStatus || "-"}</Typography>
        </Box>
      </Box>

      <Divider sx={{ mt: 6, mb: 2 }} />

      <Typography textAlign="center" fontWeight={700} color="#263f7a">
        Thank you for your business!
      </Typography>
    </Paper>
  );
}
