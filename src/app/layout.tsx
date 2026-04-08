import type { Metadata, Viewport } from "next";
import { Inter, Outfit, Geist } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/auth-context";
import { ClientProviders } from "@/components/ui/providers";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

export const metadata: Metadata = {
  title: "Wakhy | Operations Workspace",
  description: "Manage users, employees, jobs, salary bands, customers, and audit trails from one professional workspace.",
};

export const viewport: Viewport = {
  themeColor: "#0f766e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", inter.variable, outfit.variable, "font-sans", geist.variable)}
      suppressHydrationWarning
    >
      <body className="min-h-full font-sans bg-background text-foreground">
        <AuthProvider>
          <ClientProviders>
            <main className="relative flex flex-col min-h-screen">
              {children}
            </main>
          </ClientProviders>
        </AuthProvider>
      </body>
    </html>
  );
}
