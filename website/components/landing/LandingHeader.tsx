"use client";

import { useState } from "react";
import {
  AppBar,
  Box,
  Button,
  Toolbar,
  Typography,
} from "@mui/material";
import { Close as CloseIcon, Menu as MenuIcon } from "@mui/icons-material";
import { Icon } from "@iconify/react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import Rupa999Logo from "@/assets/logo/appbarlogo.png";
import { downloadApkFile } from "@/redux/utils/downloadApkfile";
import { APK_FILENAME, APK_URL, LANDING_ORANGE } from "./constants";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Chart", href: "/chart" },
  { label: "Privacy Policy", href: "/privacy-policy" },
] as const;

const desktopNavSx = {
  color: "#000",
  fontWeight: 600,
  textTransform: "none",
  fontSize: { md: "0.85rem", lg: "0.95rem" },
  "&:hover": { bgcolor: "rgba(0,0,0,0.05)" },
} as const;

const mobileNavSx = {
  color: "#000",
  fontWeight: 600,
  textTransform: "none",
  justifyContent: "flex-start",
  py: 1.5,
  "&:hover": { bgcolor: "rgba(0,0,0,0.05)" },
} as const;

const downloadAppSx = {
  bgcolor: LANDING_ORANGE,
  color: "#fff",
  fontWeight: 600,
  textTransform: "none",
  "&:hover": { bgcolor: "#283593" },
} as const;

export default function LandingHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const goTo = (href: string) => {
    setMobileMenuOpen(false);
    router.push(href);
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const handleDownloadApp = () => downloadApkFile(APK_URL, APK_FILENAME);

  return (
    <>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          top: 0,
          left: 0,
          right: 0,
          zIndex: (theme) => theme.zIndex.drawer + 1,
          bgcolor: "transparent",
          background: "linear-gradient(135deg, #ffebee 0%, #e3f2fd 100%)",
        }}
      >
        <Toolbar
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            px: { xs: 2, md: 4 },
            py: { xs: 1.5, md: 2 },
            minHeight: { xs: 64, md: 80 },
          }}
        >
          <Box
            onClick={() => goTo("/")}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              cursor: "pointer",
            }}
          >
            <Image
              src={Rupa999Logo}
              alt="Rupa 999"
              width={45}
              height={45}
              style={{ width: "auto", height: "auto" }}
            />
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                color: "#000",
                fontSize: { xs: "1rem", sm: "1.1rem", md: "1.25rem" },
              }}
            >
              Rupa 999
            </Typography>
          </Box>

          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              gap: { md: 1.5, lg: 3 },
              alignItems: "center",
            }}
          >
            {NAV_ITEMS.map((item) => (
              <Button
                key={item.href}
                sx={{
                  ...desktopNavSx,
                  color: isActive(item.href) ? LANDING_ORANGE : "#000",
                  fontWeight: isActive(item.href) ? 800 : 600,
                }}
                onClick={() => goTo(item.href)}
              >
                {item.label}
              </Button>
            ))}
          </Box>

          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              gap: 1,
              alignItems: "center",
            }}
          >
            <Button
              variant="contained"
              startIcon={
                <Icon icon="mdi:apple" width={18} height={18} />
              }
              onClick={() => goTo("/login")}
              sx={{
                bgcolor: "#111",
                color: "#fff",
                fontWeight: 700,
                textTransform: "none",
                fontSize: "0.9rem",
                px: 2,
                py: 0.9,
                borderRadius: 8,
                whiteSpace: "nowrap",
                "&:hover": { bgcolor: "#222" },
              }}
            >
              For Apple Users
            </Button>
            <Button
              onClick={() => goTo("/login")}
              sx={{ ...desktopNavSx, px: 2 }}
            >
              Sign In
            </Button>
            <Button
              variant="contained"
              sx={{ ...downloadAppSx, fontSize: "0.9rem", px: 2.5, py: 1 }}
              onClick={handleDownloadApp}
            >
              Download App
            </Button>
          </Box>

          <Box
            sx={{
              display: { xs: "flex", md: "none" },
              alignItems: "center",
            }}
          >
            <Button
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label="Open menu"
              sx={{ minWidth: "auto", p: 1, color: "#000" }}
            >
              {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
            </Button>
          </Box>
        </Toolbar>

        {mobileMenuOpen && (
          <Box
            sx={{
              display: { xs: "flex", md: "none" },
              flexDirection: "column",
              bgcolor: "#fff",
              borderTop: "1px solid #e0e0e0",
              py: 2,
              px: 2,
            }}
          >
            {NAV_ITEMS.map((item) => (
              <Button
                key={item.href}
                sx={{
                  ...mobileNavSx,
                  color: isActive(item.href) ? LANDING_ORANGE : "#000",
                  fontWeight: isActive(item.href) ? 800 : 600,
                }}
                onClick={() => goTo(item.href)}
              >
                {item.label}
              </Button>
            ))}
            <Box sx={{ borderTop: "1px solid #e0e0e0", mt: 1, pt: 1 }}>
              <Button
                fullWidth
                onClick={() => goTo("/login")}
                sx={{
                  color: "#000",
                  fontWeight: 600,
                  textTransform: "none",
                  py: 1.5,
                  mb: 1,
                  border: "1px solid #e0e0e0",
                  "&:hover": { bgcolor: "rgba(0,0,0,0.05)" },
                }}
              >
                Sign In
              </Button>
              <Button
                fullWidth
                variant="contained"
                sx={{ ...downloadAppSx, py: 1.5 }}
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleDownloadApp();
                }}
              >
                Download App
              </Button>
            </Box>
          </Box>
        )}
      </AppBar>
      <Toolbar sx={{ minHeight: { xs: 64, md: 80 } }} />
    </>
  );
}
