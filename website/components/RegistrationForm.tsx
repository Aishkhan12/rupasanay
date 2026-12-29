'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  Box,
  Container,
  Button,
  InputAdornment,
  IconButton,
  Typography,
} from '@mui/material'
import { Visibility, VisibilityOff } from '@mui/icons-material'
import { useForm, FormProvider, SubmitHandler } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import RHFTextField from '@/app/hook-form/RHFTextField'
import appbarlogo from '@/assets/logo/rupalogo.png'
import { AuthFormConfig, FormFieldConfig } from '@/types/form.types'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import {
  clearOtpStatus,
  clearRegisterStatus,
  registerUser,
  requestLoginOtp,
} from '@/redux/slices/authSlice'

interface AuthFormProps {
  config: AuthFormConfig
}

type FormValues = Record<string, string>

export default function RegistrationForm({ config }: AuthFormProps) {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const {
    registering,
    registerError,
    registerMessage,
    otpRequesting,
    otpRequestError,
    otpRequestMessage,
  } = useAppSelector((state) => state.auth)
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    dispatch(clearRegisterStatus())
    dispatch(clearOtpStatus())
    return () => {
      dispatch(clearRegisterStatus())
      dispatch(clearOtpStatus())
    }
  }, [dispatch])

  const {
    brandName,
    logoLetter,
    title,
    fields,
    submitButtonText,
    onSubmit,
    showBrandName = true,
    showLogo = true,
    backgroundColor = '#6B2C91',
    primaryColor = '#6B2C91',
    secondaryColor = '#FFD700',
    customLogo,
  } = config

  const methods = useForm<FormValues>({
    defaultValues: useMemo(
      () =>
        fields.reduce((acc, field) => {
          acc[field.id] = ''
          return acc
        }, {} as FormValues),
      [fields]
    ),
    mode: 'onChange',
  })

  // Get validation rules for a field
  const getValidationRules = (field: FormFieldConfig) => {
    if (field.type === 'tel') {
      return {
        required: field.required ? 'This field is required' : false,
        pattern: {
          value: /^\d{10}$/,
          message: 'Contact number must be exactly 10 digits',
        },
        validate: (value: string) => {
          if (!value) return field.required ? 'This field is required' : true
          if (!/^\d+$/.test(value)) return 'Only numbers are allowed'
          if (value.length !== 10) return 'Contact number must be exactly 10 digits'
          return true
        },
      }
    }
    if (field.id === 'password') {
      return {
        required: field.required ? 'Password is required' : false,
        pattern: {
          value: /^(\d{4}|\d{6})$/,
          message: 'Password must be 4 or 6 digits',
        },
      }
    }
    if (field.id === 'confirmPassword') {
      return {
        required: field.required ? 'Please confirm your password' : false,
        validate: (value: string) =>
          value === methods.getValues('password') || 'Passwords must match',
      }
    }
    return {
      required: field.required ? 'This field is required' : false,
    }
  }

  const [passwordVisibility, setPasswordVisibility] = useState<Record<string, boolean>>(
    fields.reduce((acc, field) => {
      if (field.type === 'password' && field.showPasswordToggle) {
        acc[field.id] = false
      }
      return acc
    }, {} as Record<string, boolean>)
  )

  const togglePasswordVisibility = (fieldId: string) => {
    setPasswordVisibility((prev) => ({
      ...prev,
      [fieldId]: !prev[fieldId],
    }))
  }

  const handleSubmit: SubmitHandler<FormValues> = async (data) => {
    setFormError(null)
    // basic password confirmation check when field present
    if (data.password && data.confirmPassword && data.password !== data.confirmPassword) {
      setFormError('Passwords do not match')
      return
    }

    try {
      const name = data.name || data.fullName || ''
      const mobile = data.mobile || data.number || ''
      const password = data.password || ''

      await dispatch(registerUser({ name, mobile, password })).unwrap()

      if (mobile) {
        try {
          await dispatch(requestLoginOtp({ number: mobile })).unwrap()
        } catch {
          // Registration succeeded; still send user to OTP screen
        }
        router.push(`/verify-otp?mobile=${encodeURIComponent(mobile)}`)
      }

      if (onSubmit) {
        await onSubmit(data)
      }
      setFormError(null)
    } catch (error) {
      const message =
        error instanceof Error ? error.message : typeof error === 'string' ? error : 'Registration failed'
      setFormError(message)
    }
  }

  const handleTelChange = (fieldId: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    // Only allow numeric input
    const value = e.target.value.replace(/\D/g, '')
    // Limit to 10 digits
    const limitedValue = value.slice(0, 10)
    // Update the event target value for immediate visual feedback
    e.target.value = limitedValue
    // Update form value
    methods.setValue(fieldId, limitedValue, { shouldValidate: true })
  }

  // Password is a 4 or 6 digit PIN: keep only digits, max 6
  const handlePinChange = (fieldId: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const limitedValue = e.target.value.replace(/\D/g, '').slice(0, 6)
    e.target.value = limitedValue
    methods.setValue(fieldId, limitedValue, { shouldValidate: true })
  }

  const renderField = (field: FormFieldConfig) => {
    const Icon = field.icon
    const isPassword = field.type === 'password'
    const showToggle = isPassword && field.showPasswordToggle
    const isVisible = showToggle ? passwordVisibility[field.id] : true
    // Fix password visibility: when visible, show as text; when hidden, show as password
    const inputType = isPassword ? (isVisible ? 'text' : 'password') : field.type
    const isTel = field.type === 'tel'

    return (
      <RHFTextField
        key={field.id}
        name={field.id}
        label={field.label}
        helperText={undefined}
        placeholder={field.placeholder}
        type={inputType}
        required={field.required}
        variant="outlined"
        rules={getValidationRules(field)}
        onChange={
          isTel ? handleTelChange(field.id) : isPassword ? handlePinChange(field.id) : undefined
        }
        inputProps={
          isTel || isPassword
            ? {
                inputMode: 'numeric',
                pattern: '[0-9]*',
                maxLength: isTel ? 10 : 6,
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
                aria-label="toggle password visibility"
                sx={{ color: primaryColor }}
              >
                {passwordVisibility[field.id] ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ) : undefined,
        }}
        InputLabelProps={{
          sx: {
            color: '#9E9E9E',
            '&.Mui-focused': {
              color: primaryColor,
            },
          },
        }}
        sx={{
          mb: 2,
          '& .MuiOutlinedInput-root': {
            borderRadius: 1,
            fontSize: '0.95rem',
            '& fieldset': {
              borderColor: '#E0E0E0',
            },
            '&:hover fieldset': {
              borderColor: primaryColor,
            },
            '&.Mui-focused fieldset': {
              borderColor: primaryColor,
            },
          },
          '& .MuiInputBase-input': {
            fontSize: '0.95rem',
            padding: '14px 14px',
          },
          '& .MuiInputBase-input::placeholder': {
            color: '#9E9E9E',
            opacity: 1,
            fontSize: '0.95rem',
          },
          '& .MuiInputLabel-root': {
            fontSize: '0.95rem',
          },
          '& .MuiInputLabel-root.Mui-focused': {
            color: primaryColor,
          },
        }}
      />
    )
  }

  const renderLogo = () => {
    if (customLogo) {
      return customLogo
    }

    if (!showLogo) {
      return null
    }

    return (
      <Box
        onClick={() => router.push('/')}
        sx={{ textAlign: 'center', mb: 0.5, cursor: 'pointer' }}
      >
        <Image src={appbarlogo} alt={brandName} width={180} height={180} />
      </Box>
    )
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: backgroundColor,
        p: 2,
      }}
    >
      <Container
        maxWidth={false}
        sx={{
          maxWidth: '425px',
          width: '100%',
          bgcolor: 'white',
          borderRadius: 2,
          p: 3,
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
        }}
      >
        {/* Decorative circles */}
        <Box
          sx={{
            position: 'absolute',
            top: -30,
            right: -30,
            width: 100,
            height: 100,
            borderRadius: '50%',
            bgcolor: 'rgba(173, 216, 230, 0.3)',
            zIndex: 0,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: -20,
            left: -20,
            width: 80,
            height: 80,
            borderRadius: '50%',
            bgcolor: 'rgba(173, 216, 230, 0.2)',
            zIndex: 0,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: -15,
            right: -15,
            width: 60,
            height: 60,
            borderRadius: '50%',
            bgcolor: 'rgba(173, 216, 230, 0.25)',
            zIndex: 0,
          }}
        />

        {/* Logo and Header */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            mb: 3,
            position: 'relative',
            zIndex: 1,
          }}
        >
          {renderLogo()}

          <Typography
            variant="h4"
            sx={{
              color: primaryColor,
              fontWeight: 'bold',
              fontSize: '1.5rem',
            }}
          >
            {title}
          </Typography>
        </Box>

        {/* Form */}
        <FormProvider {...methods}>
          <Box
            component="form"
            onSubmit={methods.handleSubmit(handleSubmit)}
            sx={{
              position: 'relative',
              zIndex: 1,
            }}
          >
            {fields.map(renderField)}

            {(formError || registerError || otpRequestError) && (
              <Typography color="error" variant="body2" sx={{ mb: 1 }}>
                {formError || registerError || otpRequestError}
              </Typography>
            )}

            {registerMessage && !formError && !registerError && (
              <Typography color="success.main" variant="body2" sx={{ mb: 1 }}>
                {registerMessage}
              </Typography>
            )}

            {otpRequestMessage && !formError && !otpRequestError && (
              <Typography color="success.main" variant="body2" sx={{ mb: 1 }}>
                {otpRequestMessage}
              </Typography>
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{
                mt: 2,
                py: 1.5,
                bgcolor: primaryColor,
                color: 'white',
                fontSize: '1rem',
                fontWeight: 600,
                borderRadius: 1,
                textTransform: 'none',
                '&:hover': {
                  bgcolor: primaryColor,
                  opacity: 0.9,
                },
              }}
              disabled={registering || otpRequesting}
            >
              {registering || otpRequesting ? 'Please wait...' : submitButtonText}
            </Button>

            <Box
              sx={{
                mt: 2.5,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <Typography sx={{ color: '#777', fontSize: '0.9rem' }}>
                Already have an account?
              </Typography>
              <Button
                onClick={() => router.push('/login')}
                sx={{
                  color: primaryColor,
                  fontWeight: 700,
                  textTransform: 'none',
                  minWidth: 'auto',
                  px: 0.5,
                }}
              >
                Login
              </Button>
            </Box>
          </Box>
        </FormProvider>
      </Container>
    </Box>
  )
}

