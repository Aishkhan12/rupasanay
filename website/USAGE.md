# Dynamic Form System Usage Guide

This project uses a dynamic, reusable form component system that allows you to easily create different screens with customizable forms.

## Architecture

### Components

- **`AuthForm`** (`components/AuthForm.tsx`): The main reusable form component that renders forms based on configuration
- **`ThemeProvider`** (`components/ThemeProvider.tsx`): Material UI theme provider

### Types

- **`AuthFormConfig`**: Configuration interface for the entire form
- **`FormFieldConfig`**: Configuration interface for individual form fields

### Configuration Files

- **`config/formConfigs.ts`**: Pre-configured form setups for common screens

## Creating a New Screen

### Method 1: Using Pre-configured Forms

Simply import a pre-configured form and use it:

```tsx
import AuthForm from '@/components/AuthForm'
import { loginConfig } from '@/config/formConfigs'

export default function MyLoginPage() {
  return <AuthForm config={loginConfig} />
}
```

### Method 2: Creating a Custom Configuration

Create a custom configuration object:

```tsx
import AuthForm from '@/components/AuthForm'
import { AuthFormConfig } from '@/types/form.types'
import { Person as PersonIcon, Email as EmailIcon } from '@mui/icons-material'

const myCustomConfig: AuthFormConfig = {
  brandName: 'MyApp',
  logoLetter: 'M',
  title: 'Sign Up',
  fields: [
    {
      id: 'name',
      placeholder: 'Full Name',
      type: 'text',
      icon: PersonIcon,
      required: true,
    },
    {
      id: 'email',
      placeholder: 'Email Address',
      type: 'email',
      icon: EmailIcon,
      required: true,
    },
  ],
  submitButtonText: 'Sign Up',
  onSubmit: async (data) => {
    // Handle form submission
    console.log('Form data:', data)
    // Add your API call here
  },
}

export default function MyCustomPage() {
  return <AuthForm config={myCustomConfig} />
}
```

## Configuration Options

### AuthFormConfig

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `brandName` | `string` | Yes | Brand/company name displayed below logo |
| `logoLetter` | `string` | No | Letter to display in logo (defaults to first letter of brandName) |
| `title` | `string` | Yes | Main heading/title of the form |
| `fields` | `FormFieldConfig[]` | Yes | Array of form field configurations |
| `submitButtonText` | `string` | Yes | Text for the submit button |
| `onSubmit` | `function` | Yes | Callback function when form is submitted |
| `showBrandName` | `boolean` | No | Show/hide brand name (default: true) |
| `showLogo` | `boolean` | No | Show/hide logo (default: true) |
| `backgroundColor` | `string` | No | Background color (default: '#6B2C91') |
| `primaryColor` | `string` | No | Primary color for buttons/icons (default: '#6B2C91') |
| `secondaryColor` | `string` | No | Secondary color for logo accent (default: '#FFD700') |
| `customLogo` | `ReactNode` | No | Custom logo component to replace default logo |

### FormFieldConfig

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `id` | `string` | Yes | Unique identifier for the field |
| `placeholder` | `string` | Yes | Placeholder text |
| `type` | `FieldType` | Yes | Input type: 'text', 'email', 'tel', 'password', 'number', 'date' |
| `icon` | `SvgIconComponent` | No | Material UI icon component |
| `label` | `string` | No | Label text (optional, placeholder is used if not provided) |
| `required` | `boolean` | No | Whether field is required |
| `showPasswordToggle` | `boolean` | No | Show password visibility toggle (for password fields) |
| `validation` | `object` | No | Validation rules (pattern, minLength, maxLength, custom) |

## Available Field Types

- `text`: Standard text input
- `email`: Email input with validation
- `tel`: Telephone number input
- `password`: Password input (can show/hide toggle)
- `number`: Numeric input
- `date`: Date picker input

## Available Icons

Import icons from `@mui/icons-material`:

```tsx
import {
  Person as PersonIcon,
  Phone as PhoneIcon,
  Lock as LockIcon,
  Email as EmailIcon,
  // ... more icons
} from '@mui/icons-material'
```

## Example: Complete Custom Form

```tsx
'use client'

import AuthForm from '@/components/AuthForm'
import { AuthFormConfig } from '@/types/form.types'
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Lock as LockIcon,
  Business as BusinessIcon,
} from '@mui/icons-material'

const registrationConfig: AuthFormConfig = {
  brandName: 'MyCompany',
  logoLetter: 'M',
  title: 'Company Registration',
  backgroundColor: '#4A148C',
  primaryColor: '#4A148C',
  secondaryColor: '#FFC107',
  fields: [
    {
      id: 'companyName',
      placeholder: 'Company Name',
      type: 'text',
      icon: BusinessIcon,
      required: true,
    },
    {
      id: 'contactPerson',
      placeholder: 'Contact Person',
      type: 'text',
      icon: PersonIcon,
      required: true,
    },
    {
      id: 'email',
      placeholder: 'Business Email',
      type: 'email',
      icon: EmailIcon,
      required: true,
    },
    {
      id: 'phone',
      placeholder: 'Phone Number',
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
  submitButtonText: 'Register Company',
  onSubmit: async (data) => {
    try {
      // Your API call here
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const result = await response.json()
      console.log('Registration successful:', result)
    } catch (error) {
      console.error('Registration failed:', error)
    }
  },
}

export default function CompanyRegistration() {
  return <AuthForm config={registrationConfig} />
}
```

## Pre-configured Forms

The following forms are pre-configured in `config/formConfigs.ts`:

1. **`createAccountConfig`**: Create Account form (Name, Mobile, Password, Confirm Password)
2. **`loginConfig`**: Login form (Mobile, Password)
3. **`forgotPasswordConfig`**: Forgot Password form (Mobile)
4. **`profileUpdateConfig`**: Profile Update form (Name, Email, Mobile)

## Responsive Design

The form is fully responsive and automatically adjusts for:
- Mobile devices (xs)
- Tablets (sm)
- Desktop (md, lg, xl)

All sizing, spacing, and typography scale appropriately across screen sizes.

## Customization Tips

1. **Colors**: Adjust `backgroundColor`, `primaryColor`, and `secondaryColor` to match your brand
2. **Logo**: Use `customLogo` prop to replace the default logo with your own component
3. **Validation**: Add custom validation logic in the `onSubmit` handler
4. **Fields**: Mix and match field types and icons to create any form you need

