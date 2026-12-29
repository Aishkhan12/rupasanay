import { ReactNode } from 'react'
import { SvgIconComponent } from '@mui/icons-material'

export type FieldType = 'text' | 'email' | 'tel' | 'password' | 'number' | 'date'

export interface FormFieldConfig {
  id: string
  label?: string
  placeholder: string
  type: FieldType
  icon?: SvgIconComponent
  required?: boolean
  showPasswordToggle?: boolean
  validation?: {
    pattern?: RegExp
    minLength?: number
    maxLength?: number
    custom?: (value: string) => string | null
  }
}

export interface AuthFormConfig {
  brandName: string
  logoLetter?: string
  title: string
  fields: FormFieldConfig[]
  submitButtonText: string
  onSubmit?: (data: Record<string, string>) => void | Promise<void>
  showBrandName?: boolean
  showLogo?: boolean
  backgroundColor?: string
  primaryColor?: string
  secondaryColor?: string
  customLogo?: ReactNode
}

