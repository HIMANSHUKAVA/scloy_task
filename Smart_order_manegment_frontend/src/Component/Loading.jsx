import React from "react";
import { createPortal } from "react-dom";
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
export default function Loading() {
  return createPortal(
    <Box
      sx={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        minHeight: "100dvh",
        zIndex: 999999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        bgcolor: "rgba(248, 250, 252, 0.96)",
        backdropFilter: "blur(8px)",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      {/* Main Loader */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 3,
        }}
      >
        {/* Animated Logo */}
        <Box
          sx={{
            position: "relative",
            width: 105,
            height: 105,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Outer Ring */}
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              border: "3px solid #e0e7ff",
              borderTopColor: "#6366f1",
              borderRightColor: "#8b5cf6",
              animation: "smartSpin 1.2s linear infinite",
              "@keyframes smartSpin": {
                to: { transform: "rotate(360deg)" },
              },
            }}
          />

          {/* Inner Logo */}
          <Box
            sx={{
              width: 70,
              height: 70,
              borderRadius: "22px",
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontSize: 35,
              fontWeight: 900,
              boxShadow: "0 10px 30px rgba(99,102,241,0.25)",
              animation: "smartPulse 1.8s ease-in-out infinite",
              "@keyframes smartPulse": {
                "0%, 100%": { transform: "scale(1)" },
                "50%": { transform: "scale(1.06)" },
              },
            }}
          >
            S
          </Box>
        </Box>

        {/* Brand Name */}
        <Box sx={{ textAlign: "center" }}>
          <Typography
            sx={{
              fontSize: 25,
              fontWeight: 900,
              color: "#172033",
              letterSpacing: "-0.8px",
            }}
          >
            Smart Order
          </Typography>

          <Typography
            sx={{
              fontSize: 11,
              fontWeight: 700,
              color: "#6366f1",
              letterSpacing: 2,
              mt: 0.5,
            }}
          >
            MANAGEMENT SYSTEM
          </Typography>
        </Box>

        {/* Loading Progress */}
        <Box sx={{ width: 190, mt: 1 }}>
          <Box
            sx={{
              width: "100%",
              height: 5,
              borderRadius: 10,
              bgcolor: "#e2e8f0",
              overflow: "hidden",
            }}
          >
            <Box
              sx={{
                width: "40%",
                height: "100%",
                borderRadius: 10,
                background: "linear-gradient(90deg, #6366f1, #8b5cf6)",
                animation: "smartProgress 1.5s ease-in-out infinite",
                "@keyframes smartProgress": {
                  "0%": { transform: "translateX(-100%)" },
                  "100%": { transform: "translateX(350%)" },
                },
              }}
            />
          </Box>

          <Typography
            sx={{
              mt: 2,
              textAlign: "center",
              fontSize: 13,
              fontWeight: 600,
              color: "#64748b",
            }}
          >
            Please wait, loading...
          </Typography>
        </Box>
      </Box>

      {/* Footer */}
      <Typography
        sx={{
          position: "absolute",
          bottom: 25,
          fontSize: 11,
          color: "#94a3b8",
          fontWeight: 500,
        }}
      >
        Powered by Smart Order Management
      </Typography>
    </Box>,
    document.body
  );
}