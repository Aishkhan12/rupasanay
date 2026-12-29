"use client";

import React, { useState } from "react";
import { Box, Container, Typography, IconButton, InputBase, Button } from "@mui/material";
import { Icon } from "@iconify/react";
import Image from "next/image";
import GameAppBar from "@/components/dashboard/custom/GameAppBar";
import RupaLogo from "@/assets/logo/rupalogo.png";

const PRIMARY = "#6B2C91";
const PRIMARY_DARK = "#4e146e";
const BORDER = "#692e9e";
const PLACEHOLDER = "#7b5c9f";
const LOGO_BG = "#f2ecfb";

export default function ChangePassword() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleBack = () => {
    if (typeof window !== "undefined") {
      window.history.back();
    }
  };

  const handleSubmit = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      alert("Please fill all password fields.");
      return;
    }
    if (newPassword !== confirmPassword) {
      alert("New password and confirmation do not match.");
      return;
    }
    // TODO: hook up API integration
    console.log("Change password:", { currentPassword, newPassword });
    alert("Password changed successfully!");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowCurrent(false);
    setShowNew(false);
    setShowConfirm(false);
  };

  const PasswordField = ({
    label,
    value,
    onChange,
    show,
    onToggle,
  }: {
    label: string;
    value: string;
    onChange: (val: string) => void;
    show: boolean;
    onToggle: () => void;
  }) => (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        border: `1.6px solid ${BORDER}`,
        borderRadius: 2.5,
        px: 2,
        py: 0.75,
        bgcolor: "#fff",
      }}
    >
      <Icon
        icon="mdi:lock-outline"
        width={24}
        height={24}
        style={{ color: PRIMARY }}
      />
      <InputBase
        fullWidth
        type={show ? "text" : "password"}
        placeholder={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        sx={{
          mx: 1.5,
          fontSize: "1rem",
          color: "#2f1d46",
          "::placeholder": {
            color: PLACEHOLDER,
            opacity: 1,
          },
        }}
      />
      <IconButton
        onClick={onToggle}
        edge="end"
        sx={{ color: PRIMARY, p: 0.5 }}
      >
        <Icon icon={show ? "mdi:eye-off-outline" : "mdi:eye-outline"} />
      </IconButton>
    </Box>
  );

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        bgcolor: "#f7f5fb",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <Box
        sx={{
          minHeight: "100vh",
          pt: { xs: 8, sm: 9 },
          pb: { xs: 6, sm: 7 },
          maxWidth: 425,
          width: "100%",
          mx: "auto",
          position: "relative",
          background: "linear-gradient(180deg, #efe6f8 0%, #ffffff 50%)",
        }}
      >
        <GameAppBar
          title="CHANGE PASSWORD"
          onBack={handleBack}
          showDate={false}
          showTimeLeft={false}
          showBalance={false}
          showLogo
          logoText="Rupa999"
          backgroundColor={PRIMARY}
        />

        <Container
          maxWidth={false}
          sx={{
            px: 2,
            pt: 3,
            pb: 4,
          }}
        >
          {/* Center Logo */}
          <Box
            sx={{
              width: 180,
              height: 180,
              borderRadius: "50%",
              bgcolor: LOGO_BG,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mx: "auto",
              mb: 3,
              boxShadow: "0 12px 30px rgba(0,0,0,0.06)",
              overflow: "hidden",
            }}
          >
            <Image
              src={RupaLogo}
              alt="Rupa999"
              width={140}
              height={140}
              style={{ objectFit: "contain" }}
              priority
            />
          </Box>

          {/* Heading */}
          <Box sx={{ textAlign: "center", mb: 3 }}>
            <Typography
              variant="h5"
              sx={{ color: PRIMARY, fontWeight: 800, mb: 1 }}
            >
              Change Password
            </Typography>
            <Typography
              sx={{
                color: "#6a5c85",
                fontSize: "1rem",
                lineHeight: 1.35,
              }}
            >
              Enter your current password and set a new password
            </Typography>
          </Box>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
            <PasswordField
              label="Current Password"
              value={currentPassword}
              onChange={setCurrentPassword}
              show={showCurrent}
              onToggle={() => setShowCurrent((v) => !v)}
            />
            <PasswordField
              label="New Password"
              value={newPassword}
              onChange={setNewPassword}
              show={showNew}
              onToggle={() => setShowNew((v) => !v)}
            />
            <PasswordField
              label="Confirm New Password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              show={showConfirm}
              onToggle={() => setShowConfirm((v) => !v)}
            />
          </Box>

          <Button
            fullWidth
            variant="contained"
            onClick={handleSubmit}
            sx={{
              mt: 3,
              bgcolor: PRIMARY,
              color: "#fff",
              borderRadius: 999,
              py: 1.4,
              fontWeight: 800,
              fontSize: "1rem",
              textTransform: "none",
              boxShadow: "0 12px 28px rgba(107,44,145,0.28)",
              "&:hover": { bgcolor: PRIMARY_DARK },
            }}
          >
            Change Password
          </Button>
        </Container>

        {/* Subtle background accents */}
        <Box
          sx={{
            position: "absolute",
            top: 60,
            left: -80,
            width: 220,
            height: 220,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(107,44,145,0.08) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            bottom: 30,
            right: -90,
            width: 240,
            height: 240,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(107,44,145,0.08) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />
      </Box>
    </Box>
  );
}

