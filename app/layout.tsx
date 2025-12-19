import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Toaster } from "react-hot-toast"
import { AIAssistant } from "@/components/AIAssistant"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "New Life Fellowship",
  description: "Nơi tuyệt vời để bạn nghỉ dưỡng",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link
          rel="shortcut icon"
          href="/logo.png"
          type="image/png"
          sizes="32x20"
        />
      </head>
      <body className={inter.className}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: "#363636",
              color: "#fff",
            },
            success: {
              duration: 3000,
              style: {
                background: "#22c55e",
                color: "#fff",
              },
            },
            error: {
              duration: 4000,
              style: {
                background: "#ef4444",
                color: "#fff",
              },
            },
          }}
        />
        <AIAssistant/>
      </body>
    </html>
  )
}
