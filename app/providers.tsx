"use client";

import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "styled-components";
import { theme } from "@/lib/theme";
import { AuthProvider } from "@/lib/auth-context";
import { ProtectedRoute } from "@/components/protected-route";
import SidebarLayout from "@/components/sidebar-layout";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

function AppContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  
  const publicPaths = ["/login", "/chat", "/sign-up"];
  const isPublicPath = publicPaths.includes(pathname);
  
  // Show sidebar layout only for authenticated users on non-public pages
  if (isAuthenticated && !isPublicPath) {
    return (
      <SidebarLayout>
        {children}
      </SidebarLayout>
    );
  }
  
  return <>{children}</>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <AuthProvider>
        <ProtectedRoute>
          <TooltipProvider>
            <AppContent>{children}</AppContent>
            <Toaster />
          </TooltipProvider>
        </ProtectedRoute>
      </AuthProvider>
    </ThemeProvider>
  );
}
