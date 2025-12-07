import * as React from "react";
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";
import styled from "styled-components";
import { theme } from "@/lib/theme";

const StyledScrollAreaRoot = styled(ScrollAreaPrimitive.Root)`
  position: relative;
  overflow: hidden;
`;

const StyledScrollAreaViewport = styled(ScrollAreaPrimitive.Viewport)`
  height: 100%;
  width: 100%;
  border-radius: inherit;
`;

const StyledScrollBar = styled(ScrollAreaPrimitive.ScrollAreaScrollbar)<{ orientation?: string }>`
  display: flex;
  touch-action: none;
  user-select: none;
  transition: colors 0.2s;

  ${(props) => props.orientation === "vertical" && `
    height: 100%;
    width: 10px;
    border-left: 1px solid transparent;
    padding: 1px;
  `}

  ${(props) => props.orientation === "horizontal" && `
    height: 10px;
    flex-direction: column;
    border-top: 1px solid transparent;
    padding: 1px;
  `}
`;

const StyledScrollAreaThumb = styled(ScrollAreaPrimitive.ScrollAreaThumb)`
  position: relative;
  flex: 1;
  border-radius: 9999px;
  background-color: ${theme.colors.border};
`;

export const ScrollArea = React.forwardRef<
  React.ElementRef<typeof ScrollAreaPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.Root>
>(({ children, ...props }, ref) => (
  <StyledScrollAreaRoot ref={ref} {...props}>
    <StyledScrollAreaViewport>{children}</StyledScrollAreaViewport>
    <ScrollBar />
    <ScrollAreaPrimitive.Corner />
  </StyledScrollAreaRoot>
));
ScrollArea.displayName = ScrollAreaPrimitive.Root.displayName;

export const ScrollBar = React.forwardRef<
  React.ElementRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>,
  React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>
>(({ orientation = "vertical", ...props }, ref) => (
  <StyledScrollBar ref={ref} orientation={orientation} {...props}>
    <StyledScrollAreaThumb />
  </StyledScrollBar>
));
ScrollBar.displayName = ScrollAreaPrimitive.ScrollAreaScrollbar.displayName;
