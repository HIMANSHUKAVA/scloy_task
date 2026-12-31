import React from "react";
import { useTranslation } from "react-i18next";

import Box from "@mui/material/Box";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";

export default function AuthLanguageDropdown() {
  const { i18n } = useTranslation();

  const currentLanguage =
    i18n.resolvedLanguage?.split("-")[0] ||
    i18n.language?.split("-")[0] ||
    "en";

  const handleLanguageChange = (event) => {
    i18n.changeLanguage(event.target.value);
  };

  return (
    <Box
      sx={{
        position: "fixed",
        top: { xs: 14, sm: 20 },
        right: { xs: 14, sm: 24 },
        zIndex: 1300,
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.8,
          bgcolor: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "12px",
          px: 1.2,
          transition: "all 0.2s ease",
          boxShadow: "0 2px 8px rgba(15, 23, 42, 0.05)",

          "&:hover": {
            borderColor: "#6366f1",
            boxShadow: "0 4px 12px rgba(99, 102, 241, 0.10)",
          },
        }}
      >
        <LanguageOutlinedIcon
          sx={{
            color: "#6366f1",
            fontSize: 20,
          }}
        />

        <Select
          value={currentLanguage}
          onChange={handleLanguageChange}
          variant="standard"
          disableUnderline
          size="small"
          inputProps={{
            "aria-label": "Select language",
          }}
          sx={{
            minWidth: 100,
            fontSize: 13.5,
            fontWeight: 600,
            color: "#334155",

            "& .MuiSelect-select": {
              py: 1.15,
              pr: 3,
            },

            "& .MuiSelect-icon": {
              color: "#64748b",
              fontSize: 20,
            },
          }}
          MenuProps={{
            PaperProps: {
              sx: {
                mt: 1,
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                boxShadow: "0 8px 24px rgba(15, 23, 42, 0.10)",

                "& .MuiMenuItem-root": {
                  fontSize: 13.5,
                  py: 1.1,
                },

                "& .Mui-selected": {
                  bgcolor: "#eef2ff !important",
                  color: "#4f46e5",
                  fontWeight: 600,
                },
              },
            },
          }}
        >
          <MenuItem value="en">English</MenuItem>
          <MenuItem value="hi">हिंदी</MenuItem>
          <MenuItem value="gu">ગુજરાતી</MenuItem>
        </Select>
      </Box>
    </Box>
  );
}