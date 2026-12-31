import Box from "@mui/material/Box";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import NavigateNextRoundedIcon from "@mui/icons-material/NavigateNextRounded";

export default function PageHeader({
  title,
  subtitle,
  breadcrumbs = [],
  backPath,
}) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <Box sx={{ mb: 3 }}>
      <Stack
        direction="row"
        sx={{
          width: "100%",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 1,
        }}
      >
        {/* LEFT: BREADCRUMBS */}
        <Breadcrumbs
          separator={<NavigateNextRoundedIcon sx={{ fontSize: 16 }} />}
          aria-label="breadcrumb"
          sx={{
            minWidth: 0,
            overflow: "hidden",
            "& .MuiBreadcrumbs-ol": {
              flexWrap: "wrap",
            },
          }}
        >
          {breadcrumbs.map((item, index) => {
            const isLast = index === breadcrumbs.length - 1;

            return isLast ? (
              <Typography
                key={index}
                sx={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#334155",
                }}
              >
                {item.label}
              </Typography>
            ) : (
              <Link
                key={index}
                underline="hover"
                component="button"
                onClick={() => item.path && navigate(item.path)}
                sx={{
                  fontSize: 12,
                  color: "#94a3b8",
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </Breadcrumbs>

        {/* RIGHT: BACK BUTTON */}
        <Button
          startIcon={<ArrowBackRoundedIcon />}
          onClick={() => (backPath ? navigate(backPath) : navigate(-1))}
          sx={{
            ml: "auto",
            flexShrink: 0,
            textTransform: "none",
            fontWeight: 700,
            color: "#475569",
            border: "1px solid #e2e8f0",
            borderRadius: 2,
            px: 2,
          }}
        >
          {t("back")}
        </Button>
      </Stack>

      {/* TITLE */}
      <Box sx={{ mt: 2 }}>
        <Typography
          sx={{
            fontSize: { xs: 22, sm: 27 },
            fontWeight: 800,
            color: "#111827",
          }}
        >
          {title}
        </Typography>

        {subtitle && (
          <Typography sx={{ mt: 0.5, fontSize: 13, color: "#94a3b8" }}>
            {subtitle}
          </Typography>
        )}
      </Box>
    </Box>
  );
}