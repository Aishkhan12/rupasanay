 "use client";

import React from "react";
import { Box, Container, TextField, InputAdornment } from "@mui/material";
import { useForm } from "react-hook-form";
import {
  AccountBalance as AccountBalanceIcon,
  PersonOutline as PersonOutlineIcon,
  Tag as TagIcon,
  AllInclusive as AllInclusiveIcon,
} from "@mui/icons-material";
import { useRouter } from "next/navigation";
import GameAppBar from "../custom/GameAppBar";
import GradientButton from "../custom/GradientButton";
import { DEFAULT_GRADIENT } from "@/constants/gradients";

const PRIMARY = "#5B1A8D";

const fieldConfig = [
  {
    name: "bankName",
    placeholder: "Bank Name",
    icon: <AccountBalanceIcon width='30px' height='30px' />,
    rules: { required: "Bank name is required" },
  },
  {
    name: "accountHolder",
    placeholder: "Enter Account Holder Name",
    icon: <PersonOutlineIcon width='30px' height='30px' />,
    rules: { required: "Account holder name is required" },
  },
  {
    name: "accountNumber",
    placeholder: "Enter Account Number",
    icon: <TagIcon width='30px' height='30px' />,
    rules: {
      required: "Account number is required",
      minLength: { value: 6, message: "Must be at least 6 digits" },
    },
  },
  {
    name: "confirmAccountNumber",
    placeholder: "Confirm Account Number",
    icon: <TagIcon width='30px' height='30px' />,
    rules: { required: "Please confirm account number" },
  },
  {
    name: "ifsc",
    placeholder: "Enter IFSC Code",
    icon: <AllInclusiveIcon width='30px' height='30px' />,
    rules: {
      required: "IFSC is required",
      pattern: {
        value: /^[A-Z]{4}0[A-Z0-9]{6}$/i,
        message: "Enter a valid IFSC (e.g., HDFC0001234)",
      },
    },
  },
] as const;

type BankFormState = Record<(typeof fieldConfig)[number]["name"], string>;

export default function BankDetail() {
  const router = useRouter();
  const handleBack = () => router.back();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BankFormState>({
    defaultValues: {
      bankName: "",
      accountHolder: "",
      accountNumber: "",
      confirmAccountNumber: "",
      ifsc: "",
    },
  });

  const watchAccountNumber = watch("accountNumber");

  const onSubmit = async (data: BankFormState) => {
    // Placeholder submit handler for UI-only screen
    console.log("Bank details form data:", data);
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
        {/* Subtle floating circles for background depth */}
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

        {/* Header */}
        <Box
          sx={{
            position: "relative",
            zIndex: 2,
          }}
        >
          <GameAppBar
            title="BANK DETAILS"
            onBack={handleBack}
            showDate={false}
            showTimeLeft={false}
            showLogo
            backgroundColor={DEFAULT_GRADIENT}
          />
        </Box>

        {/* Form */}
        <Container
          maxWidth={false}
          sx={{
            px: 3,
            py: 10,
            position: "relative",
            zIndex: 1,
          }}
        >
          <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 1,
              mt: 1,
            }}
          >
            {fieldConfig.map((field) => (
              <TextField
                key={field.name}
                fullWidth
                placeholder={field.placeholder}
                {...register(field.name as keyof BankFormState, {
                  ...field.rules,
                  ...(field.name === "confirmAccountNumber"
                    ? {
                        validate: (value) =>
                          value === watchAccountNumber ||
                          "Account numbers must match",
                      }
                    : {}),
                })}
                error={Boolean(errors[field.name as keyof BankFormState])}
                helperText={
                  errors[field.name as keyof BankFormState]?.message || " "
                }
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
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
                        {field.icon}
                      </Box>
                    </InputAdornment>
                  ),
                }}
                sx={{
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
                }}
              />
            ))}

            <GradientButton
              type="submit"
              loading={isSubmitting}
              loadingText="Saving..."
            >
              Save
            </GradientButton>
          </Box>
        </Container>
      </Box>
    </Box>
  );
}
