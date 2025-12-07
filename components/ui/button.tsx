import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import styled, { css } from "styled-components";
import { theme } from "@/lib/theme";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost";
  size?: "default" | "sm" | "lg" | "icon";
}

const getVariantStyles = (variant: string = "default") => {
  const variants = {
    default: css`
      background-color: ${theme.colors.primary};
      color: ${theme.colors.primaryForeground};
      border: 1px solid ${theme.colors.primaryBorder};
    `,
    destructive: css`
      background-color: ${theme.colors.destructive};
      color: ${theme.colors.destructiveForeground};
      border: 1px solid ${theme.colors.destructiveBorder};
    `,
    outline: css`
      border: 1px solid rgba(0, 0, 0, 0.1);
      box-shadow: ${theme.shadows.sm};
      background-color: transparent;
      &:active {
        box-shadow: none;
      }
    `,
    secondary: css`
      background-color: ${theme.colors.secondary};
      color: ${theme.colors.secondaryForeground};
      border: 1px solid ${theme.colors.secondaryBorder};
    `,
    ghost: css`
      border: 1px solid transparent;
      background-color: transparent;
    `,
  };
  return variants[variant as keyof typeof variants] || variants.default;
};

const getSizeStyles = (size: string = "default") => {
  const sizes = {
    default: css`
      min-height: 36px;
      padding: 0.5rem 1rem;
    `,
    sm: css`
      min-height: 32px;
      padding: 0.25rem 0.75rem;
      font-size: 0.75rem;
      border-radius: ${theme.borderRadius.md};
    `,
    lg: css`
      min-height: 40px;
      padding: 0.5rem 2rem;
      border-radius: ${theme.borderRadius.md};
    `,
    icon: css`
      height: 36px;
      width: 36px;
      padding: 0;
    `,
  };
  return sizes[size as keyof typeof sizes] || sizes.default;
};

const StyledButton = styled.button<{ $variant?: string; $size?: string }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  white-space: nowrap;
  border-radius: ${theme.borderRadius.md};
  font-size: 0.875rem;
  font-weight: 500;
  font-family: ${theme.fonts.sans};
  cursor: pointer;
  transition: all 0.2s;

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px ${theme.colors.primary};
  }

  &:disabled {
    pointer-events: none;
    opacity: 0.5;
  }

  svg {
    pointer-events: none;
    width: 1rem;
    height: 1rem;
    flex-shrink: 0;
  }

  &:hover {
    filter: brightness(0.97);
  }

  &:active {
    filter: brightness(0.92);
  }

  ${(props) => getVariantStyles(props.$variant)}
  ${(props) => getSizeStyles(props.$size)}
`;

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "default", size = "default", asChild = false, ...props }, ref) => {
    if (asChild) {
      return <Slot ref={ref} {...props} />;
    }
    return <StyledButton ref={ref} $variant={variant} $size={size} {...props} />;
  }
);

Button.displayName = "Button";
