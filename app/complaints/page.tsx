"use client";
import React, { useState } from "react";
import { ArrowLeft, CheckCircle2, XCircle, MessageSquare, Clock, AlertCircle, CheckCircle, Check, X, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styled from "styled-components";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger2 as SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useToast } from "@/lib/hooks/use-toast";
import { theme } from "@/lib/theme";
import axios from "axios";

interface Complaint {
  _id: string;
  customerName: string;
  customerPhone: string;
  content: string;
  title: string;
  complaintNumber: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  userId: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

interface ComplaintsResponse {
  success: boolean;
  data: Complaint[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  message: string;
}

export default function Complaints() {
  const { toast } = useToast();
  const router = useRouter();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredComplaints, setFilteredComplaints] = useState<Complaint[]>([]);

  React.useEffect(() => {
    (async function() {
      setLoading(true);
      try {
        const response = await axios.get('/complaints');
        const complaintsData = response.data.data.map((complaint: any) => ({
          _id: complaint._id,
          complaintNumber: complaint.complaintNumber || `COMP-${complaint._id.slice(-6)}`,
          customerName: complaint.customerName,
          customerPhone: complaint.customerPhone,
          title: complaint.title,
          content: complaint.content,
          status: complaint.status,
          userId: complaint.userId,
          createdAt: complaint.createdAt,
          updatedAt: complaint.updatedAt,
          __v: complaint.__v || 0,
        }));
        setComplaints(complaintsData);
        setFilteredComplaints(complaintsData);
      } catch (error) {
        console.error('Error fetching complaints:', error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Search functionality
  React.useEffect(() => {
    if (!searchTerm) {
      setFilteredComplaints(complaints);
    } else {
      const filtered = complaints.filter((complaint) =>
        complaint.complaintNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        complaint.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        complaint.customerPhone.includes(searchTerm) ||
        complaint.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        complaint.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        complaint.status.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredComplaints(filtered);
    }
  }, [searchTerm, complaints]);

  // Helper function to format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Handle row click to open modal
  const handleRowClick = (complaint: Complaint) => {
    console.log('Row clicked:', complaint);
    console.log('Setting selected complaint and opening modal');
    setSelectedComplaint(complaint);
    setIsModalOpen(true);
  };

  // Handle status change
  const handleStatusChange = async (complaintId: string, newStatus: string) => {
    setLoading(true);
    try {
      setComplaints((prev) =>
        prev.map((c) =>
          c._id === complaintId ? { ...c, status: newStatus as any } : c
        )
      );
      setFilteredComplaints((prev) =>
        prev.map((c) =>
          c._id === complaintId ? { ...c, status: newStatus as any } : c
        )
      );
      toast({
        title: "Status Updated",
        description: `Complaint status has been updated to ${newStatus}.`,
      });
    } catch (error) {
      console.error('Error updating complaint status:', error);
      toast({
        title: "Error",
        description: "Failed to update complaint status. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (complaintId: string) => {
    setLoading(true);
    try {
      setComplaints((prev) =>
        prev.map((c) =>
          c._id === complaintId ? { ...c, status: "in_progress" } : c
        )
      );
      toast({
        title: "Complaint Accepted",
        description: `Complaint has been accepted and is now in progress.`,
      });
    } catch (error) {
      console.error('Error accepting complaint:', error);
      toast({
        title: "Error",
        description: "Failed to accept complaint. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (complaintId: string) => {
    setLoading(true);
    try {
      setComplaints((prev) => prev.filter((c) => c._id !== complaintId));
      toast({
        title: "Complaint Rejected",
        description: `Complaint has been rejected and removed.`,
      });
    } catch (error) {
      console.error('Error rejecting complaint:', error);
      toast({
        title: "Error",
        description: "Failed to reject complaint. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (complaintId: string) => {
    setLoading(true);
    try {
      setComplaints((prev) =>
        prev.map((c) =>
          c._id === complaintId ? { ...c, status: "resolved" } : c
        )
      );
      toast({
        title: "Complaint Resolved",
        description: `Complaint has been successfully resolved.`,
      });
    } catch (error) {
      console.error('Error resolving complaint:', error);
      toast({
        title: "Error",
        description: "Failed to resolve complaint. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageContainer>
      <Content>
        <BackButton 
          variant="outline" 
          onClick={() => router.push('/dashboard')}
          data-testid="back-button"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </BackButton>

        <Header>
          <h1>Complaints Management</h1>
          <p>Review and manage customer complaints</p>
        </Header>

        {/* Search Bar */}
        <div style={{ marginBottom: '20px', position: 'relative', maxWidth: '400px' }}>
          <Search 
            size={20} 
            style={{ 
              position: 'absolute', 
              left: '12px', 
              top: '50%', 
              transform: 'translateY(-50%)', 
              color: '#666' 
            }} 
          />
          <Input
            type="text"
            placeholder="Search complaints..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ 
              paddingLeft: '40px',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              fontSize: '14px'
            }}
          />
        </div>

        <TableContainer>
          <StyledTable>
            <TableHeader>
              <tr>
                <th>Complaint Number</th>
                <th>Customer Info</th>
                <th>Complaint</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </TableHeader>
            <tbody>
              {filteredComplaints.length === 0 ? (
                 <EmptyRow>
                   <td colSpan={5}>
                     <div>
                       <MessageSquare />
                       <p>{loading ? 'Data is now fetching...' : searchTerm ? 'No complaints found matching your search' : 'No complaints at this time'}</p>
                     </div>
                   </td>
                 </EmptyRow>
              ) : (
                filteredComplaints.map((complaint, index) => (
                  <TableRow 
                    key={complaint._id} 
                    $index={index}
                    onClick={() => handleRowClick(complaint)}
                    style={{ cursor: 'pointer' }}
                  >
                    <TableCell>
                      <span className="mono">#{complaint.complaintNumber}</span>
                    </TableCell>
                    <TableCell>
                      <CustomerInfo>
                          <div className="customer-name">{complaint.customerName}</div>
                          <div className="customer-phone">{complaint.customerPhone}</div>
                        </CustomerInfo>
                    </TableCell>
                    <TableCell>
                      <div className="icon-text">
                        <MessageSquare />
                        <div>
                          <div style={{ fontWeight: 500, marginBottom: '2px' }}>{complaint.title}</div>
                          <div style={{ fontSize: '12px', color: '#666', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {complaint.content}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-muted">{formatDate(complaint.createdAt)}</span>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={complaint.status}
                        onValueChange={(value) => handleStatusChange(complaint._id, value)}
                        width="140px"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="in_progress">In Progress</SelectItem>
                          <SelectItem value="resolved">Resolved</SelectItem>
                          <SelectItem value="closed">Closed</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </tbody>
          </StyledTable>
        </TableContainer>

        {/* Complaint Details Modal */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent style={{ maxWidth: '600px' }}>
            <DialogHeader>
              <DialogTitle>Complaint Details</DialogTitle>
            </DialogHeader>
            {selectedComplaint ? (
              <div style={{ padding: '20px 0' }}>
                <div style={{ marginBottom: '20px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px' }}>
                    Complaint #{selectedComplaint.complaintNumber}
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: '500', color: '#666', textTransform: 'uppercase' }}>
                        Customer Name
                      </label>
                      <p style={{ margin: '4px 0 0 0', fontSize: '14px' }}>{selectedComplaint.customerName}</p>
                    </div>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: '500', color: '#666', textTransform: 'uppercase' }}>
                        Phone Number
                      </label>
                      <p style={{ margin: '4px 0 0 0', fontSize: '14px' }}>{selectedComplaint.customerPhone}</p>
                    </div>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: '500', color: '#666', textTransform: 'uppercase' }}>
                        Date Submitted
                      </label>
                      <p style={{ margin: '4px 0 0 0', fontSize: '14px' }}>{formatDate(selectedComplaint.createdAt)}</p>
                    </div>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: '500', color: '#666', textTransform: 'uppercase' }}>
                        Current Status
                      </label>
                      <p style={{ margin: '4px 0 0 0', fontSize: '14px', textTransform: 'capitalize' }}>{selectedComplaint.status}</p>
                    </div>
                  </div>
                </div>
                
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '500', color: '#666', textTransform: 'uppercase' }}>
                    Complaint Title
                  </label>
                  <p style={{ margin: '4px 0 0 0', fontSize: '14px', fontWeight: '500' }}>{selectedComplaint.title}</p>
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: '500', color: '#666', textTransform: 'uppercase' }}>
                    Complaint Details
                  </label>
                  <p style={{ 
                    margin: '4px 0 0 0', 
                    fontSize: '14px', 
                    lineHeight: '1.5',
                    padding: '12px',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '6px',
                    border: '1px solid #e9ecef'
                  }}>
                    {selectedComplaint.content}
                  </p>
                </div>

                <div style={{ marginTop: '24px', display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                  <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                    Close
                  </Button>
                  <Select
                    value={selectedComplaint.status}
                    onValueChange={(value) => {
                      handleStatusChange(selectedComplaint._id, value);
                      setIsModalOpen(false);
                    }}
                    width="140px"
                  >
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ) : (
              <div>No complaint selected</div>
            )}
          </DialogContent>
        </Dialog>
      </Content>
    </PageContainer>
  );
}

const PageContainer = styled.div`
  min-height: 100vh;
  background-color: ${theme.colors.background};
  padding: 1.5rem 1.5rem 5rem;
`;

const Content = styled.div`
  max-width: 80rem;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const Header = styled.div`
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

const TableContainer = styled.div`
  overflow-x: auto;
`;

const StyledTable = styled.table`
  width: 100%;
`;

const TableHeader = styled.thead`
  background-color: hsl(var(--muted) / 0.5);
  border-bottom: 1px solid ${theme.colors.cardBorder};

  th {
    text-align: left;
    padding: 1rem;
    font-size: 0.875rem;
    font-weight: 500;
    color: ${theme.colors.mutedForeground};
    text-transform: uppercase;
    letter-spacing: 0.025em;
  }

  th:last-child {
    text-align: right;
  }
`;

const TableRow = styled.tr<{ $index: number }>`
  border-bottom: 1px solid ${theme.colors.cardBorder};
  background-color: ${props => props.$index % 2 === 1 ? 'hsl(var(--muted) / 0.2)' : 'transparent'};
  transition: all 0.2s;

  &:hover {
    filter: brightness(0.97);
  }
`;

const TableCell = styled.td`
  padding: 1rem;

  .mono {
    font-family: ${theme.fonts.mono};
    font-size: 0.875rem;
    color: ${theme.colors.foreground};
    font-weight: 500;
  }

  .text {
    font-size: 0.875rem;
    color: ${theme.colors.foreground};
  }

  .text-muted {
    font-size: 0.875rem;
    color: ${theme.colors.mutedForeground};
  }

  .icon-text {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
    color: ${theme.colors.foreground};

    svg {
      height: 1rem;
      width: 1rem;
      color: ${theme.colors.primary};
    }
  }

  .medium {
    font-size: 0.875rem;
    font-weight: 500;
    color: ${theme.colors.foreground};
  }
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
`;

const CustomerInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;

  .customer-name {
    font-weight: 600;
    color: ${theme.colors.foreground};
    font-size: 0.875rem;
  }

  .customer-phone {
    font-size: 0.75rem;
    color: ${theme.colors.mutedForeground};
    direction: ltr;
  }

  .customer-address {
    font-size: 0.75rem;
    color: ${theme.colors.mutedForeground};
    direction: rtl;
    text-align: right;
  }
`;

const ActionButton = styled(Button)<{ $success?: boolean }>`
  ${props => props.$success && `
    background-color: hsl(var(--chart-2));
    color: white;
    &:hover {
      background-color: hsl(var(--chart-2) / 0.9);
    }
  `}

  svg {
    margin-right: 0.25rem;
  }
`;

const EmptyRow = styled.tr`
  td {
    padding: 2rem;
    text-align: center;
    color: ${theme.colors.mutedForeground};

    svg {
      height: 3rem;
      width: 3rem;
      margin: 0 auto 0.75rem;
      opacity: 0.5;
    }

    p {
      font-size: 0.875rem;
    }
  }
`;