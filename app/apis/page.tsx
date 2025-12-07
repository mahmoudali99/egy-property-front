"use client";
import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { theme } from "@/lib/theme";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Power, 
  PowerOff, 
  Settings, 
  Globe, 
  Code, 
  Eye,
  EyeOff,
  Save,
  X,
  AlertCircle,
  CheckCircle
} from "lucide-react";
import axios from "axios";
import { baseURLExecute } from "@/services/API";

interface APIConfig {
  _id: string;
  name: string;
  url: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  description: string;
  bodyStructure: Record<string, any> | null;
  headers: Record<string, string>;
  isActive: boolean;
  userId: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

interface APIFormData {
  name: string;
  url: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  description: string;
  bodyStructure: string;
  headers: string;
  isActive: boolean;
}

export default function APIsPage() {
  const [apis, setApis] = useState<APIConfig[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingApi, setEditingApi] = useState<APIConfig | null>(null);
  const [formData, setFormData] = useState<APIFormData>({
    name: '',
    url: '',
    method: 'GET',
    description: '',
    bodyStructure: '',
    headers: '',
    isActive: true
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [expandedApi, setExpandedApi] = useState<string | null>(null);

  // Initialize axios base URL
  useEffect(() => {
    baseURLExecute();
  }, []);

  // Fetch APIs
  useEffect(() => {
    fetchAPIs();
  }, []);

  const fetchAPIs = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/apis');
      
      // Handle the nested response structure: { success: true, data: [...] }
      let apiData: APIConfig[] = [];
      if (response.data && response.data.success && Array.isArray(response.data.data)) {
        apiData = response.data.data;
      } else if (Array.isArray(response.data)) {
        // Fallback for direct array response
        apiData = response.data;
      }
      
      setApis(apiData);
      setError(''); // Clear any previous errors
    } catch (error) {
      console.error('Error fetching APIs:', error);
      setError('Failed to fetch API configurations');
      setApis([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle URL change without validation
  const handleUrlChange = (url: string) => {
    setFormData({ ...formData, url });
  };

  // URL validation removed per request

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // URL validation removed

    // Validate required fields
    if (!formData.name.trim()) {
      setError('API name is required');
      return;
    }

    try {
      // Parse JSON fields
      const bodyStructure = JSON.parse(formData.bodyStructure);
      const headers = JSON.parse(formData.headers);

      const apiData = {
        ...formData,
        bodyStructure,
        headers
      };

      if (editingApi) {
        await axios.put(`/apis/${editingApi._id}`, apiData);
        setSuccess('API configuration updated successfully');
      } else {
        await axios.post('/apis', apiData);
        setSuccess('API configuration created successfully');
      }

      resetForm();
      fetchAPIs();
    } catch (error: any) {
      console.error('Error saving API:', error);
      if (error.message.includes('JSON')) {
        setError('Invalid JSON format in Body Structure or Headers');
      } else {
        setError('Failed to save API configuration');
      }
    }
  };

  const handleEdit = (api: APIConfig) => {
    setEditingApi(api);
    setFormData({
      name: api.name,
      url: api.url,
      method: api.method,
      description: api.description,
      bodyStructure: JSON.stringify(api.bodyStructure, null, 2),
      headers: JSON.stringify(api.headers, null, 2),
      isActive: api.isActive
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this API configuration?')) return;

    try {
      await axios.delete(`/apis/${id}`);
      setSuccess('API configuration deleted successfully');
      fetchAPIs();
    } catch (error) {
      console.error('Error deleting API:', error);
      setError('Failed to delete API configuration');
    }
  };

  const handleToggleStatus = async (id: string) => {
    try {
      await axios.patch(`/apis/${id}/toggle`);
      setSuccess('API status updated successfully');
      fetchAPIs();
    } catch (error) {
      console.error('Error toggling API status:', error);
      setError('Failed to update API status');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      url: '',
      method: 'GET',
      description: '',
      bodyStructure: '{}',
      headers: '{"Content-Type": "application/json"}',
      isActive: true
    });
    setEditingApi(null);
    setShowForm(false);
  };



  if (loading) {
    return (
      <Container>
        <LoadingContainer>
          <Settings size={48} />
          <p>Loading API configurations...</p>
        </LoadingContainer>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <div>
          <h1>API Management</h1>
          <p>Configure and manage property search APIs</p>
        </div>
        <HeaderActions>
          <AddButton onClick={() => setShowForm(true)}>
            <Plus size={20} />
            Add API
          </AddButton>
        </HeaderActions>
      </Header>

      {error && (
        <Alert $type="error">
          <AlertCircle size={20} />
          {error}
        </Alert>
      )}

      {success && (
        <Alert $type="success">
          <CheckCircle size={20} />
          {success}
        </Alert>
      )}

      {showForm && (
        <FormOverlay>
          <FormContainer>
            <FormHeader>
              <h2>{editingApi ? 'Edit API Configuration' : 'Add New API Configuration'}</h2>
              <CloseButton onClick={resetForm}>
                <X size={20} />
              </CloseButton>
            </FormHeader>

            <Form onSubmit={handleSubmit}>
              <FormRow>
                <FormGroup>
                  <label>API Name</label>
                  <Input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Property Search API"
                    required
                  />
                </FormGroup>
                <FormGroup>
                  <label>Method</label>
                  <Select
                    value={formData.method}
                    onChange={(e) => setFormData({ ...formData, method: e.target.value as any })}
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                    <option value="DELETE">DELETE</option>
                    <option value="PATCH">PATCH</option>
                  </Select>
                </FormGroup>
              </FormRow>

              <FormGroup>
                <label>API URL</label>
                <Input
                  type="text"
                  value={formData.url}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  placeholder="https://api.example.com/endpoint or /get-primary-unit"
                  required
                />
              </FormGroup>

              <FormGroup>
                <label>Description</label>
                <TextArea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe what this API does..."
                  rows={3}
                />
              </FormGroup>

              <FormGroup>
                <label>Body Structure (JSON)</label>
                <TextArea
                  value={formData.bodyStructure}
                  onChange={(e) => setFormData({ ...formData, bodyStructure: e.target.value })}
                  placeholder='{"key": "value"}'
                  rows={6}
                  style={{ fontFamily: 'monospace' }}
                />
              </FormGroup>

              <FormGroup>
                <label>Headers (JSON)</label>
                <TextArea
                  value={formData.headers}
                  onChange={(e) => setFormData({ ...formData, headers: e.target.value })}
                  placeholder='{"Content-Type": "application/json"}'
                  rows={4}
                  style={{ fontFamily: 'monospace' }}
                />
              </FormGroup>

              <FormGroup>
                <CheckboxContainer>
                  <Checkbox
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  />
                  <label>Active</label>
                </CheckboxContainer>
              </FormGroup>

              <FormActions>
                <CancelButton type="button" onClick={resetForm}>
                  Cancel
                </CancelButton>
                <SubmitButton type="submit">
                  <Save size={20} />
                  {editingApi ? 'Update API' : 'Create API'}
                </SubmitButton>
              </FormActions>
            </Form>
          </FormContainer>
        </FormOverlay>
      )}

      <APIsList>
        {apis.length === 0 ? (
          <EmptyState>
            <Globe size={64} />
            <h3>No API Configurations</h3>
            <p>Create your first API configuration to start managing property search endpoints</p>
            <AddButton onClick={() => setShowForm(true)}>
              <Plus size={20} />
              Add Your First API
            </AddButton>
          </EmptyState>
        ) : (
          apis.map((api) => (
            <APICard key={api._id}>
              <APICardHeader>
                <APIInfo>
                  <APIName>{api.name}</APIName>
                  <APIUrl>
                    <MethodBadge $method={api.method}>{api.method}</MethodBadge>
                    {api.url}
                  </APIUrl>
                  <APIDescription>{api.description}</APIDescription>
                </APIInfo>
                <APIActions>
                  <StatusToggle
                    $isActive={api.isActive}
                    onClick={() => handleToggleStatus(api._id)}
                    title={api.isActive ? 'Deactivate API' : 'Activate API'}
                  >
                    {api.isActive ? <Power size={16} /> : <PowerOff size={16} />}
                  </StatusToggle>
                  <ActionButton onClick={() => setExpandedApi(expandedApi === api._id ? null : api._id)}>
                    {expandedApi === api._id ? <EyeOff size={16} /> : <Eye size={16} />}
                  </ActionButton>
                  <ActionButton onClick={() => handleEdit(api)}>
                    <Edit size={16} />
                  </ActionButton>
                  <ActionButton onClick={() => handleDelete(api._id)} $danger>
                    <Trash2 size={16} />
                  </ActionButton>
                </APIActions>
              </APICardHeader>

              {expandedApi === api._id && (
                <APIDetails>
                  <DetailSection>
                    <h4>Body Structure</h4>
                    <CodeBlock>
                      <pre>{JSON.stringify(api.bodyStructure, null, 2)}</pre>
                    </CodeBlock>
                  </DetailSection>
                  <DetailSection>
                    <h4>Headers</h4>
                    <CodeBlock>
                      <pre>{JSON.stringify(api.headers, null, 2)}</pre>
                    </CodeBlock>
                  </DetailSection>
                  <DetailSection>
                    <h4>Metadata</h4>
                    <MetadataGrid>
                      <MetadataItem>
                        <span>Created:</span>
                        <span>{new Date(api.createdAt).toLocaleDateString()}</span>
                      </MetadataItem>
                      <MetadataItem>
                        <span>Updated:</span>
                        <span>{new Date(api.updatedAt).toLocaleDateString()}</span>
                      </MetadataItem>
                      <MetadataItem>
                        <span>Status:</span>
                        <StatusBadge $isActive={api.isActive}>
                          {api.isActive ? 'Active' : 'Inactive'}
                        </StatusBadge>
                      </MetadataItem>
                    </MetadataGrid>
                  </DetailSection>
                </APIDetails>
              )}
            </APICard>
          ))
        )}
      </APIsList>
    </Container>
  );
}

// Styled Components
const Container = styled.div`
  padding: 2rem;
  background: ${theme.colors.background};
  min-height: 100vh;
`;

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 50vh;
  gap: 1rem;
  color: ${theme.colors.mutedForeground};

  svg {
    color: ${theme.colors.primary};
  }
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;

  h1 {
    font-size: 2rem;
    font-weight: 700;
    color: ${theme.colors.foreground};
    margin-bottom: 0.5rem;
  }

  p {
    color: ${theme.colors.mutedForeground};
  }

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 1rem;
  }
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 1rem;
`;

const AddButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: ${theme.colors.primary};
  color: white;
  border: none;
  border-radius: ${theme.borderRadius.md};
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: ${theme.colors.primary}dd;
  }
`;



const Alert = styled.div<{ $type: 'error' | 'success' }>`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  margin-bottom: 1.5rem;
  border-radius: ${theme.borderRadius.md};
  background: ${props => props.$type === 'error' ? theme.colors.destructive + '10' : theme.colors.success + '10'};
  border: 1px solid ${props => props.$type === 'error' ? theme.colors.destructive + '30' : theme.colors.success + '30'};
  color: ${props => props.$type === 'error' ? theme.colors.destructive : theme.colors.success};
`;

const FormOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
`;

const FormContainer = styled.div`
  background: ${theme.colors.card};
  border-radius: ${theme.borderRadius.xl};
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
`;

const FormHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid ${theme.colors.cardBorder};

  h2 {
    font-size: 1.25rem;
    font-weight: 600;
    color: ${theme.colors.foreground};
  }
`;

const CloseButton = styled.button`
  padding: 0.5rem;
  background: transparent;
  border: none;
  color: ${theme.colors.mutedForeground};
  cursor: pointer;
  border-radius: ${theme.borderRadius.sm};

  &:hover {
    background: ${theme.colors.muted};
  }
`;

const Form = styled.form`
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  label {
    font-weight: 600;
    color: ${theme.colors.foreground};
    font-size: 0.875rem;
  }
`;

const Input = styled.input`
  padding: 0.75rem;
  border: 1px solid ${theme.colors.cardBorder};
  border-radius: ${theme.borderRadius.md};
  background: ${theme.colors.background};
  color: ${theme.colors.foreground};

  &:focus {
    outline: none;
    border-color: ${theme.colors.primary};
  }
`;

const Select = styled.select`
  padding: 0.75rem;
  border: 1px solid ${theme.colors.cardBorder};
  border-radius: ${theme.borderRadius.md};
  background: ${theme.colors.background};
  color: ${theme.colors.foreground};

  &:focus {
    outline: none;
    border-color: ${theme.colors.primary};
  }
`;

const TextArea = styled.textarea`
  padding: 0.75rem;
  border: 1px solid ${theme.colors.cardBorder};
  border-radius: ${theme.borderRadius.md};
  background: ${theme.colors.background};
  color: ${theme.colors.foreground};
  resize: vertical;

  &:focus {
    outline: none;
    border-color: ${theme.colors.primary};
  }
`;

const CheckboxContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Checkbox = styled.input`
  width: 1rem;
  height: 1rem;
`;

const FormActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding-top: 1rem;
  border-top: 1px solid ${theme.colors.cardBorder};
`;

const CancelButton = styled.button`
  padding: 0.75rem 1.5rem;
  background: transparent;
  color: ${theme.colors.mutedForeground};
  border: 1px solid ${theme.colors.cardBorder};
  border-radius: ${theme.borderRadius.md};
  cursor: pointer;

  &:hover {
    background: ${theme.colors.muted};
  }
`;

const SubmitButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: ${theme.colors.primary};
  color: white;
  border: none;
  border-radius: ${theme.borderRadius.md};
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background: ${theme.colors.primary}dd;
  }
`;

const APIsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  text-align: center;
  color: ${theme.colors.mutedForeground};

  svg {
    color: ${theme.colors.primary};
    margin-bottom: 1rem;
  }

  h3 {
    font-size: 1.5rem;
    font-weight: 600;
    color: ${theme.colors.foreground};
    margin-bottom: 0.5rem;
  }

  p {
    margin-bottom: 2rem;
    max-width: 400px;
  }
`;

const APICard = styled.div`
  background: ${theme.colors.card};
  border: 1px solid ${theme.colors.cardBorder};
  border-radius: ${theme.borderRadius.xl};
  overflow: hidden;
  transition: all 0.2s;

  &:hover {
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07), 0 12px 24px -8px rgba(0, 0, 0, 0.12);
  }
`;

const APICardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 1.5rem;
  gap: 1rem;
`;

const APIInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

const APIName = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: ${theme.colors.foreground};
  margin-bottom: 0.5rem;
`;

const APIUrl = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
  font-family: monospace;
  font-size: 0.875rem;
  color: ${theme.colors.mutedForeground};
`;

const MethodBadge = styled.span<{ $method: string }>`
  padding: 0.25rem 0.5rem;
  border-radius: ${theme.borderRadius.sm};
  font-size: 0.75rem;
  font-weight: 600;
  background: ${props => {
    switch (props.$method) {
      case 'GET': return '#10B981';
      case 'POST': return '#3B82F6';
      case 'PUT': return '#F59E0B';
      case 'DELETE': return '#EF4444';
      case 'PATCH': return '#8B5CF6';
      default: return theme.colors.muted;
    }
  }}20;
  color: ${props => {
    switch (props.$method) {
      case 'GET': return '#10B981';
      case 'POST': return '#3B82F6';
      case 'PUT': return '#F59E0B';
      case 'DELETE': return '#EF4444';
      case 'PATCH': return '#8B5CF6';
      default: return theme.colors.foreground;
    }
  }};
`;

const APIDescription = styled.p`
  color: ${theme.colors.mutedForeground};
  font-size: 0.875rem;
  line-height: 1.5;
`;

const APIActions = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const ActionButton = styled.button<{ $danger?: boolean }>`
  padding: 0.5rem;
  background: transparent;
  border: 1px solid ${theme.colors.cardBorder};
  border-radius: ${theme.borderRadius.md};
  color: ${props => props.$danger ? theme.colors.destructive : theme.colors.mutedForeground};
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: ${props => props.$danger ? theme.colors.destructive + '10' : theme.colors.muted};
    border-color: ${props => props.$danger ? theme.colors.destructive : theme.colors.primary};
  }
`;

const StatusToggle = styled.button<{ $isActive: boolean }>`
  padding: 0.5rem;
  background: ${props => props.$isActive ? theme.colors.success + '10' : theme.colors.muted};
  border: 1px solid ${props => props.$isActive ? theme.colors.success : theme.colors.cardBorder};
  border-radius: ${theme.borderRadius.md};
  color: ${props => props.$isActive ? theme.colors.success : theme.colors.mutedForeground};
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: ${props => props.$isActive ? theme.colors.success + '20' : theme.colors.muted};
  }
`;

const APIDetails = styled.div`
  border-top: 1px solid ${theme.colors.cardBorder};
  padding: 1.5rem;
  background: ${theme.colors.muted}50;
`;

const DetailSection = styled.div`
  margin-bottom: 1.5rem;

  &:last-child {
    margin-bottom: 0;
  }

  h4 {
    font-size: 0.875rem;
    font-weight: 600;
    color: ${theme.colors.foreground};
    margin-bottom: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
`;

const CodeBlock = styled.div`
  background: ${theme.colors.background};
  border: 1px solid ${theme.colors.cardBorder};
  border-radius: ${theme.borderRadius.md};
  padding: 1rem;
  overflow-x: auto;

  pre {
    margin: 0;
    font-family: 'Courier New', monospace;
    font-size: 0.875rem;
    color: ${theme.colors.foreground};
    white-space: pre-wrap;
  }
`;

const MetadataGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
`;

const MetadataItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: ${theme.colors.background};
  border: 1px solid ${theme.colors.cardBorder};
  border-radius: ${theme.borderRadius.md};

  span:first-child {
    font-weight: 600;
    color: ${theme.colors.mutedForeground};
  }

  span:last-child {
    color: ${theme.colors.foreground};
  }
`;

const StatusBadge = styled.span<{ $isActive: boolean }>`
  padding: 0.25rem 0.75rem;
  border-radius: ${theme.borderRadius.full};
  font-size: 0.75rem;
  font-weight: 600;
  background: ${props => props.$isActive ? theme.colors.success + '20' : theme.colors.muted};
  color: ${props => props.$isActive ? theme.colors.success : theme.colors.mutedForeground};
`;

// Removed ValidationMessage styled component as URL validations are disabled