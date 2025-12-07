import * as React from "react";
import styled from "styled-components";
import { theme } from "@/lib/theme";

const SelectContainer = styled.div`
  position: relative;
  display: inline-block;
`;

const SelectTrigger = styled.select<{ width?: string }>`
  width: ${props => props.width || '100%'};
  padding: 0.5rem 0.75rem;
  border: 1px solid ${theme.colors.border};
  border-radius: 0.375rem;
  background-color: ${theme.colors.background};
  color: ${theme.colors.foreground};
  font-size: 0.875rem;
  cursor: pointer;
  outline: none;
  appearance: none;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 0.5rem center;
  background-repeat: no-repeat;
  background-size: 1.5em 1.5em;
  padding-right: 2.5rem;

  &:hover {
    border-color: ${theme.colors.primary};
  }

  &:focus {
    border-color: ${theme.colors.primary};
    box-shadow: 0 0 0 2px ${theme.colors.primary}20;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  children: React.ReactNode;
  onValueChange?: (value: string) => void;
  width?: string;
}

interface SelectItemProps extends React.OptionHTMLAttributes<HTMLOptionElement> {
  children: React.ReactNode;
}

// Helper function to extract options from children
const extractOptions = (children: React.ReactNode): Array<{ value: string; children: React.ReactNode }> => {
  const options: Array<{ value: string; children: React.ReactNode }> = [];
  
  React.Children.forEach(children, (child) => {
    if (React.isValidElement(child)) {
      if (child.type === SelectContent) {
        // If it's SelectContent, extract options from its children
        React.Children.forEach(child.props.children, (optionChild) => {
          if (React.isValidElement(optionChild) && optionChild.type === SelectItem) {
            const props = optionChild.props as SelectItemProps;
            options.push({
              value: String(props.value || ''),
              children: props.children
            });
          }
        });
      } else if (child.type === SelectItem) {
        // Direct SelectItem
        const props = child.props as SelectItemProps;
        options.push({
          value: String(props.value || ''),
          children: props.children
        });
      }
    }
  });
  
  return options;
};

export const Select: React.FC<SelectProps> = ({ 
  children, 
  onValueChange, 
  onChange,
  width,
  ...props 
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (onValueChange) {
      onValueChange(e.target.value);
    }
    if (onChange) {
      onChange(e);
    }
  };

  const options = extractOptions(children);

  return (
    <SelectContainer>
      <SelectTrigger {...props} onChange={handleChange} width={width}>
        {options.map((option, index) => (
          <option key={index} value={option.value}>
            {option.children}
          </option>
        ))}
      </SelectTrigger>
    </SelectContainer>
  );
};

export const SelectContent: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <>{children}</>;
};

export const SelectItem: React.FC<SelectItemProps> = ({ children, ...props }) => {
  return <option {...props}>{children}</option>;
};

export const SelectTrigger2 = SelectTrigger;
export const SelectValue: React.FC<{ placeholder?: string }> = () => null;