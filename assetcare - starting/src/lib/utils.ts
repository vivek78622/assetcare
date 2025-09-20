import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Toast utility using react-hot-toast
export const toast = {
  success: (message: string) => {
    if (typeof window !== 'undefined') {
      import('react-hot-toast').then(({ toast: hotToast }) => {
        hotToast.success(message)
      })
    }
  },
  error: (message: string) => {
    if (typeof window !== 'undefined') {
      import('react-hot-toast').then(({ toast: hotToast }) => {
        hotToast.error(message)
      })
    }
  },
  info: (message: string) => {
    if (typeof window !== 'undefined') {
      import('react-hot-toast').then(({ toast: hotToast }) => {
        hotToast(message)
      })
    }
  }
}