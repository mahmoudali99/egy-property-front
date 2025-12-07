import * as React from "react";
import styled from "styled-components";
import { theme } from "@/lib/theme";

const StyledCard = styled.div`
  border-radius: ${theme.borderRadius.xl};
  border: 1px solid ${theme.colors.cardBorder};
  background-color: ${theme.colors.card};
  color: ${theme.colors.cardForeground};
  box-shadow: ${theme.shadows.sm};
`;

const StyledCardHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  padding: 1.5rem;
`;

const StyledCardTitle = styled.div`
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.025em;
`;

const StyledCardDescription = styled.div`
  font-size: 0.875rem;
  color: ${theme.colors.mutedForeground};
`;

const StyledCardContent = styled.div`
  padding: 1.5rem;
  padding-top: 0;
`;

const StyledCardFooter = styled.div`
  display: flex;
  align-items: center;
  padding: 1.5rem;
  padding-top: 0;
`;

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  (props, ref) => <StyledCard ref={ref} {...props} />
);
Card.displayName = "Card";

export const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  (props, ref) => <StyledCardHeader ref={ref} {...props} />
);
CardHeader.displayName = "CardHeader";

export const CardTitle = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  (props, ref) => <StyledCardTitle ref={ref} {...props} />
);
CardTitle.displayName = "CardTitle";

export const CardDescription = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  (props, ref) => <StyledCardDescription ref={ref} {...props} />
);
CardDescription.displayName = "CardDescription";

export const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  (props, ref) => <StyledCardContent ref={ref} {...props} />
);
CardContent.displayName = "CardContent";

export const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  (props, ref) => <StyledCardFooter ref={ref} {...props} />
);
CardFooter.displayName = "CardFooter";
