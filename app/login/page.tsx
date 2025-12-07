"use client";
import { useState, FormEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import styled from "styled-components";
import { theme } from "@/lib/theme";
import { Button } from "@/components/ui/button";
import { LogIn, AlertCircle } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/");
    }
  }, [isAuthenticated, router]);

  if (isAuthenticated) {
    return null;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    try {
      setError("");

      if (!username || !password) {
        setError("Please enter both username and password");
        return;
      }
      const success = await login(username, password);

      if (success) {
        router.push("/");
      } else {
        setError("The username or password is incorrect");
      }
    } catch {
      setError("The username or password is incorrect");
    }
  }

  return (
    <PageContainer>
      <LoginCard>
        <Header>
          <h1>EgyProperty Smart Assistant</h1>
          <p>Please login to continue</p>
        </Header>

        <Form onSubmit={handleSubmit}>
          {error && (
            <ErrorMessage data-testid="error-message">
              <AlertCircle />
              <span>{error}</span>
            </ErrorMessage>
          )}

          <FormGroup>
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              data-testid="input-username"
              autoFocus
            />
          </FormGroup>

          <FormGroup>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              data-testid="input-password"
            />
          </FormGroup>

          <StyledButton type="submit" data-testid="button-login">
            Login
            <LogIn />
          </StyledButton>
        </Form>

        <Footer>
          <p>
            Don't have an account?{" "}
            <Link href="/sign-up">
              <RegisterLink>Create Account</RegisterLink>
            </Link>
          </p>
        </Footer>
      </LoginCard>
    </PageContainer>
  );
}

const PageContainer = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, ${theme.colors.background} 0%, hsl(220, 15%, 95%) 100%);
  padding: 1rem;
`;

const LoginCard = styled.div`
  width: 100%;
  max-width: 400px;
  background: ${theme.colors.card};
  border: 1px solid ${theme.colors.cardBorder};
  border-radius: ${theme.borderRadius.xl};
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07), 0 20px 30px -10px rgba(0, 0, 0, 0.1);
  padding: 2.5rem;
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 2rem;

  h1 {
    font-size: 1.875rem;
    font-weight: 700;
    background: linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.chart2} 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin-bottom: 0.5rem;
  }

  p {
    color: ${theme.colors.mutedForeground};
    font-size: 0.875rem;
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-size: 0.875rem;
  font-weight: 500;
  color: ${theme.colors.foreground};
`;

const Input = styled.input`
  width: 100%;
  padding: 0.625rem 0.875rem;
  font-size: 0.875rem;
  color: ${theme.colors.foreground};
  background-color: ${theme.colors.background};
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.borderRadius.md};
  outline: none;
  transition: all 0.2s;

  &:focus {
    border-color: ${theme.colors.primary};
    box-shadow: 0 0 0 3px ${theme.colors.primary}20;
  }

  &::placeholder {
    color: ${theme.colors.mutedForeground};
  }
`;

const ErrorMessage = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background-color: ${theme.colors.destructive}10;
  border: 1px solid ${theme.colors.destructive}30;
  border-radius: ${theme.borderRadius.md};
  color: ${theme.colors.destructive};
  font-size: 0.875rem;

  svg {
    height: 1rem;
    width: 1rem;
    flex-shrink: 0;
  }
`;

const StyledButton = styled(Button)`
  width: 100%;
  margin-top: 0.5rem;

  svg {
    margin-left: 0.5rem;
  }
`;

const Footer = styled.div`
  text-align: center;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid ${theme.colors.border};

  p {
    color: ${theme.colors.mutedForeground};
    font-size: 0.875rem;
  }
`;

const RegisterLink = styled.span`
  color: ${theme.colors.primary};
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
  transition: color 0.2s;

  &:hover {
    color: ${theme.colors.chart2};
    text-decoration: underline;
  }
`;