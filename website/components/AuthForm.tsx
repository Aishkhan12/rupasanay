"use client";

import React, { useState } from "react";
import {
  Box,
  Button,
  Container,
  IconButton,
  InputAdornment,
  Typography,
  Alert,
} from "@mui/material";
import LoadingButton from "@/components/LoadingButton";
import { Visibility, VisibilityOff, WhatsApp } from "@mui/icons-material";
import appbarlogo from "@/assets/logo/rupalogo.png";
import { useRouter } from "next/navigation";
import { useForm, FormProvider, SubmitHandler } from "react-hook-form";
import RHFTextField from "@/app/hook-form/RHFTextField";
import { AuthFormConfig, FormFieldConfig } from "@/types/form.types";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { loginUser } from "@/redux/slices/authSlice";
import type { RootState } from "@/redux/store";
import Image from "next/image";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

interface AuthFormProps {
  config: AuthFormConfig;
}

type FormValues = Record<string, string>;

/* -------------------------------------------------------------------------- */
/*                                COMPONENT                                   */
/* -------------------------------------------------------------------------- */

export default function AuthForm({ config }: AuthFormProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const {
    loading: authLoading,
    error: authError,
    isAuthenticated,
  } = useAppSelector((state: RootState) => state.auth);
  const {
    brandName,
    title,
    fields,
    submitButtonText,
    onSubmit,
    backgroundColor = "#6B2C91",
    primaryColor = "#6B2C91",
    customLogo,
  } = config;

  console.log("fields", fields);

  const methods = useForm<FormValues>({
    defaultValues: fields.reduce((acc, field) => {
      acc[field.id] = "";
      return acc;
    }, {} as FormValues),
    mode: "onChange",
  });

  // Get validation rules for a field
  const getValidationRules = (field: FormFieldConfig) => {
    if (field.type === "tel") {
      return {
        required: field.required ? "Mobile number is required" : false,
        pattern: {
          value: /^[0-9]{10}$/,
          message: "Enter valid 10 digit number",
        },
        validate: (value: string) => {
          if (!value)
            return field.required ? "Mobile number is required" : true;
          if (!/^\d+$/.test(value)) return "Only numbers are allowed";
          if (value.length !== 10) return "Enter valid 10 digit number";
          return true;
        },
      };
    }
    if (field.type === "password") {
      return {
        required: field.required ? "Password is required" : false,
      };
    }
    return {
      required: field.required ? "This field is required" : false,
    };
  };

  const [passwordVisibility, setPasswordVisibility] = useState<
    Record<string, boolean>
  >(
    fields.reduce((acc, field) => {
      if (field.type === "password" && field.showPasswordToggle) {
        acc[field.id] = false;
      }
      return acc;
    }, {} as Record<string, boolean>)
  );

  const togglePasswordVisibility = (fieldId: string) => {
    setPasswordVisibility((prev) => ({
      ...prev,
      [fieldId]: !prev[fieldId],
    }));
  };

  const handleSubmit: SubmitHandler<FormValues> = async (data) => {
    try {
      // If custom onSubmit is provided, use it, otherwise use Redux login
      if (onSubmit) {
        await onSubmit(data);
      } else {
        // Default: Use Redux login for login forms
        const loginData = {
          number: data.mobile || "",
          password: data.password || "",
        };

        if (loginData.number && loginData.password) {
          // Dispatch login action and wait for it to complete
          const result = await dispatch(loginUser(loginData)).unwrap();
          console.log("result", result);

          // Check if login was successful (check both result and localStorage)
          const token = result?.access_token;
          console.log("token", token);

          // Redirect to GameDashboard if we have a token
          // if (result?.success === true) {
          router.push("/game-dashboard");
          console.log("result?.message", result?.message);
          // toast.success(result?.message);
          // } else {
          //   // toast.error(result?.message);
          // }
        }
      }
    } catch (error) {
      // Error is handled by Redux state (authError)
      console.error("Login error:", error);
    }
  };

  const handleTelChange =
    (fieldId: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
      // Only allow numeric input
      const value = e.target.value.replace(/\D/g, "");
      // Limit to 10 digits
      const limitedValue = value.slice(0, 10);
      // Update the event target value for immediate visual feedback
      e.target.value = limitedValue;
      // Update form value
      methods.setValue(fieldId, limitedValue, { shouldValidate: true });
    };

  const renderField = (field: FormFieldConfig) => {
    const Icon = field.icon;
    const isPassword = field.type === "password";
    const showToggle = isPassword && field.showPasswordToggle;
    const isVisible = showToggle ? passwordVisibility[field.id] : true;
    const inputType = isPassword
      ? isVisible
        ? "text"
        : "password"
      : field.type;
    const isTel = field.type === "tel";

    return (
      <RHFTextField
        key={field.id}
        name={field.id}
        placeholder={field.placeholder}
        helperText={undefined}
        type={inputType}
        rules={getValidationRules(field)}
        onChange={isTel ? handleTelChange(field.id) : undefined}
        inputProps={
          isTel
            ? {
                inputMode: "numeric",
                pattern: "[0-9]*",
                maxLength: 10,
              }
            : undefined
        }
        InputProps={{
          startAdornment: Icon ? (
            <InputAdornment position="start">
              <Icon sx={{ color: primaryColor }} />
            </InputAdornment>
          ) : undefined,
          endAdornment: showToggle ? (
            <InputAdornment position="end">
              <IconButton
                onClick={() => togglePasswordVisibility(field.id)}
                edge="end"
              >
                {passwordVisibility[field.id] ? (
                  <VisibilityOff />
                ) : (
                  <Visibility />
                )}
              </IconButton>
            </InputAdornment>
          ) : undefined,
        }}
        sx={inputStyle(primaryColor)}
      />
    );
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: backgroundColor,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        px: 2,
      }}
    >
      <Container
        maxWidth={false}
        sx={{
          maxWidth: 420,
          bgcolor: "#fff",
          borderRadius: 4,
          py: 4,
          px: 3,
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Decorative circles */}
        <Box
          sx={{
            position: "absolute",
            top: -40,
            right: -40,
            width: 120,
            height: 120,
            bgcolor: primaryColor,
            opacity: 0.1,
            borderRadius: "50%",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            bottom: -50,
            left: -50,
            width: 140,
            height: 140,
            bgcolor: primaryColor,
            opacity: 0.08,
            borderRadius: "50%",
          }}
        />

        {/* LOGO */}
        <Box
          textAlign="center"
          mb={1}
          onClick={() => router.push("/")}
          sx={{ cursor: "pointer" }}
        >
          <Image src={appbarlogo} alt={brandName} width={180} height={180} />
          {/* <Typography
            sx={{
              fontWeight: 700,
              fontSize: "1.2rem",
              color: primaryColor,
            }}
          >
            {brandName}
          </Typography> */}
        </Box>

        {/* FORM */}
        <FormProvider {...methods}>
          <Box component="form" onSubmit={methods.handleSubmit(handleSubmit)}>
            {/* Error Alert */}
            {authError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {authError}
              </Alert>
            )}

            {fields.map(renderField)}

            {/* ACTION LINKS - Login specific */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                gap: 1,
                mb: 3,
              }}
            >
              <Button
                startIcon={<WhatsApp sx={{ color: "#25D366" }} />}
                sx={outlineButtonStyle(primaryColor)}
              >
                Contact Admin
              </Button>

              <Button sx={outlineButtonStyle(primaryColor)}>
                Forgot Password?
              </Button>
            </Box>

            {/* SUBMIT BUTTON */}
            <LoadingButton
              type="submit"
              fullWidth
              loading={authLoading}
              variant="contained"
              sx={loginButtonStyle(primaryColor)}
            >
              {submitButtonText.toUpperCase()}
            </LoadingButton>

            {/* REGISTRATION - Login specific */}
            <Box
              sx={{
                mt: 3,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 1,
              }}
            >
              <Typography sx={{ color: "#777", fontSize: "0.9rem" }}>
                New User?
              </Typography>
              <Button
                onClick={() => router.push("/register")}
                sx={registerButtonStyle(primaryColor)}
              >
                REGISTRATION
              </Button>
            </Box>
          </Box>
        </FormProvider>
      </Container>
    </Box>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const inputStyle = (primaryColor: string) => ({
  mb: 2,
  "& .MuiOutlinedInput-root": {
    height: 52,
    borderRadius: "30px",
    "& fieldset": {
      borderColor: primaryColor,
      borderWidth: 1.5,
    },
    "&:hover fieldset": {
      borderColor: primaryColor,
    },
    "&.Mui-focused fieldset": {
      borderColor: primaryColor,
    },
  },
  "& .MuiInputBase-input::placeholder": {
    color: "#9E9E9E",
    opacity: 1,
  },
});

const outlineButtonStyle = (primaryColor: string) => ({
  borderRadius: "30px",
  border: `1.5px solid ${primaryColor}`,
  color: primaryColor,
  px: 2,
  fontSize: "0.85rem",
  textTransform: "none",
});

const loginButtonStyle = (primaryColor: string) => ({
  mt: 1,
  py: 1.4,
  borderRadius: "30px",
  fontWeight: 700,
  fontSize: "1rem",
  color: "#fff",
  bgcolor: primaryColor,
  "&:hover": {
    bgcolor: primaryColor,
    opacity: 0.9,
  },
});

const registerButtonStyle = (primaryColor: string) => ({
  borderRadius: "30px",
  px: 3,
  py: 0.7,
  fontSize: "0.85rem",
  fontWeight: 600,
  color: "#fff",
  bgcolor: primaryColor,
  "&:hover": {
    bgcolor: primaryColor,
    opacity: 0.9,
  },
});
