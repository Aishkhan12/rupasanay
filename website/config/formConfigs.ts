'use client'

import {
  Person as PersonIcon,
  Phone as PhoneIcon,
  Lock as LockIcon,
  Email as EmailIcon,
} from '@mui/icons-material'
import { AuthFormConfig } from '@/types/form.types'

export const createAccountConfig: AuthFormConfig = {
  brandName: 'Rupa999',
  logoLetter: 'R',
  title: 'Create Account',
  fields: [
    {
      id: 'name',
      placeholder: 'Name',
      type: 'text',
      icon: PersonIcon,
      required: true,
    },
    {
      id: 'mobile',
      placeholder: 'Mobile Number',
      type: 'tel',
      icon: PhoneIcon,
      required: true,
    },
    {
      id: 'password',
      placeholder: 'Password (4 or 6 digits)',
      type: 'password',
      icon: LockIcon,
      required: true,
      showPasswordToggle: true,
    },
    {
      id: 'confirmPassword',
      placeholder: 'Confirm Password',
      type: 'password',
      icon: LockIcon,
      required: true,
      showPasswordToggle: true,
    },
  ],
  submitButtonText: 'Register',
}

export const loginConfig: AuthFormConfig = {
  brandName: 'Rupa999',
  logoLetter: 'R',
  title: 'Login',
  fields: [
    {
      id: 'mobile',
      placeholder: 'Mobile Number',
      type: 'tel',
      icon: PhoneIcon,
      required: true,
    },
    {
      id: 'password',
      placeholder: 'Password',
      type: 'password',
      icon: LockIcon,
      required: true,
      showPasswordToggle: true,
    },
  ],
  submitButtonText: 'Login',
  // onSubmit is optional - AuthForm will use Redux login if not provided
}

export const forgotPasswordConfig: AuthFormConfig = {
  brandName: 'Rupa999',
  logoLetter: 'R',
  title: 'Forgot Password',
  fields: [
    {
      id: 'mobile',
      placeholder: 'Mobile Number',
      type: 'tel',
      icon: PhoneIcon,
      required: true,
    },
  ],
  submitButtonText: 'Reset Password',
  onSubmit: async (data) => {
    console.log('Forgot Password:', data)
    // Add your API call here
  },
}

export const profileUpdateConfig: AuthFormConfig = {
  brandName: 'Rupa999',
  logoLetter: 'R',
  title: 'Update Profile',
  fields: [
    {
      id: 'name',
      placeholder: 'Name',
      type: 'text',
      icon: PersonIcon,
      required: true,
    },
    {
      id: 'email',
      placeholder: 'Email',
      type: 'email',
      icon: EmailIcon,
      required: false,
    },
    {
      id: 'mobile',
      placeholder: 'Mobile Number',
      type: 'tel',
      icon: PhoneIcon,
      required: true,
    },
  ],
  submitButtonText: 'Update Profile',
  onSubmit: async (data) => {
    console.log('Update Profile:', data)
    // Add your API call here
  },
}

