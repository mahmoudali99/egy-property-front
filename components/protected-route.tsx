"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import styled from "styled-components";
import { theme } from "@/lib/theme";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const publicPaths = ["/login", "/chat", "/sign-up"];
  const isPublicPath = publicPaths.includes(pathname);

  useEffect(() => {
    if (!isAuthenticated && !isPublicPath) {
      router.replace("/login");
    }
  }, [isAuthenticated, pathname, router, isPublicPath]);

  if (!isAuthenticated && !isPublicPath) {
    return (
      <FallbackContainer>
        <FallbackCard>
          <FallbackTitle>Redirecting to login…</FallbackTitle>
          <FallbackText>Please wait while we prepare things.</FallbackText>
        </FallbackCard>
      </FallbackContainer>
    );
  }

  return <>{children}</>;
}

const FallbackContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background-color: ${theme.colors.background};
`;

const FallbackCard = styled.div`
  background-color: ${theme.colors.card};
  border: 1px solid ${theme.colors.border};
  box-shadow: ${theme.shadows.md};
  border-radius: ${theme.borderRadius.md};
  padding: 1.5rem 2rem;
  max-width: 420px;
  text-align: center;
`;

const FallbackTitle = styled.h2`
  margin: 0 0 0.5rem 0;
  color: ${theme.colors.foreground};
  font-size: 1.25rem;
  font-weight: 700;
`;

const FallbackText = styled.p`
  margin: 0;
  color: ${theme.colors.mutedForeground};
  font-size: 0.95rem;
`;
