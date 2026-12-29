import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import MobileLayout from "@/components/MobileLayout";
import ReduxProvider from "@/components/ReduxProvider";
import GlobalLoading from "@/components/GlobalLoading";
import ToastProvider from "@/components/ToastProvider";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800", "900", "1000"],
  style: ["normal", "italic"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Rupa999 - Create Account",
  description: "Create your Rupa999 account",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={nunito.variable}>
      <body className={nunito.className}>
        <ReduxProvider>
          <ThemeProvider>
            <AuthProvider>
              <ProtectedRoute>
                <MobileLayout>{children}</MobileLayout>
              </ProtectedRoute>
              {/* <GlobalLoading /> */}
              <ToastProvider />
            </AuthProvider>
          </ThemeProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
