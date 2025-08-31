import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Toaster } from "@/components/ui/toaster";
import AppLayoutWrapper from "@/components/app-layout-wrapper";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Restaurant Inventory Management System",
  description: "Comprehensive inventory management for restaurant chains",
  generator: "v0.app",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="flex min-h-screen">
          <SidebarProvider>
            {/* <AppSidebar /> */}
            <main className="flex-1">
              <AppLayoutWrapper>{children}</AppLayoutWrapper>
            </main>
          </SidebarProvider>
        </div>
        <Toaster />
      </body>
    </html>
  );
}
