"use client"
import React, { useState, useMemo, useRef, useEffect } from "react";
import { ArrowLeft, Phone, MessageSquare, Bot, User } from "lucide-react";
import Link from "next/link";
import styled from "styled-components";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { theme } from "@/lib/theme";
import { Customer, Message } from "@/shared/types";
import axios from "axios";

export default function Chatbot() {
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [customers, setCustomers] = React.useState<Customer[]>([]);
  const [messages, setMessages] = React.useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // ---
  React.useEffect(() => {
    (async function() {
      const chats = (await axios.get('/messages/chats')).data;
      setCustomers(chats.map((chat: any) => ({ id: chat.phone, name: chat.name, phone: chat.phone })));
    })();
  }, []);

  // --- 
  React.useEffect(() => {
    if (selectedCustomerId) {
      (async function() {
        const data = await getMessagesByCustomer(selectedCustomerId);
        setMessages(data);
      })();
    }
  }, [selectedCustomerId]);

  // Auto-scroll to end when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getMessagesByCustomer = async (customerId: string): Promise<Message[]> => {
    const response = (await axios.get(`/messages/${customerId}`)).data;
    // Handle both direct array and messages object format
    const data = response.messages || response;
    return data.map((item: any) => ({ 
      id: item._id, 
      customerId: item.phone, 
      content: item.message, 
      sender: item.isAgent ? 'ai' : 'customer', 
      timestamp: new Date(item.createdAt) 
    }));
  }

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);

  const getInitials = (name: string) => {
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  };

  // Function to check if content is a URL that should be displayed as an image
  const isImageUrl = (content: string) => {
    const urlPattern = /^https?:\/\/.*\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i;
    const localhostPattern = /^https?:\/\/localhost:\d+\/uploads\/.*$/i;
    return urlPattern.test(content.trim()) || localhostPattern.test(content.trim());
  };

  // Function to extract URL from content if it contains one
  const extractImageUrl = (content: string) => {
    const urlPattern = /(https?:\/\/[^\s]+)/g;
    const matches = content.match(urlPattern);
    if (matches && matches.length > 0) {
      const url = matches[0];
      // Check if it's an image URL or localhost upload
      if (isImageUrl(url)) {
        return url;
      }
    }
    return null;
  };

  return (
    <PageContainer>
      <ChatLayout>
        <Sidebar>
          <SidebarHeader>
            <Link href="/">
              <BackButton variant="ghost" size="sm" data-testid="button-back-dashboard">
                <ArrowLeft />
                Back to Dashboard
              </BackButton>
            </Link>
            <h2>Customer Chats</h2>
            <p>Active conversations</p>
          </SidebarHeader>
          <StyledScrollArea>
            <CustomerList>
              {customers.map((customer) => (
                <StyledCard
                  key={customer.id}
                  $selected={selectedCustomerId === customer.id}
                  onClick={() => setSelectedCustomerId(customer.id)}
                  data-testid={`card-customer-${customer.id}`}
                >
                  <CardContent style={{ padding: '1rem' }}>
                    <CustomerInfo>
                      <Avatar style={{ height: '2.5rem', width: '2.5rem' }}>
                        <StyledAvatarFallback $primary>
                          {getInitials(customer.name)}
                        </StyledAvatarFallback>
                      </Avatar>
                      <CustomerDetails>
                        <CustomerHeader>
                          <h3>{customer.name}</h3>
                        </CustomerHeader>
                        <CustomerPhone>
                          <Phone />
                          <span>{customer.phone}</span>
                        </CustomerPhone>
                      </CustomerDetails>
                    </CustomerInfo>
                  </CardContent>
                </StyledCard>
              ))}
            </CustomerList>
          </StyledScrollArea>
        </Sidebar>

        <MainArea>
          {selectedCustomer ? (
            <>
              <ChatHeader>
                <Avatar style={{ height: '3rem', width: '3rem' }}>
                  <StyledAvatarFallback $primary style={{ fontSize: '1.125rem' }}>
                    {getInitials(selectedCustomer.name)}
                  </StyledAvatarFallback>
                </Avatar>
                <ChatHeaderInfo>
                  <h2>{selectedCustomer.name}</h2>
                  <div>
                    <Phone />
                    <span>{selectedCustomer.phone}</span>
                  </div>
                </ChatHeaderInfo>
              </ChatHeader>

              <ScrollArea style={{ flex: 1, padding: '1.5rem' }}>
                <MessagesContainer>
                  {messages.map((message: any) => (
                    <MessageWrapper
                      key={message.id}
                      $isCustomer={message.sender === "customer"}
                      data-testid={`message-${message.id}`}
                    >
                      <MessageBubble $isCustomer={message.sender === "customer"}>
                        <div className="sender">
                          {message.sender === "ai" && (
                            <span>
                              <Bot size={14} /> AI Assistant
                            </span>
                          )}
                          {message.sender === "customer" && (
                            <span>
                              <User size={14} /> Customer
                            </span>
                          )}
                        </div>
                        {(() => {
                          // Check if message has fileURL or if content contains an image URL
                          const imageUrl = message.fileURL || extractImageUrl(message.content);
                          
                          if (imageUrl) {
                            return (
                              <MessageImage 
                                src={imageUrl} 
                                alt="Shared image"
                                onClick={() => window.open(imageUrl, '_blank')}
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                  const contentElement = e.currentTarget.parentElement?.querySelector('.content');
                                  if (contentElement) {
                                    contentElement.textContent = message.content;
                                    (contentElement as HTMLElement).style.display = 'block';
                                  }
                                }}
                              />
                            );
                          } else {
                            return <p className="content">{message.content}</p>;
                          }
                        })()}
                        <p className="timestamp">
                          {new Date(message.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </MessageBubble>
                    </MessageWrapper>
                  ))}
                  <div ref={messagesEndRef} />
                </MessagesContainer>
              </ScrollArea>
            </>
          ) : (
            <EmptyState>
              <div>
                <MessageSquare />
                <h3>Select a conversation</h3>
                <p>Choose a customer from the sidebar to view their chat</p>
              </div>
            </EmptyState>
          )}
        </MainArea>
      </ChatLayout>
    </PageContainer>
  );
}

const PageContainer = styled.div`
  min-height: 100vh;
  background-color: ${theme.colors.background};
`;

const ChatLayout = styled.div`
  display: flex;
  height: 100vh;
`;

const Sidebar = styled.div`
  width: 20rem;
  border-right: 1px solid ${theme.colors.border};
  background-color: ${theme.colors.card};
`;

const SidebarHeader = styled.div`
  padding: 1rem;
  border-bottom: 1px solid ${theme.colors.cardBorder};

  h2 {
    font-size: 1.125rem;
    font-weight: 600;
    color: ${theme.colors.foreground};
  }

  p {
    font-size: 0.875rem;
    color: ${theme.colors.mutedForeground};
  }
`;

const CustomerList = styled.div`
  padding: 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const StyledCard = styled(Card)<{ $selected?: boolean }>`
  cursor: pointer;
  border-color: ${theme.colors.cardBorder};
  transition: all 0.2s;
  background-color: ${props => props.$selected ? theme.colors.accent : theme.colors.card};

  &:hover {
    filter: brightness(0.97);
  }

  &:active {
    filter: brightness(0.92);
  }
`;

const CustomerInfo = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
`;

const CustomerDetails = styled.div`
  flex: 1;
  min-width: 0;
`;

const CustomerHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.25rem;

  h3 {
    font-weight: 500;
    font-size: 0.875rem;
    color: ${theme.colors.foreground};
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const CustomerPhone = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  color: ${theme.colors.mutedForeground};
  margin-bottom: 0.5rem;

  svg {
    height: 0.75rem;
    width: 0.75rem;
  }
`;

const MainArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
`;

const ChatHeader = styled.div`
  padding: 1rem;
  border-bottom: 1px solid ${theme.colors.border};
  background-color: ${theme.colors.card};
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const ChatHeaderInfo = styled.div`
  flex: 1;

  h2 {
    font-size: 1.125rem;
    font-weight: 600;
    color: ${theme.colors.foreground};
  }

  div {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
    color: ${theme.colors.mutedForeground};

    svg {
      height: 0.75rem;
      width: 0.75rem;
    }
  }
`;

const MessagesContainer = styled.div`
  max-width: 48rem;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const MessageWrapper = styled.div<{ $isCustomer: boolean }>`
  display: flex;
  justify-content: ${props => props.$isCustomer ? 'flex-end' : 'flex-start'};
`;

const MessageBubble = styled.div<{ $isCustomer: boolean }>`
  max-width: 70%;
  border-radius: ${theme.borderRadius.lg};
  padding: 0.75rem 1rem;
  background-color: ${props => props.$isCustomer ? theme.colors.primary : theme.colors.muted};
  color: ${props => props.$isCustomer ? theme.colors.primaryForeground : theme.colors.foreground};

  .sender {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.25rem;
    font-size: 0.75rem;
    font-weight: 500;
  }

  .content {
    font-size: 0.875rem;
    line-height: 1.6;
  }

  .timestamp {
    font-size: 0.75rem;
    margin-top: 0.5rem;
    opacity: 0.7;
  }
`;

const MessageImage = styled.img`
  max-width: 100%;
  max-height: 300px;
  border-radius: ${theme.borderRadius.md};
  margin-top: 0.5rem;
  cursor: pointer;
  transition: transform 0.2s ease;

  &:hover {
    transform: scale(1.02);
  }
`;

const EmptyState = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;

  svg {
    height: 4rem;
    width: 4rem;
    color: ${theme.colors.mutedForeground};
    margin: 0 auto 1rem;
  }

  h3 {
    font-size: 1.125rem;
    font-weight: 500;
    color: ${theme.colors.foreground};
    margin-bottom: 0.5rem;
  }

  p {
    font-size: 0.875rem;
    color: ${theme.colors.mutedForeground};
  }
`;

const StyledScrollArea = styled(ScrollArea)`
  height: calc(100vh - 140px);
`;

const BackButton = styled(Button)`
  margin-bottom: 0.75rem;

  svg {
    margin-right: 0.5rem;
  }
`;

const StyledAvatarFallback = styled(AvatarFallback)<{ $primary?: boolean }>`
  background-color: ${props => props.$primary ? `${theme.colors.primary}1a` : theme.colors.muted};
  color: ${props => props.$primary ? theme.colors.primary : theme.colors.foreground};
  font-weight: 500;
`;