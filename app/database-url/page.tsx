"use client";
import React, { useState, useEffect } from "react";
import { ArrowLeft, Database, Save, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import styled from "styled-components";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/lib/hooks/use-toast";
import { theme } from "@/lib/theme";
import { useToast } from "@/lib/hooks/use-toast";
import { getDatabaseUrl, updateDatabaseUrl } from "@/services/API";

// Styled Components
const PageContainer = styled.div`
  min-height: 100vh;
  background-color: ${theme.colors.background};
  padding: 1.5rem;
`;

const Content = styled.div`
  max-width: 60rem;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;

  h1 {
    font-size: 1.875rem;
    font-weight: 700;
    color: ${theme.colors.foreground};
  }

  p {
    color: ${theme.colors.mutedForeground};
    margin-top: 0.25rem;
  }
`;

const BackButton = styled(Button)`
  margin-bottom: 0.75rem;

  svg {
    margin-right: 0.5rem;
  }
`;

const StyledCard = styled(Card)`
  border: 1px solid ${theme.colors.border};
  border-radius: 0.75rem;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  transition: all 0.2s ease;
  
  &:hover {
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  }
`;

const StyledCardTitle = styled(CardTitle)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.125rem;
  font-weight: 600;
  color: ${theme.colors.foreground};
`;

const FormContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const FormField = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const StyledLabel = styled.label`
  font-weight: 600;
  color: ${theme.colors.foreground};
  font-size: 0.875rem;
`;

const InputContainer = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

const StyledInput = styled(Input)`
  border: 1px solid ${theme.colors.border};
  border-radius: 0.5rem;
  padding: 0.75rem;
  padding-right: 3rem;
  font-family: 'Monaco', 'Consolas', monospace;
  font-size: 0.875rem;
  transition: all 0.2s ease;
  
  &:focus {
    border-color: ${theme.colors.primary};
    box-shadow: 0 0 0 3px ${theme.colors.primary}/10;
  }
`;

const ToggleButton = styled(Button)`
  position: absolute;
  right: 0.5rem;
  padding: 0.25rem;
  height: auto;
  width: auto;
  background: transparent;
  border: none;
  color: ${theme.colors.mutedForeground};
  
  &:hover {
    background: ${theme.colors.muted};
    color: ${theme.colors.foreground};
  }
`;

const FormActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid ${theme.colors.border};
`;

const PrimaryButton = styled(Button)`
  background-color: ${theme.colors.primary};
  color: white;
  font-weight: 600;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: ${theme.colors.primary}/90;
    transform: translateY(-1px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.12);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;

const CurrentUrlDisplay = styled.div`
  background-color: ${theme.colors.muted};
  border: 1px solid ${theme.colors.border};
  border-radius: 0.5rem;
  padding: 1rem;
  margin-bottom: 1rem;
`;

const CurrentUrlLabel = styled.div`
  font-size: 0.875rem;
  font-weight: 600;
  color: ${theme.colors.foreground};
  margin-bottom: 0.5rem;
`;

const CurrentUrlValue = styled.div`
  font-family: 'Monaco', 'Consolas', monospace;
  font-size: 0.875rem;
  color: ${theme.colors.mutedForeground};
  word-break: break-all;
  padding: 0.5rem;
  background-color: ${theme.colors.background};
  border-radius: 0.25rem;
  border: 1px solid ${theme.colors.border};
`;

const LoadingState = styled.div`
  text-align: center;
  padding: 2rem;
  color: ${theme.colors.mutedForeground};
`;

export default function DatabaseUrlPage() {
  const [currentDatabaseUrl, setCurrentDatabaseUrl] = useState<string>("");
  const [newDatabaseUrl, setNewDatabaseUrl] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchCurrentDatabaseUrl();
  }, []);

  const fetchCurrentDatabaseUrl = async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual user ID from auth context
      const userId = "me";
      
      const data = await getDatabaseUrl(userId);
      setCurrentDatabaseUrl(data.databaseUrl || "");
      setNewDatabaseUrl(data.databaseUrl || "");
    } catch (error) {
      console.error('Error fetching database URL:', error);
      toast({
        title: "Error",
        description: "Failed to fetch current database URL",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!newDatabaseUrl.trim()) {
      toast({
        title: "Error",
        description: "Database URL is required",
        variant: "destructive",
      });
      return;
    }

    try {
      setSaving(true);
      // TODO: Replace with actual user ID from auth context
      const userId = "me";
      
      const data = await updateDatabaseUrl(userId, newDatabaseUrl);
      setCurrentDatabaseUrl(data.user.databaseUrl);
      
      toast({
        title: "Success",
        description: "Database URL updated successfully",
      });
    } catch (error) {
      console.error('Error updating database URL:', error);
      toast({
        title: "Error",
        description: "Failed to update database URL",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setNewDatabaseUrl(currentDatabaseUrl);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  if (loading) {
    return (
      <PageContainer>
        <Content>
          <LoadingState>Loading database configuration...</LoadingState>
        </Content>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <Content>
        <Link href="/">
          <BackButton variant="ghost">
            <ArrowLeft size={16} />
            Back to Dashboard
          </BackButton>
        </Link>

        <Header>
          <div>
            <h1>Database Configuration</h1>
            <p>Manage your database connection URL</p>
          </div>
        </Header>

        <StyledCard>
          <CardHeader>
            <StyledCardTitle>
              <Database size={20} />
              Current Database URL
            </StyledCardTitle>
          </CardHeader>
          <CardContent>
            <CurrentUrlDisplay>
              <CurrentUrlLabel>Active Database Connection</CurrentUrlLabel>
              <CurrentUrlValue>
                {currentDatabaseUrl || "No database URL configured"}
              </CurrentUrlValue>
            </CurrentUrlDisplay>
          </CardContent>
        </StyledCard>

        <StyledCard>
          <CardHeader>
            <StyledCardTitle>
              <Database size={20} />
              Update Database URL
            </StyledCardTitle>
          </CardHeader>
          <CardContent>
            <FormContainer>
              <FormField>
                <StyledLabel htmlFor="databaseUrl">
                  Database Connection URL
                </StyledLabel>
                <InputContainer>
                  <StyledInput
                    id="databaseUrl"
                    type={showPassword ? "text" : "password"}
                    value={newDatabaseUrl}
                    onChange={(e) => setNewDatabaseUrl(e.target.value)}
                    placeholder="mongodb://username:password@host:port/database"
                    disabled={saving}
                  />
                  <ToggleButton
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={togglePasswordVisibility}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </ToggleButton>
                </InputContainer>
              </FormField>

              <FormActions>
                <Button
                  variant="outline"
                  onClick={handleReset}
                  disabled={saving}
                >
                  Reset
                </Button>
                <PrimaryButton
                  onClick={handleSave}
                  disabled={saving || newDatabaseUrl === currentDatabaseUrl}
                >
                  <Save size={16} style={{ marginRight: '0.5rem' }} />
                  {saving ? "Saving..." : "Save Changes"}
                </PrimaryButton>
              </FormActions>
            </FormContainer>
          </CardContent>
        </StyledCard>
      </Content>
    </PageContainer>
  );
}