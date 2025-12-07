"use client";
import React, { useState } from "react";
import { ArrowLeft, CheckCircle2, XCircle, Package, Calendar, DollarSign } from "lucide-react";
import Link from "next/link";
import styled from "styled-components";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/lib/hooks/use-toast";
import type { Request } from "@/shared/types";
import { theme } from "@/lib/theme";
import axios from "axios";

export default function Requests() {
  const { toast } = useToast();
  const [requests, setRequests] = useState<Request[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<Request[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  // ---
  React.useEffect(() => {
    (async function() {
      const orders = (await axios.get('/orders')).data;
      const requests: any = [];

      for (const order of orders) {
        const customer = (await axios.get(`/orders/${order._id}`)).data;
        requests.push({ 
          id: order._id, 
          orderId: order.order_code, 
          customerName: order.customer_name,
          customerPhone: order.customer_phone,
          customerAddress: order.customer_address,
          status: order.status,
          medicines: customer.items.map((i: any) => `${i.medicine_name} (${i.quantity} units)`),
          medicineItems: customer.items, // Store full medicine items with status
          totalAmount: order.total_amount,
          date: new Date(order.createdAt), 
        });
      }
      setIsLoading(false);
      setRequests(requests);
      setFilteredRequests(requests); // Initialize filtered requests
    })();
  }, []);

  // Filter requests by date range
  const filterRequestsByDate = () => {
    if (!startDate && !endDate) {
      setFilteredRequests(requests);
      return;
    }

    const filtered = requests.filter((request) => {
      const requestDate = new Date(request.date);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;

      if (start && end) {
        return requestDate >= start && requestDate <= end;
      } else if (start) {
        return requestDate >= start;
      } else if (end) {
        return requestDate <= end;
      }
      return true;
    });

    setFilteredRequests(filtered);
  };

  // Calculate total revenue from filtered requests
  const calculateTotalRevenue = () => {
    return filteredRequests.reduce((total, request) => {
      return total + (request.totalAmount || 0);
    }, 0);
  };

  // Apply filter when dates change
  React.useEffect(() => {
    filterRequestsByDate();
  }, [startDate, endDate, requests]);

  const handleAccept = async (request: Request) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === request.id ? { ...r, status: "completed" } : r
      )
    );
    setFilteredRequests((prev) =>
      prev.map((r) =>
        r.id === request.id ? { ...r, status: "completed" } : r
      )
    );
    toast({
      title: "Request Approved",
      description: `Order ${request.orderId} for ${request.customerName} has been confirmed.`,
    });
    await axios.patch(`/orders/${request.id}/status`, { status: 'completed' });
  };

  const handleReject = async (request: Request) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === request.id ? { ...r, status: "cancelled" } : r
      )
    );
    setFilteredRequests((prev) =>
      prev.map((r) =>
        r.id === request.id ? { ...r, status: "cancelled" } : r
      )
    );
    toast({
      title: "Request Rejected",
      description: `Order ${request.orderId} for ${request.customerName} has been rejected.`,
      variant: "destructive",
    });
    await axios.patch(`/orders/${request.id}/status`, { status: 'cancelled' });
  };

  return (
    <PageContainer>
      <Content>
        <Header>
          <Link href="/">
            <BackButton variant="ghost" size="sm" data-testid="button-back-dashboard">
              <ArrowLeft />
              Back to Dashboard
            </BackButton>
          </Link>
          <h1>Approval Requests</h1>
          <p>Review and process pending medication orders</p>
        </Header>

        {/* Date Filter and Revenue Display */}
        <div className="date-filter-container">
          <div className="filter-section">
            {/* Date Filter */}
            <div>
              <div className="filter-label">
                <Calendar style={{ height: '1.25rem', width: '1.25rem', color: '#6b7280' }} />
                <span>Filter by Date Range</span>
              </div>
              <div className="date-inputs">
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="date-input"
                  placeholder="Start Date"
                />
                <span style={{ color: '#6b7280', fontWeight: '500' }}>to</span>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="date-input"
                  placeholder="End Date"
                />
              </div>
            </div>
            
            {/* Total Revenue Display */}
            <div className="revenue-display">
              <DollarSign style={{ height: '1.5rem', width: '1.5rem', color: '#15803d' }} />
              <div>
                <div style={{ fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Total Revenue</div>
                <div className="revenue-amount">
                  EGP {calculateTotalRevenue().toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        </div>

        <Card style={{ borderColor: theme.colors.cardBorder }}>
          <CardContent style={{ padding: 0 }}>
            <TableContainer>
              <StyledTable>
                <TableHeader>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer Info</th>
                    <th>Medicine</th>
                    <th>Total Amount</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </TableHeader>
                <tbody>
                  {filteredRequests.length > 0 ? (
                    filteredRequests.map((request, index) => (
                      <TableRow
                        key={request.id}
                        $index={index}
                        data-testid={`row-request-${request.id}`}
                      >
                        <TableCell>
                          <span className="mono">{request.orderId}</span>
                        </TableCell>
                        <TableCell>
                          <CustomerInfo>
                            <div className="customer-name">{request.customerName}</div>
                            <div className="customer-phone">{request.customerPhone}</div>
                            <div className="customer-address">{request.customerAddress}</div>
                          </CustomerInfo>
                        </TableCell>
                        <TableCell>
                          { request.medicineItems?.map((item: any, idx: number) => (
                            <div key={ idx } className="medicine-item" style={{ lineHeight: 1.6, marginBottom: '0.5rem' }}>
                              <div className="icon-text">
                                <Package />
                                <span>{item.medicine_name} ({item.quantity} units)</span>
                                <Badge
                                  style={{
                                    marginLeft: '0.5rem',
                                    backgroundColor: item.status === 'available' 
                                      ? 'hsl(var(--chart-2))' 
                                      : item.status === 'out_of_stock'
                                      ? 'hsl(var(--destructive))'
                                      : item.status === 'low_stock'
                                      ? 'hsl(var(--warning))'
                                      : 'hsl(var(--muted))',
                                    color: 'white',
                                    fontSize: '0.75rem'
                                  }}
                                >
                                  {item.status === 'available' ? 'Available' : 
                                   item.status === 'out_of_stock' ? 'Out of Stock' :
                                   item.status === 'low_stock' ? 'Low Stock' : 
                                   item.status}
                                </Badge>
                              </div>
                            </div>
                          )) }
                        </TableCell>
                        <TableCell>
                          <span className="medium">EGP {request.totalAmount}</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-muted">
                            {new Date(request.date).toLocaleDateString()}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge
                            style={{
                              backgroundColor:
                                request.status === "pending"
                                  ? 'hsl(var(--warning))'
                                  : request.status === "completed"
                                  ? 'hsl(var(--chart-2))'
                                  : theme.colors.destructive,
                              color: 'white'
                            }}
                            data-testid={`badge-status-${request.id}`}
                          >
                            {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Actions>
                            {request.status === "pending" ? (
                              <>
                                <ActionButton
                                  size="sm"
                                  variant="default"
                                  $success
                                  onClick={() => handleAccept(request)}
                                  data-testid={`button-accept-${request.id}`}
                                >
                                  <CheckCircle2 />
                                  Accept
                                </ActionButton>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleReject(request)}
                                  data-testid={`button-reject-${request.id}`}
                                >
                                  <XCircle />
                                  Reject
                                </Button>
                              </>
                            ) : (
                              <span className="text-muted">Processed</span>
                            )}
                          </Actions>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <EmptyRow>
                      <td colSpan={8}>
                        <div>
                          <Package />
                          <p>{ isLoading ?  'Data is now fetching...' : (requests.length === 0 ? 'No orders found' : 'No orders match the selected date range') }</p>
                        </div>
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

  .medicine-item {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    
    .icon-text {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
    }
  }

  .date-filter-container {
    background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
    border: 1px solid #cbd5e1;
    border-radius: 12px;
    padding: 1.5rem;
    margin-bottom: 1.5rem;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  }

  .filter-section {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  @media (min-width: 768px) {
    .filter-section {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }
  }

  .date-inputs {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .date-input {
    min-width: 150px;
    border-radius: 8px;
    border: 2px solid #e2e8f0;
    transition: border-color 0.2s ease;
  }

  .date-input:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }

  .revenue-display {
    background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%);
    border: 2px solid #16a34a;
    border-radius: 12px;
    padding: 1rem 1.5rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    transition: transform 0.2s ease;
  }

  .revenue-display:hover {
    transform: translateY(-1px);
  }

  .revenue-amount {
    font-size: 1.25rem;
    font-weight: 700;
    color: #15803d;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  }

  .filter-label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 600;
    color: #374151;
    margin-bottom: 0.5rem;
  }

  @media (max-width: 640px) {
    .date-inputs {
      flex-direction: column;
      align-items: stretch;
    }
    
    .date-input {
      min-width: unset;
      width: 100%;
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