"use client";

import React, { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { useRouter } from "next/navigation";
import {
  Box,
  Container,
  TextField,
  Button,
  Typography,
  FormControl,
  Select,
  MenuItem,
  Dialog,
  DialogContent,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Alert,
  CircularProgress,
} from "@mui/material";
import { Icon } from "@iconify/react";
import Image, { type StaticImageData } from "next/image";
import GameAppBar from "@/components/dashboard/custom/GameAppBar";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { submitWithdrawAsync } from "@/redux/services/withdrawService";
import { toastSuccess, toastError } from "@/utils/toast";
import GooglePayIcon from "@/assets/logo/google-pay-icon.webp";
import PhonePeIcon from "@/assets/logo/phonepe-icon.webp";
import PaytmIcon from "@/assets/logo/paytm-icon.webp";

const PRIMARY = "#5B1A8D";

const PAYMENT_METHODS: {
  value: string;
  label: string;
  icon?: string;
  image?: StaticImageData;
  imageWidth?: number;
  imageHeight?: number;
}[] = [
  {
    value: "gpay",
    label: "Google Pay",
    image: GooglePayIcon,
    imageWidth: 32,
    imageHeight: 32,
  },
  {
    value: "phonepe",
    label: "PhonePe",
    image: PhonePeIcon,
    imageWidth: 32,
    imageHeight: 32,
  },
  {
    value: "paytm",
    label: "Paytm",
    image: PaytmIcon,
    imageWidth: 42,
    imageHeight: 22,
  },
  { value: "bank", label: "Bank", icon: "mdi:bank" },
];

const TERMS_AND_CONDITIONS = [
  "Minimum Withdrawal is 500/- Rs.",
  "Maximum Withdrawal is 50,000/- Rs.",
  "Above 50,000/- you have to request us manually.",
  "Withdrawal Request timing is 10:00 AM to 7:00 PM.",
  "Process time is 12-24 hours.",
  "Withdrawal is available on all days except national holidays.",
];

function PaymentMethodVisual({
  method,
}: {
  method: (typeof PAYMENT_METHODS)[number];
}) {
  if (method.image) {
    const width = method.imageWidth || 32;
    const height = method.imageHeight || 32;
    return (
      <Image
        src={method.image}
        alt={method.label}
        width={width}
        height={height}
        style={{ objectFit: "contain", width, height, flexShrink: 0 }}
      />
    );
  }

  return (
    <Icon
      icon={method.icon || "mdi:bank"}
      width={28}
      height={28}
      style={{ color: PRIMARY }}
    />
  );
}

export default function WithdrawFund() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector((state) => state.withdraw);
  const [showTermsModal, setShowTermsModal] = useState<boolean>(true);
  const [hasAgreedToTerms, setHasAgreedToTerms] = useState<boolean>(false);

  type WithdrawFormValues = {
    amount: string;
    paymentMethod: string;
  };

  const {
    control,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors },
  } = useForm<WithdrawFormValues>({
    defaultValues: {
      amount: "",
      paymentMethod: "",
    },
  });

  const amount = watch("amount");
  const paymentMethod = watch("paymentMethod");

  const handleBack = () => router.back();

  const handleWithdraw = handleSubmit(async (values) => {
    if (!hasAgreedToTerms) {
      setShowTermsModal(true);
      return;
    }

    const withdrawAmount = Number(values.amount);

    try {
      const result = await dispatch(
        submitWithdrawAsync({
          amount: withdrawAmount,
          method: values.paymentMethod,
        })
      ).unwrap();

      toastSuccess(
        result?.message || "Withdrawal request submitted successfully"
      );
      reset();
      setHasAgreedToTerms(false);
    } catch (error: any) {
      toastError(error || "Failed to submit withdraw request");
    }
  });

  const handleAgreeAndContinue = () => {
    setShowTermsModal(false);
    setHasAgreedToTerms(true);
  };

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        bgcolor: "#f5f5f5",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#f5f5f5",
          pt: { xs: 7, sm: 8 },
          pb: { xs: 4, sm: 5 },
          maxWidth: 425,
          width: "100%",
          mx: "auto",
        }}
      >
        {/* Top Header Bar */}
        <GameAppBar
          title="WITHDRAW FUND"
          onBack={handleBack}
          showDate={false}
          showTimeLeft={false}
          showBalance={false}
          showLogo={true}
          logoText="Rupa999"
          backgroundColor={PRIMARY}
        />

        {/* Main Content Area */}
        <Container
          component="form"
          onSubmit={handleWithdraw}
          maxWidth={false}
          sx={{
            px: 2,
            py: 3,
          }}
        >
          {/* Information Banner */}
          <Alert
            severity="warning"
            icon={<Icon icon="mdi:information" width={24} height={24} />}
            sx={{
              mb: 3,
              borderRadius: 2,
              bgcolor: "#fff3cd",
              color: "#856404",
              borderLeft: "4px solid #ffc107",
              "& .MuiAlert-icon": {
                color: "#856404",
              },
            }}
          >
            <Typography
              sx={{
                fontSize: "0.85rem",
                fontWeight: 500,
              }}
            >
              For withdraw please add details first!
            </Typography>
          </Alert>

          {/* Payment Method Icons */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-around",
              alignItems: "center",
              mb: 3,
              gap: 1,
            }}
          >
            {PAYMENT_METHODS.map((method) => (
              <Box
                key={method.value}
                onClick={() =>
                  setValue("paymentMethod", method.value, {
                    shouldValidate: true,
                  })
                }
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 0.5,
                  cursor: "pointer",
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor:
                    paymentMethod === method.value
                      ? "rgba(91, 26, 141, 0.1)"
                      : "transparent",
                  border:
                    paymentMethod === method.value
                      ? `2px solid ${PRIMARY}`
                      : "2px solid transparent",
                  transition: "all 0.2s",
                  "&:hover": {
                    bgcolor: "rgba(91, 26, 141, 0.05)",
                  },
                }}
              >
                <Box
                  sx={{
                    width: 50,
                    height: 50,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "50%",
                    bgcolor: "#fff",
                    border: `1px solid ${PRIMARY}`,
                  }}
                >
                  <PaymentMethodVisual method={method} />
                </Box>
                <Typography
                  sx={{
                    fontSize: "0.7rem",
                    color: "#666",
                    fontWeight: 500,
                    textAlign: "center",
                  }}
                >
                  {method.label}
                </Typography>
              </Box>
            ))}
          </Box>

          {/* Enter Amount Input */}
          <Box sx={{ mb: 2 }}>
            <Controller
              name="amount"
              control={control}
              rules={{
                required: "Please enter a valid amount.",
                validate: {
                  positive: (value) =>
                    Number(value) > 0 || "Please enter a valid amount.",
                  min: (value) =>
                    Number(value) >= 100 ||
                    "Minimum withdrawal amount is ₹100",
                  max: (value) =>
                    Number(value) <= 10000 ||
                    "Maximum withdrawal amount is ₹10,000 per transaction",
                },
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  placeholder="Enter amount"
                  type="text"
                  onChange={(e) => {
                    const numericValue = e.target.value.replace(/\D/g, "");
                    field.onChange(numericValue);
                  }}
                  error={!!errors.amount}
                  helperText={errors.amount?.message}
                  sx={{
                    bgcolor: "#fff",
                    borderRadius: 2,
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      height: 48,
                      "& fieldset": {
                        borderColor: "#e0e0e0",
                        borderWidth: 1,
                      },
                      "&:hover fieldset": {
                        borderColor: PRIMARY,
                      },
                      "&.Mui-focused fieldset": {
                        borderColor: PRIMARY,
                      },
                    },
                    "& .MuiInputBase-input": {
                      fontSize: "0.95rem",
                    },
                  }}
                />
              )}
            />
          </Box>

          {/* Select Payment Method Dropdown */}
          <Box sx={{ mb: 3 }}>
            <Controller
              name="paymentMethod"
              control={control}
              rules={{ required: "Please select a payment method." }}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.paymentMethod}>
                  <Select
                    {...field}
                    value={field.value || ""}
                    displayEmpty
                    renderValue={(value) => {
                      const selected = PAYMENT_METHODS.find(
                        (method) => method.value === value
                      );
                      if (!selected) {
                        return (
                          <Typography sx={{ color: "#999" }}>
                            Select payment method
                          </Typography>
                        );
                      }
                      return (
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                          <PaymentMethodVisual method={selected} />
                          {selected.label}
                        </Box>
                      );
                    }}
                    sx={{
                      bgcolor: "#fff",
                      borderRadius: 2,
                      height: 48,
                      "& .MuiSelect-select": {
                        py: 1.5,
                        display: "flex",
                        alignItems: "center",
                        fontSize: "0.95rem",
                        color: field.value ? "#333" : "#999",
                      },
                      "& fieldset": {
                        borderColor: "#e0e0e0",
                      },
                      "&:hover fieldset": {
                        borderColor: PRIMARY,
                      },
                      "&.Mui-focused fieldset": {
                        borderColor: PRIMARY,
                      },
                    }}
                    IconComponent={() => (
                      <Icon
                        icon="mdi:chevron-down"
                        width={24}
                        height={24}
                        style={{ color: PRIMARY, marginRight: 8 }}
                      />
                    )}
                  >
                    <MenuItem value="" disabled>
                      <Typography sx={{ color: "#999" }}>
                        Select payment method
                      </Typography>
                    </MenuItem>
                    {PAYMENT_METHODS.map((method) => (
                      <MenuItem key={method.value} value={method.value}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                          <PaymentMethodVisual method={method} />
                          {method.label}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.paymentMethod && (
                    <Typography
                      sx={{
                        color: "#d32f2f",
                        fontSize: "0.75rem",
                        mt: 0.5,
                        ml: 1,
                      }}
                    >
                      {errors.paymentMethod.message}
                    </Typography>
                  )}
                </FormControl>
              )}
            />
          </Box>

          {/* Withdraw Button */}
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <Button
              variant="contained"
              type="submit"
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
              }}
            >
              {loading ? (
                <CircularProgress size={22} sx={{ color: "#fff" }} />
              ) : (
                "WITHDRAW"
              )}
            </Button>
          </Box>
        </Container>

        {/* Terms & Conditions Modal */}
        <Dialog
          open={showTermsModal}
          onClose={hasAgreedToTerms ? () => setShowTermsModal(false) : undefined}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: "16px 16px 0 0",
              maxWidth: "425px",
              margin: 0,
              position: "absolute",
              bottom: 0,
              left: "50%",
              transform: "translateX(-50%)",
            },
          }}
          slotProps={{
            backdrop: {
              sx: {
                backgroundColor: "rgba(0, 0, 0, 0.5)",
              },
            },
          }}
          disableEscapeKeyDown={!hasAgreedToTerms}
        >
          {/* Top Handle */}
          <Box
            sx={{
              width: 40,
              height: 4,
              bgcolor: "#e0e0e0",
              borderRadius: 2,
              mx: "auto",
              mt: 1.5,
              mb: 1,
            }}
          />

          <DialogContent sx={{ p: 3, pt: 1 }}>
            {/* Title */}
            <Typography
              sx={{
                fontSize: "1.25rem",
                fontWeight: 700,
                color: "#000",
                // mb: 2,
                textAlign: "center",
              }}
            >
              Terms & Conditions
            </Typography>

            {/* Terms List */}
            <List sx={{ pb: 1 }}>
              {TERMS_AND_CONDITIONS.map((term, index) => (
                <ListItem
                  key={index}
                  sx={{
                    px: 0,
                    // py: 1,
                    alignItems: "flex-start",
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 30,
                      mt: 1,
                    }}
                  >
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        bgcolor: PRIMARY,
                      }}
                    />
                  </ListItemIcon>
                  <ListItemText
                    primary={term}
                    primaryTypographyProps={{
                      fontSize: "0.9rem",
                      color: "#333",
                      fontWeight: 400,
                    }}
                  />
                </ListItem>
              ))}
            </List>

            {/* I AGREE & CONTINUE Button */}
            <Button
              variant="contained"
              fullWidth
              onClick={handleAgreeAndContinue}
              sx={{
                bgcolor: PRIMARY,
                color: "#fff",
                borderRadius: 2,
                fontWeight: 700,
                fontSize: "1rem",
                textTransform: "uppercase",
                mt: 2,
                "&:hover": { bgcolor: "#4a148c" },
              }}
            >
              I AGREE & CONTINUE
            </Button>
          </DialogContent>
        </Dialog>
      </Box>
    </Box>
  );
}

