import "./globals.css";

export const metadata = {
  title: "EduBari | Smart Digital Learning Platform",
  description: "EduBari is a modern educational learning platform built to provide smart digital learning, accessible interactive resources, and a seamless online learning experience for institutions and coaching centers in Bangladesh.",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Raleway:wght@400;500;600;700&display=swap"
        />
      </head>
      <body
        className="min-h-screen bg-white text-dark antialiased"
        style={{ fontFamily: 'var(--font-family-base)' }}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
