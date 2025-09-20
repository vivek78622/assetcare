import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { FirebaseAuthProvider } from '@/context/FirebaseAuthContext'
import { NotificationProvider } from '@/components/notifications/NotificationProvider'
import { Toaster } from 'react-hot-toast'


const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
  preload: true
})

export const metadata: Metadata = {
  title: 'AssetCare PM',
  description: 'Employee Shift & Task Management Application',
  icons: {
    icon: '/favicon.ico',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <FirebaseAuthProvider>
          <NotificationProvider>
            {children}
            <Toaster />
          </NotificationProvider>
        </FirebaseAuthProvider>
      </body>
    </html>
  )
}