"use client";
import React, { useState, useEffect } from "react";
import { ArrowLeft, CheckCircle2, XCircle, Pill } from "lucide-react";
import Link from "next/link";
import styled from "styled-components";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/lib/hooks/use-toast";
import { theme } from "@/lib/theme";
import { 
  getPendingMedicineAlternatives, 
  approveMedicineAlternative, 
  baseURLExecute,
  MedicineAlternativeRequest 
} from "../../services/API";

export default function MedicineAlternatives() {
  const { toast } = useToast();
  const [requests, setRequests] = useState<MedicineAlternativeRequest[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        baseURLExecute();
        const data = await getPendingMedicineAlternatives();
        setRequests(data);
      } catch (error) {
        console.error('Error fetching medicine alternative requests:', error);
        toast({
          title: "Error",
          description: "Failed to fetch medicine alternative requests.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchRequests();
  }, [toast]);

  const handleAccept = async (request: MedicineAlternativeRequest) => {
    try {
      await approveMedicineAlternative(request._id);
      
      setRequests((prev) =>
        prev.filter((r) => r._id !== request._id)
      );
      
      toast({
        title: "Request Approved",
        description: `Alternative medicine ${request.alternative_medicine} approved for customer.`,
      });
    } catch (error) {
      console.error('Error approving request:', error);
      toast({
        title: "Error",
        description: "Failed to approve the request. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleReject = async (request: MedicineAlternativeRequest) => {
    // For now, reject button doesn't do anything as requested
    toast({
      title: "Reject Feature",
      description: "Reject functionality will be implemented later.",
      variant: "default",
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <PageContainer>
      <Content>
        <Header>
          <Link href="/">
            <BackButton variant="ghost" size="sm">
              <ArrowLeft />
              Back to Dashboard
            </BackButton>
          </Link>
          <h1>Medicine Alternative Requests</h1>
          <p>Review and process pending medicine alternative requests</p>
        </Header>

        <Card style={{ borderColor: theme.colors.cardBorder }}>
          <CardContent style={{ padding: 0 }}>
            <TableContainer>
              <StyledTable>
                <TableHeader>
                  <tr>
                    <th>Original Medicine</th>
                    <th>Alternative Medicine</th>
                    <th>Reason</th>
                    <th>Customer Phone</th>
                    <th>Message</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </TableHeader>
                <tbody>
                  {isLoading ? (
                    <EmptyRow>
                      <td colSpan={8}>
                        <div>Loading requests...</div>
                      </td>
                    </EmptyRow>
                  ) : requests.length > 0 ? (
                    requests.map((request, index) => (
                      <TableRow
                        key={request._id}
                        $index={index}
                      >
                        <TableCell>
                          <div className="icon-text">
                            <Pill />
                            <span className="medium">{request.original_medicine}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="medium">{request.alternative_medicine}</span>
                        </TableCell>
                        <TableCell>
                          <span className="text">{request.reason}</span>
                        </TableCell>
                        <TableCell>
                          <span className="mono">{request.customer_phone}</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-muted">{request.message_to_customer}</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-muted">{formatDate(request.createdAt)}</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {request.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Actions>
                            <ActionButton
                              size="sm"
                              $success
                              onClick={() => handleAccept(request)}
                            >
                              <CheckCircle2 size={14} />
                              Accept
                            </ActionButton>
                            <ActionButton
                              size="sm"
                              variant="destructive"
                              onClick={() => handleReject(request)}
                            >
                              <XCircle size={14} />
                              Reject
                            </ActionButton>
                          </Actions>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <EmptyRow>
                      <td colSpan={8}>
                        <Pill />
                        <p>No pending medicine alternative requests found.</p>
                      </td>
                    </EmptyRow>
                  )}
                </tbody>
              </StyledTable>
            </TableContainer>
          </CardContent>
        </Card>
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