"use client";
import React, { useState, useEffect } from "react";
import { ArrowLeft, Plus, Edit, Trash2, Database, Search } from "lucide-react";
import Link from "next/link";
import styled from "styled-components";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/lib/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SQLQuery, CreateSQLQueryRequest, UpdateSQLQueryRequest } from "@/shared/types";
import { 
  getAllSQLQueries, 
  createSQLQuery, 
  updateSQLQuery, 
  deleteSQLQuery 
} from "@/services/API";
import { theme } from "@/lib/theme";
import { useToast } from "@/lib/hooks/use-toast";

// Styled Components
const PageContainer = styled.div`
  min-height: 100vh;
  background-color: ${theme.colors.background};
  padding: 1.5rem;
`;

const Content = styled.div`
  max-width: 80rem;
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

const ActionsBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  
  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const SearchContainer = styled.div`
  position: relative;
  flex: 1;
  max-width: 400px;
  
  .search-icon {
    position: absolute;
    left: 0.75rem;
    top: 50%;
    transform: translateY(-50%);
    height: 1rem;
    width: 1rem;
    color: ${theme.colors.mutedForeground};
  }
`;

const SearchInput = styled(Input)`
  padding-left: 2.5rem;
`;

const FormContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const FormField = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  
  label {
    font-weight: 500;
    color: ${theme.colors.foreground};
  }
`;

const FormActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1rem;
`;

const LoadingState = styled.div`
  text-align: center;
  padding: 2rem;
  color: ${theme.colors.mutedForeground};
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 3rem;
  color: ${theme.colors.mutedForeground};
  
  h3 {
    font-size: 1.125rem;
    font-weight: 600;
    margin-bottom: 0.5rem;
    color: ${theme.colors.foreground};
  }
`;

const QueryPreview = styled.code`
  background-color: ${theme.colors.muted};
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.875rem;
  font-family: monospace;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 0.25rem;
  justify-content: center;
`;

const StyledTable = styled(Table)`
  border-radius: 0.5rem;
  overflow: hidden;
  border: 1px solid ${theme.colors.border};
`;

const StyledTableRow = styled(TableRow)`
  transition: all 0.2s ease;
  
  &:hover {
    background-color: ${theme.colors.muted}/50;
  }
`;

const ActionButton = styled(Button)`
  transition: all 0.2s ease;
  
  &.edit-btn:hover {
    background-color: ${theme.colors.primary}/10;
    color: ${theme.colors.primary};
  }
  
  &.delete-btn:hover {
    background-color: #ef4444/10;
    color: #ef4444;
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

const EnhancedFormContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const StyledLabel = styled.label`
  font-weight: 600;
  color: ${theme.colors.foreground};
  font-size: 0.875rem;
  margin-bottom: 0.25rem;
`;

const StyledInput = styled(Input)`
  border: 1px solid ${theme.colors.border};
  border-radius: 0.5rem;
  padding: 0.75rem;
  transition: all 0.2s ease;
  
  &:focus {
    border-color: ${theme.colors.primary};
    box-shadow: 0 0 0 3px ${theme.colors.primary}/10;
  }
`;

const StyledTextarea = styled(Textarea)`
  border: 1px solid ${theme.colors.border};
  border-radius: 0.5rem;
  padding: 0.75rem;
  font-family: 'Fira Code', 'Monaco', 'Consolas', monospace;
  font-size: 0.875rem;
  line-height: 1.5;
  transition: all 0.2s ease;
  
  &:focus {
    border-color: ${theme.colors.primary};
    box-shadow: 0 0 0 3px ${theme.colors.primary}/10;
  }
`;

const EnhancedFormActions = styled.div`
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
`;

export default function SQLQueriesPage() {
  const [queries, setQueries] = useState<SQLQuery[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingQuery, setEditingQuery] = useState<SQLQuery | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    query: "",
    userId: "default-user-id" // You might want to get this from auth context
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchQueries();
  }, []);

  const fetchQueries = async () => {
    try {
      setLoading(true);
      const data = await getAllSQLQueries();
      setQueries(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch SQL queries",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      const newQuery = await createSQLQuery(formData as CreateSQLQueryRequest);
      setQueries([...queries, newQuery]);
      resetForm();
      toast({
        title: "Success",
        description: "SQL query created successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create SQL query",
        variant: "destructive",
      });
    }
  };

  const handleEdit = async () => {
    if (!editingQuery) return;
    
    try {
      const updateData: UpdateSQLQueryRequest = {
        name: formData.name,
        description: formData.description,
        query: formData.query,
      };
      const updatedQuery = await updateSQLQuery(editingQuery._id, updateData);
      setQueries(queries.map(q => q._id === editingQuery._id ? updatedQuery : q));
      setEditingQuery(null);
      resetForm();
      toast({
        title: "Success",
        description: "SQL query updated successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update SQL query",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this SQL query?")) return;
    
    try {
      await deleteSQLQuery(id);
      setQueries(queries.filter(q => q._id !== id));
      toast({
        title: "Success",
        description: "SQL query deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete SQL query",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      query: "",
      userId: "default-user-id"
    });
  };

  const openEditDialog = (query: SQLQuery) => {
    setEditingQuery(query);
    setFormData({
      name: query.name,
      description: query.description,
      query: query.query,
      userId: query.userId
    });
  };

  const filteredQueries = queries.filter(query =>
    query.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    query.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    query.query.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <PageContainer>
      <Content>
        <Header>
          <div>
            <Link href="/">
              <BackButton variant="ghost" size="sm">
                <ArrowLeft />
                Back to Dashboard
              </BackButton>
            </Link>
            <h1>SQL Queries Management</h1>
            <p>Manage and organize your SQL queries</p>
          </div>
        </Header>

        <ActionsBar>
          <SearchContainer>
            <Search className="search-icon" />
            <SearchInput
              placeholder="Search queries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchContainer>
        </ActionsBar>

        {/* Inline Form for Adding/Editing SQL Queries */}
        <StyledCard>
          <CardHeader>
            <StyledCardTitle>
              <Database className="h-5 w-5" />
              {editingQuery ? "Edit SQL Query" : "Add New SQL Query"}
            </StyledCardTitle>
          </CardHeader>
          <CardContent>
            <EnhancedFormContainer>
              <FormRow>
                <FormField>
                  <StyledLabel>Query Name</StyledLabel>
                  <StyledInput
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Enter a descriptive name for your query"
                  />
                </FormField>
                <FormField>
                  <StyledLabel>Description</StyledLabel>
                  <StyledInput
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Brief description of what this query does"
                  />
                </FormField>
              </FormRow>
              <FormField>
                <StyledLabel>SQL Query</StyledLabel>
                <StyledTextarea
                  value={formData.query}
                  onChange={(e) => setFormData({...formData, query: e.target.value})}
                  placeholder="SELECT * FROM table_name WHERE condition..."
                  rows={6}
                />
              </FormField>
              <EnhancedFormActions>
                {editingQuery && (
                  <Button variant="outline" onClick={() => {
                    setEditingQuery(null);
                    resetForm();
                  }}>
                    Cancel Edit
                  </Button>
                )}
                <Button variant="outline" onClick={resetForm}>
                  Clear Form
                </Button>
                <PrimaryButton onClick={editingQuery ? handleEdit : handleCreate}>
                  {editingQuery ? "Update Query" : "Create Query"}
                </PrimaryButton>
              </EnhancedFormActions>
            </EnhancedFormContainer>
          </CardContent>
        </StyledCard>

        <StyledCard>
          <CardHeader>
            <StyledCardTitle>
              <Database className="h-5 w-5" />
              SQL Queries ({filteredQueries.length})
            </StyledCardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <LoadingState>Loading queries...</LoadingState>
            ) : filteredQueries.length === 0 ? (
              <EmptyState>
                <Database className="h-12 w-12 text-muted-foreground mb-4" />
                <h3>No SQL queries found</h3>
                <p>Create your first SQL query to get started</p>
              </EmptyState>
            ) : (
              <StyledTable>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-1/4">Name</TableHead>
                    <TableHead className="w-2/4">Query Preview</TableHead>
                    <TableHead className="w-1/6">Created</TableHead>
                    <TableHead className="w-1/12 text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredQueries.map((query) => (
                    <StyledTableRow key={query._id}>
                      <TableCell className="font-semibold text-primary">{query.name}</TableCell>
                      <TableCell>
                        <QueryPreview>
                          {query.query.length > 80 
                            ? `${query.query.substring(0, 80)}...` 
                            : query.query
                          }
                        </QueryPreview>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(query.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <ActionButtons>
                          <ActionButton
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditDialog(query)}
                            className="edit-btn"
                          >
                            <Edit className="h-4 w-4" />
                          </ActionButton>
                          <ActionButton
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(query._id)}
                            className="delete-btn"
                          >
                            <Trash2 className="h-4 w-4" />
                          </ActionButton>
                        </ActionButtons>
                      </TableCell>
                    </StyledTableRow>
                  ))}
                </TableBody>
              </StyledTable>
            )}
          </CardContent>
        </StyledCard>
      </Content>
    </PageContainer>
  );
}