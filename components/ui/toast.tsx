import * as React from "react";
import * as ToastPrimitives from "@radix-ui/react-toast";
import { X } from "lucide-react";
import styled, { css } from "styled-components";
import { theme } from "@/lib/theme";

export const ToastProvider = ToastPrimitives.Provider;

const StyledViewport = styled(ToastPrimitives.Viewport)`
  position: fixed;
  top: 0;
  z-index: 100;
  display: flex;
  max-height: 100vh;
  width: 100%;
  flex-direction: column-reverse;
  padding: 1rem;

  @media (min-width: 640px) {
    bottom: 0;
    right: 0;
    top: auto;
    flex-direction: column;
    max-width: 420px;
  }
`;

export const ToastViewport = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Viewport>
>((props, ref) => <StyledViewport ref={ref} {...props} />);
ToastViewport.displayName = ToastPrimitives.Viewport.displayName;

const getVariantStyles = (variant?: string) => {
  if (variant === "destructive") {
    return css`
      border-color: ${theme.colors.destructive};
      background-color: ${theme.colors.destructive};
      color: ${theme.colors.destructiveForeground};
    `;
  }
  return css`
    border-color: ${theme.colors.border};
    background-color: ${theme.colors.background};
    color: ${theme.colors.foreground};
  `;
};

const StyledToast = styled(ToastPrimitives.Root)<{ $variant?: string }>`
  position: relative;
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  overflow: hidden;
  border-radius: ${theme.borderRadius.md};
  border: 1px solid;
  padding: 1.5rem 2rem 1.5rem 1.5rem;
  box-shadow: ${theme.shadows.lg};
  transition: all 0.2s;
  pointer-events: auto;

  ${(props) => getVariantStyles(props.$variant)}

  &[data-swipe="move"] {
    transition: none;
  }
`;

export interface ToastProps extends React.ComponentPropsWithoutRef<typeof ToastPrimitives.Root> {
  variant?: "default" | "destructive";
}

export const Toast = React.forwardRef<React.ElementRef<typeof ToastPrimitives.Root>, ToastProps>(
  ({ variant, ...props }, ref) => {
    return <StyledToast ref={ref} $variant={variant} {...props} />;
  }
);
Toast.displayName = ToastPrimitives.Root.displayName;

const StyledToastAction = styled(ToastPrimitives.Action)`
  display: inline-flex;
  height: 2rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: ${theme.borderRadius.md};
  border: 1px solid;
  background-color: transparent;
  padding: 0 0.75rem;
  font-size: 0.875rem;
  font-weight: 500;
  transition: all 0.2s;
  cursor: pointer;

  &:hover {
    background-color: ${theme.colors.secondary};
  }

  &:focus {
    outline: none;
    box-shadow: 0 0 0 2px ${theme.colors.primary};
  }

  &:disabled {
    pointer-events: none;
    opacity: 0.5;
  }
`;

export const ToastAction = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Action>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Action>
>((props, ref) => <StyledToastAction ref={ref} {...props} />);
ToastAction.displayName = ToastPrimitives.Action.displayName;

const StyledToastClose = styled(ToastPrimitives.Close)`
  position: absolute;
  right: 0.5rem;
  top: 0.5rem;
  border-radius: ${theme.borderRadius.md};
  padding: 0.25rem;
  color: ${theme.colors.foreground};
  opacity: 0;
  transition: opacity 0.2s;
  cursor: pointer;
  border: none;
  background: none;

  &:hover {
    color: ${theme.colors.foreground};
  }

  &:focus {
    opacity: 1;
    outline: none;
    box-shadow: 0 0 0 2px ${theme.colors.primary};
  }

  ${StyledToast}:hover & {
    opacity: 1;
  }

  svg {
    height: 1rem;
    width: 1rem;
  }
`;

export const ToastClose = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Close>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Close>
>((props, ref) => (
  <StyledToastClose ref={ref} {...props}>
    <X />
  </StyledToastClose>
));
ToastClose.displayName = ToastPrimitives.Close.displayName;

const StyledToastTitle = styled(ToastPrimitives.Title)`
  font-size: 0.875rem;
  font-weight: 600;
`;

export const ToastTitle = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Title>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Title>
>((props, ref) => <StyledToastTitle ref={ref} {...props} />);
ToastTitle.displayName = ToastPrimitives.Title.displayName;

const StyledToastDescription = styled(ToastPrimitives.Description)`
  font-size: 0.875rem;
  opacity: 0.9;
`;

export const ToastDescription = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Description>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Description>
>((props, ref) => <StyledToastDescription ref={ref} {...props} />);
ToastDescription.displayName = ToastPrimitives.Description.displayName;

export type ToastActionElement = React.ReactElement<typeof ToastAction>;
