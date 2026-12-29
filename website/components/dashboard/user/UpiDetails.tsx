"use client";

import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { useRouter } from "next/navigation";
import {
  Box,
  Container,
  TextField,
  InputAdornment,
  Typography,
  Select,
  MenuItem,
  Button,
  CircularProgress,
} from "@mui/material";
import { Icon } from "@iconify/react";
import Image, { type StaticImageData } from "next/image";
import GameAppBar from "../custom/GameAppBar";
import { DEFAULT_GRADIENT } from "@/constants/gradients";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  getUpiDetailsData,
  saveUpiDetailsData,
} from "@/redux/slices/upiDetailsSlice";
import type { PaymentMethod } from "@/redux/services/upiDetailsService";
import { toastError, toastSuccess } from "@/utils/toast";
import GooglePayIcon from "@/assets/logo/google-pay-icon.webp";
import PhonePeIcon from "@/assets/logo/phonepe-icon.webp";
import PaytmIcon from "@/assets/logo/paytm-icon.webp";

const PRIMARY = "#5B1A8D";

const PAYMENT_METHODS: {
  value: PaymentMethod;
  label: string;
  icon: StaticImageData;
  iconWidth: number;
  iconHeight: number;
}[] = [
  { value: "gpay", label: "Google Pay", icon: GooglePayIcon, iconWidth: 26, iconHeight: 26 },
  { value: "phonepe", label: "PhonePe", icon: PhonePeIcon, iconWidth: 26, iconHeight: 26 },
  { value: "paytm", label: "Paytm", icon: PaytmIcon, iconWidth: 40, iconHeight: 22 },
];

const isUpiId = (value: string) =>
  /^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9.-]{2,}$/.test(value.trim());

const isUpiNumber = (value: string) => /^[6-9]\d{9}$/.test(value.trim());

const validateUpiValue = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return "UPI ID or UPI Number is required";
  if (isUpiId(trimmed) || isUpiNumber(trimmed)) return true;
  return "Enter a valid UPI ID (name@bank) or 10-digit UPI number";
};

type UpiFormState = {
  paymentMethod: PaymentMethod | "";
  upiName: string;
  upiId: string;
  confirmUpiId: string;
};

const inputSx = {
  "& .MuiOutlinedInput-root": {
    backgroundColor: "#fff",
    borderRadius: 3,
    boxShadow: "0 6px 16px rgba(0,0,0,0.08)",
    fontSize: "0.95rem",
    fontWeight: 500,
    px: 1,
    "& fieldset": {
      borderColor: "transparent",
    },
    "&:hover fieldset": {
      borderColor: "rgba(91, 26, 141, 0.3)",
    },
    "&.Mui-focused fieldset": {
      borderColor: PRIMARY,
    },
  },
  input: {
    py: 1.6,
    color: "#4b4361",
  },
} as const;

function PaymentMethodIcon({
  icon,
  label,
  width,
  height,
}: {
  icon: StaticImageData;
  label: string;
  width: number;
  height: number;
}) {
  return (
    <Image
      src={icon}
      alt={label}
      width={width}
      height={height}
      style={{ objectFit: "contain", width, height, flexShrink: 0 }}
    />
  );
}

function FieldIcon({ icon }: { icon: string }) {
  return (
    <Box
      sx={{
        width: 34,
        height: 34,
        borderRadius: "50%",
        bgcolor: PRIMARY,
        display: "grid",
        placeItems: "center",
        color: "#fff",
      }}
    >
      <Icon icon={icon} width={18} height={18} />
    </Box>
  );
}

export default function UpiDetails() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { details, loading, saving } = useAppSelector((state) => state.upiDetails);

  const {
    control,
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<UpiFormState>({
    defaultValues: {
      paymentMethod: "",
      upiName: "",
      upiId: "",
      confirmUpiId: "",
    },
  });

  const watchUpiId = watch("upiId");

  useEffect(() => {
    dispatch(getUpiDetailsData());
  }, [dispatch]);

  useEffect(() => {
    if (!details) return;
    const method = PAYMENT_METHODS.some((item) => item.value === details.paymentMethod)
      ? (details.paymentMethod as PaymentMethod)
      : "";
    reset({
      paymentMethod: method,
      upiName: details.upiName || "",
      upiId: details.upiId || "",
      confirmUpiId: details.upiId || "",
    });
  }, [details, reset]);

  const handleBack = () => router.back();

  const onSubmit = async (data: UpiFormState) => {
    if (!data.paymentMethod) {
      toastError("Please select a payment method");
      return;
    }

    try {
      const result = await dispatch(
        saveUpiDetailsData({
          upiName: data.upiName.trim(),
          upiId: data.upiId.trim(),
          paymentMethod: data.paymentMethod,
        })
      ).unwrap();

      toastSuccess(result?.message || "UPI details saved successfully");
    } catch (error: unknown) {
      const message =
        error && typeof error === "object" && "message" in error
          ? String((error as { message?: string }).message)
          : "Failed to save UPI details";
      toastError(message);
    }
  };

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        bgcolor: "#f4f4f7",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: 425,
          minHeight: "100vh",
          bgcolor: "#f9f8fc",
          position: "relative",
          overflow: "hidden",
          pb: 6,
        }}
      >
        <Box
          sx={{
            position: "absolute",
            top: -120,
            right: -80,
            width: 260,
            height: 260,
            borderRadius: "50%",
            bgcolor: "rgba(107, 43, 177, 0.08)",
            filter: "blur(2px)",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            bottom: -140,
            left: -100,
            width: 280,
            height: 280,
            borderRadius: "50%",
            bgcolor: "rgba(99, 78, 199, 0.06)",
            filter: "blur(2px)",
          }}
        />

        <Box sx={{ position: "relative", zIndex: 2 }}>
          <GameAppBar
            title="UPI DETAILS"
            onBack={handleBack}
            showDate={false}
            showTimeLeft={false}
            showLogo
            backgroundColor={DEFAULT_GRADIENT}
          />
        </Box>

        <Container
          maxWidth={false}
          sx={{
            px: 3,
            py: 10,
            position: "relative",
            zIndex: 1,
          }}
        >
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", pt: 8 }}>
              <CircularProgress sx={{ color: PRIMARY }} />
            </Box>
          ) : (
            <Box
              component="form"
              onSubmit={handleSubmit(onSubmit)}
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 1.5,
                mt: 1,
              }}
            >
              <Typography
                sx={{
                  color: "#6b6578",
                  fontWeight: 600,
                  fontSize: "0.95rem",
                  mb: -0.5,
                }}
              >
                Select Payment Method
              </Typography>

              <Controller
                name="paymentMethod"
                control={control}
                rules={{ required: "Please select a payment method" }}
                render={({ field }) => {
                  const selectedMethod = PAYMENT_METHODS.find(
                    (method) => method.value === field.value
                  );

                  return (
                  <Select
                    {...field}
                    displayEmpty
                    fullWidth
                    error={Boolean(errors.paymentMethod)}
                    renderValue={(value) => {
                      if (!value || !selectedMethod) return "Select payment method";
                      return selectedMethod.label;
                    }}
                    IconComponent={() => (
                      <Box sx={{ pr: 1.5, display: "flex", alignItems: "center" }}>
                        <Icon icon="mdi:chevron-down" width={22} height={22} color="#888" />
                      </Box>
                    )}
                    startAdornment={
                      <InputAdornment position="start">
                        {selectedMethod ? (
                          <PaymentMethodIcon
                            icon={selectedMethod.icon}
                            label={selectedMethod.label}
                            width={selectedMethod.iconWidth}
                            height={selectedMethod.iconHeight}
                          />
                        ) : (
                          <Icon icon="mdi:credit-card-outline" width={22} height={22} color="#333" />
                        )}
                      </InputAdornment>
                    }
                    sx={{
                      backgroundColor: "#fff",
                      borderRadius: 3,
                      boxShadow: "0 6px 16px rgba(0,0,0,0.08)",
                      fontSize: "0.95rem",
                      fontWeight: 500,
                      color: field.value ? "#4b4361" : "#9aa0a6",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: "transparent",
                      },
                      "&:hover .MuiOutlinedInput-notchedOutline": {
                        borderColor: "rgba(91, 26, 141, 0.3)",
                      },
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: PRIMARY,
                      },
                      "& .MuiSelect-select": {
                        py: 1.7,
                        pl: 1,
                      },
                    }}
                  >
                    <MenuItem value="" disabled>
                      Select payment method
                    </MenuItem>
                    {PAYMENT_METHODS.map((method) => (
                      <MenuItem key={method.value} value={method.value}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                          <PaymentMethodIcon
                            icon={method.icon}
                            label={method.label}
                            width={method.iconWidth}
                            height={method.iconHeight}
                          />
                          {method.label}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                  );
                }}
              />
              {errors.paymentMethod && (
                <Typography sx={{ color: "#d32f2f", fontSize: "0.75rem", mt: -1, ml: 1 }}>
                  {errors.paymentMethod.message}
                </Typography>
              )}

              <TextField
                fullWidth
                placeholder="Enter UPI Name"
                {...register("upiName", {
                  required: "UPI name is required",
                  minLength: { value: 2, message: "Enter a valid name" },
                })}
                error={Boolean(errors.upiName)}
                helperText={errors.upiName?.message || " "}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <FieldIcon icon="mdi:account" />
                    </InputAdornment>
                  ),
                }}
                sx={inputSx}
              />

              <TextField
                fullWidth
                placeholder="Enter UPI ID or UPI Number"
                {...register("upiId", { validate: validateUpiValue })}
                error={Boolean(errors.upiId)}
                helperText={errors.upiId?.message || " "}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <FieldIcon icon="mdi:pound" />
                    </InputAdornment>
                  ),
                }}
                sx={inputSx}
              />

              <TextField
                fullWidth
                placeholder="Confirm UPI ID or UPI Number"
                {...register("confirmUpiId", {
                  required: "Please confirm UPI ID or number",
                  validate: (value) =>
                    value.trim() === watchUpiId.trim() ||
                    "UPI ID / Number must match",
                })}
                error={Boolean(errors.confirmUpiId)}
                helperText={errors.confirmUpiId?.message || " "}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <FieldIcon icon="mdi:pound" />
                    </InputAdornment>
                  ),
                }}
                sx={inputSx}
              />

              <Box
                sx={{
                  bgcolor: "#FFF6D6",
                  borderLeft: "4px solid #E8C547",
                  borderRadius: 1.5,
                  px: 1.5,
                  py: 1.25,
                  mt: -0.5,
                }}
              >
                <Typography
                  sx={{
                    fontSize: "0.78rem",
                    color: "#6b5b2a",
                    lineHeight: 1.55,
                    fontWeight: 500,
                  }}
                >
                  Enter either UPI ID or UPI Number in the same field
                  <br />
                  UPI ID format: username@provider (e.g., john@paytm, john@ybl)
                  <br />
                  UPI Number: 10-digit mobile number (e.g., 9876543210)
                </Typography>
              </Box>

              <Box sx={{ display: "flex", justifyContent: "center", mt: 1.5 }}>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={saving}
                  sx={{
                    bgcolor: PRIMARY,
                    color: "#fff",
                    px: 7,
                    py: 1.15,
                    minWidth: 168,
                    borderRadius: 2,
                    fontWeight: 800,
                    fontSize: "0.95rem",
                    letterSpacing: 0.8,
                    textTransform: "uppercase",
                    boxShadow: "0 8px 20px rgba(91, 26, 141, 0.35)",
                    "&:hover": { bgcolor: "#4a1575" },
                    "&:disabled": { bgcolor: PRIMARY, opacity: 0.7 },
                  }}
                >
                  {saving ? "Saving..." : "SAVE"}
                </Button>
              </Box>
            </Box>
          )}
        </Container>
      </Box>
    </Box>
  );
}
