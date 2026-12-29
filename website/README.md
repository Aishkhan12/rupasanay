# Rupa999 Web Application

A modern Next.js application with Material UI featuring a **dynamic, reusable form system** for creating multiple screens with customizable forms.

## Getting Started

First, install the dependencies:

```bash
npm install
```

Then, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Features

- **Dynamic Form System**: Reusable `AuthForm` component that works for any screen
- Next.js 14 with App Router
- Material UI components
- Fully responsive design (mobile, tablet, desktop)
- TypeScript support with type-safe configurations
- Pre-configured forms for common use cases
- Easy customization for colors, fields, and branding

## Project Structure

```
rupa999-web/
├── app/
│   ├── layout.tsx              # Root layout with theme provider
│   ├── page.tsx                # Create Account page
│   ├── login/
│   │   └── page.tsx            # Login page
│   ├── forgot-password/
│   │   └── page.tsx            # Forgot Password page
│   └── profile/
│       └── page.tsx            # Profile Update page
├── components/
│   ├── AuthForm.tsx            # Reusable dynamic form component
│   └── ThemeProvider.tsx       # Material UI theme configuration
├── config/
│   └── formConfigs.ts          # Pre-configured form setups
├── types/
│   └── form.types.ts           # TypeScript interfaces
└── package.json
```

## Quick Start: Creating a New Screen

### Option 1: Use Pre-configured Form

```tsx
import AuthForm from '@/components/AuthForm'
import { loginConfig } from '@/config/formConfigs'

export default function Login() {
  return <AuthForm config={loginConfig} />
}
```

### Option 2: Create Custom Form

```tsx
import AuthForm from '@/components/AuthForm'
import { AuthFormConfig } from '@/types/form.types'
import { Person as PersonIcon, Email as EmailIcon } from '@mui/icons-material'

const myConfig: AuthFormConfig = {
  brandName: 'MyApp',
  title: 'Sign Up',
  fields: [
    { id: 'name', placeholder: 'Name', type: 'text', icon: PersonIcon },
    { id: 'email', placeholder: 'Email', type: 'email', icon: EmailIcon },
  ],
  submitButtonText: 'Submit',
  onSubmit: async (data) => {
    console.log('Form data:', data)
  },
}

export default function MyPage() {
  return <AuthForm config={myConfig} />
}
```

## Available Pages

- **`/`** - Create Account page
- **`/login`** - Login page
- **`/forgot-password`** - Forgot Password page
- **`/profile`** - Profile Update page

## Documentation

For detailed usage instructions, see [USAGE.md](./USAGE.md)

## Technologies Used

- Next.js 14
- React 18
- Material UI (MUI)
- TypeScript
- Emotion (for CSS-in-JS)

