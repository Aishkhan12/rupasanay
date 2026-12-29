"use client";

import React, { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Container,
  TextField,
  Button,
  Typography,
  Divider,
} from "@mui/material";
import { Icon } from "@iconify/react";
import GameAppBar from "@/components/dashboard/custom/GameAppBar";
import { getUserProfileData, updateUserProfileData } from "@/redux/slices/profileSlice";
import { RootState } from "@/redux/store";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

const PRIMARY = "#5B1A8D";

type ProfileForm = {
  name: string;
  phoneNumber: string;
  whatsappNumber: string;
};

export default function Profile() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { profile, loading, message } = useAppSelector((state: RootState) => state.profile);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ProfileForm>({
    defaultValues: {
      name: "",
      phoneNumber: "",
      whatsappNumber: "",
    },
  });

  const resolvedProfile = useMemo(() => {
    if (profile && (profile as any).user) {
      return (profile as any).user;
    }
    return profile || {};
  }, [profile]);

  const handleBack = () => router.back();

  useEffect(() => {
    dispatch(getUserProfileData());
  }, [dispatch]);

  useEffect(() => {
    reset({
      name: resolvedProfile.name || "",
      phoneNumber: resolvedProfile.number || "",
      whatsappNumber: resolvedProfile.whatsappNumber || resolvedProfile.number || "",
    });
  }, [resolvedProfile, reset]);

  const onSubmit = (data: ProfileForm) => {
    dispatch(updateUserProfileData({ name: data.name, whatsappNumber: data.whatsappNumber }));
    toast.success("Profile updated successfully");
  };

  const phoneValue = watch("phoneNumber");


  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        bgcolor: "#f5f5f5",
        display: "flex",
        justifyContent: "center",
        position: "relative",
      }}
    >
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#fff",
          pt: { xs: 7, sm: 8 },
          pb: { xs: 4, sm: 5 },
          maxWidth: 425,
          width: "100%",
          mx: "auto",
          position: "relative",
          borderLeft: "1px solid #e3f2fd",
          borderRight: "1px solid #e3f2fd",
          borderBottom: "1px solid #e3f2fd",
          overflow: "hidden",
        }}
      >
        {/* Decorative curved element at top right */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            right: 0,
            width: 150,
            height: 150,
            bgcolor: "rgba(91, 26, 141, 0.1)",
            borderRadius: "0 0 0 100%",
            zIndex: 0,
          }}
        />

        {/* Top Header Bar */}
        <GameAppBar
          title="PROFILE"
          onBack={handleBack}
          showDate={false}
          showTimeLeft={false}
          showBalance={false}
          showLogo={true}
          logoText="Rupa559"
          backgroundColor={PRIMARY}
        />

        {/* Main Content Area */}
        <Container
          component="form"
          onSubmit={handleSubmit(onSubmit)}
          maxWidth={false}
          sx={{
            px: 2,
            py: 3,
            position: "relative",
            zIndex: 1,
          }}
        >
          {/* Name Input Field */}
          <Box sx={{ mb: 0 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                py: 2,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minWidth: 40,
                  mr: 2,
                }}
              >
                <Icon
                  icon="mdi:account"
                  width={24}
                  height={24}
                  style={{ color: PRIMARY }}
                />
              </Box>
              <TextField
                fullWidth
                placeholder="Name"
                variant="standard"
                InputProps={{
                  disableUnderline: true,
                  sx: {
                    fontSize: "1rem",
                  },
                }}
                sx={{
                  "& .MuiInputBase-input": {
                    py: 0,
                    fontSize: "1rem",
                  },
                }}
                {...register("name", { required: "Name is required" })}
                error={Boolean(errors.name)}
                helperText={errors.name?.message}
              />
            </Box>
            <Divider sx={{ borderColor: "#e0e0e0" }} />
          </Box>

          {/* Phone Number Field (Disabled) */}
          <Box sx={{ mb: 0 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                py: 2,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minWidth: 40,
                  mr: 2,
                }}
              >
                <Icon
                  icon="mdi:phone"
                  width={24}
                  height={24}
                  style={{ color: PRIMARY }}
                />
              </Box>
              <Box sx={{ flex: 1, display: "flex", alignItems: "center" }}>
                <Typography
                  sx={{
                    fontSize: "1rem",
                    color: "#666",
                    flex: 1,
                  }}
                >
                  {phoneValue || "—"}
                </Typography>
                <Typography
                  sx={{
                    fontSize: "0.75rem",
                    color: "#999",
                    ml: 1,
                  }}
                >
                  (Disabled field)
                </Typography>
              </Box>
            </Box>
            <Divider sx={{ borderColor: "#e0e0e0" }} />
          </Box>

          {/* WhatsApp Number Input Field */}
          <Box sx={{ mb: 3 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                py: 2,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minWidth: 40,
                  mr: 2,
                }}
              >
                <Icon
                  icon="mdi:whatsapp"
                  width={24}
                  height={24}
                  style={{ color: "#25D366" }}
                />
              </Box>
              <TextField
                fullWidth
                placeholder="Enter Your WhatsApp Number"
                variant="standard"
                InputProps={{
                  disableUnderline: true,
                  sx: {
                    fontSize: "1rem",
                  },
                }}
                sx={{
                  "& .MuiInputBase-input": {
                    py: 0,
                    fontSize: "1rem",
                  },
                }}
                {...register("whatsappNumber", {
                  onChange: (e) => {
                    const numericValue = e.target.value.replace(/\D/g, "");
                    e.target.value = numericValue;
                    return numericValue;
                  },
                })}
              />
            </Box>
            <Divider sx={{ borderColor: "#e0e0e0" }} />
          </Box>

          {/* Update Profile Button */}
          <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
            <Button
              type="submit"
              variant="contained"
              disabled={loading}
              sx={{
                bgcolor: PRIMARY,
                color: "#fff",
                borderRadius: 2,
                px: 8,
                py: 1.5,
                fontWeight: 700,
                fontSize: "1rem",
                textTransform: "uppercase",
                minWidth: 200,
                "&:hover": { bgcolor: "#4a148c" },
                opacity: loading ? 0.8 : 1,
              }}
            >
              {loading ? "Loading..." : "Update Profile"}
            </Button>
          </Box>
        </Container>

        {/* Decorative curved element at bottom right */}
        <Box
          sx={{
            position: "absolute",
            bottom: 0,
            right: 0,
            width: 150,
            height: 150,
            bgcolor: "rgba(91, 26, 141, 0.1)",
            borderRadius: "100% 0 0 0",
            zIndex: 0,
          }}
        />
      </Box>
    </Box>
  );
}

