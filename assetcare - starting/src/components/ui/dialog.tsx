import * as React from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

interface DialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
}

interface DialogContentProps {
  className?: string
  children: React.ReactNode
}

interface DialogHeaderProps {
  children: React.ReactNode
}

interface DialogTitleProps {
  children: React.ReactNode
}

const Dialog = ({ open, onOpenChange, children }: DialogProps) => {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div onClick={() => onOpenChange(false)} className="absolute inset-0" />
      <div className="relative z-10">
        {children}
      </div>
    </div>
  )
}

const DialogContent = ({ className, children }: DialogContentProps) => {
  return (
    <div className={cn(
      "bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto",
      className
    )}>
      {children}
    </div>
  )
}

const DialogHeader = ({ children }: DialogHeaderProps) => {
  return (
    <div className="p-6 pb-4 border-b">
      {children}
    </div>
  )
}

const DialogTitle = ({ children }: DialogTitleProps) => {
  return (
    <h2 className="text-xl font-semibold">
      {children}
    </h2>
  )
}

const DialogTrigger = ({ children, asChild, ...props }: { children: React.ReactNode; asChild?: boolean; [key: string]: any }) => {
  return React.cloneElement(children as React.ReactElement, props)
}

export { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger }