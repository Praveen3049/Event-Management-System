import type { Metadata } from 'next'
import { Poppins } from 'next/font/google'
import { ClerkProvider } from '@clerk/nextjs'

import './globals.css'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
})

export const metadata: Metadata = {
  title: 'College Event Management System',
  description: 'A platform for managing college events.',
  icons: {
    icon: '/assets/images/logo.svg'
  }
}

import { syncUser } from '@/lib/actions/user.actions'

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await syncUser()

  return (
    <ClerkProvider>
      <html lang="en">
        <body className={poppins.variable}>{children}</body>
      </html>
    </ClerkProvider>
  )
}
