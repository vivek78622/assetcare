'use client'

import { useState } from 'react'

interface ConfirmDialogConfig {
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  type?: 'danger' | 'warning' | 'info'
  onConfirm: () => void | Promise<void>
}

export function useConfirmDialog() {
  const [isOpen, setIsOpen] = useState(false)
  const [config, setConfig] = useState<ConfirmDialogConfig | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const showConfirmDialog = (dialogConfig: ConfirmDialogConfig) => {
    setConfig(dialogConfig)
    setIsOpen(true)
  }

  const closeDialog = () => {
    setIsOpen(false)
    setConfig(null)
    setIsLoading(false)
  }

  const handleConfirm = async () => {
    if (!config) return
    
    try {
      setIsLoading(true)
      await config.onConfirm()
      closeDialog()
    } catch (error) {
      setIsLoading(false)
      // Keep dialog open on error
    }
  }

  return {
    isOpen,
    config,
    isLoading,
    showConfirmDialog,
    closeDialog,
    handleConfirm
  }
}