import type { Metadata } from "next"
import { Geist } from "next/font/google"
import "./globals.css"

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Cross Assets — Property Intelligence",
  description: "Premium Bangkok property intelligence platform by Cross Assets. Explore, compare, and invest in Thailand's best real estate opportunities.",
  openGraph: {
    title: "Cross Assets — Property Intelligence",
    description: "Premium Bangkok property intelligence platform",
    type: "website",
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="h-full">{children}</body>
    </html>
  )
}
