import * as React from "react";
import styled, { css } from "styled-components";
import { theme } from "@/lib/theme";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline";
}

const getVariantStyles = (variant: string = "default") => {
  const variants = {
    default: css`
      background-color: ${theme.colors.primary};
      color: ${theme.colors.primaryForeground};
      box-shadow: ${theme.shadows.sm};
      border-color: transparent;
    `,
    secondary: css`
      background-color: ${theme.colors.secondary};
      color: ${theme.colors.secondaryForeground};
      border-color: transparent;
    `,
    destructive: css`
      background-color: ${theme.colors.destructive};
      color: ${theme.colors.destructiveForeground};
      box-shadow: ${theme.shadows.sm};
      border-color: transparent;
    `,
    outline: css`
      border-color: rgba(0, 0, 0, 0.05);
      box-shadow: ${theme.shadows.sm};
      background-color: transparent;
    `,
  };
  return variants[variant as keyof typeof variants] || variants.default;
};

const StyledBadge = styled.div<{ $variant?: string }>`
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  border-radius: ${theme.borderRadius.md};
  border: 1px solid;
  padding: 0.125rem 0.625rem;
  font-size: 0.75rem;
  font-weight: 600;
  transition: all 0.2s;
  font-family: ${theme.fonts.sans};

  &:focus {
    outline: none;
    box-shadow: 0 0 0 2px ${theme.colors.primary};
  }

  &:hover {
    filter: brightness(0.97);
  }

  ${(props) => getVariantStyles(props.$variant)}
`;

export function Badge({ variant = "default", ...props }: BadgeProps) {
  return <StyledBadge $variant={variant} {...props} />;
}
