import type { Metadata } from 'next'
import { Cinzel, Manrope } from 'next/font/google'
import { Providers } from '@/components/shared/providers'
import { Toaster } from '@/components/shared/toaster'
import './globals.css'

const cinzel = Cinzel({
  variable: '--font-cinzel',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
})

// const montserrat = Montserrat({
//   variable: '--font-montserrat',
//   subsets: ['latin'],
//   weight: ['400', '500', '600', '700', '800'],
// })


const manrope = Manrope({
  variable: '--font-manrope',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
})

export const metadata: Metadata = {
  title: 'One Corner',
  description: 'Mobile Shop Management System — One Corner',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${cinzel.variable} ${manrope.variable} antialiased bg-background text-foreground`}
      >
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  )
}
