import { toast, ToastOptions } from 'react-toastify'

const baseOptions: ToastOptions = {
  position: 'top-right',
  autoClose: 3000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  theme: 'colored',
}

export const toastSuccess = (message: string, options?: ToastOptions) =>
  toast.success(message, { ...baseOptions, ...options })

export const toastError = (message: string, options?: ToastOptions) =>
  toast.error(message, { ...baseOptions, ...options })

export const toastInfo = (message: string, options?: ToastOptions) =>
  toast.info(message, { ...baseOptions, ...options })

export const toastWarn = (message: string, options?: ToastOptions) =>
  toast.warn(message, { ...baseOptions, ...options })


