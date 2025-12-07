"use client";
import React, { useState, useEffect, useRef } from "react";
import styled from "styled-components";
import { theme } from "@/lib/theme";
import { Send, User, MessageCircle, Search, Phone, Clock, Image as ImageIcon } from "lucide-react";
import { ChatSummary, ChatMessageEntry } from "@/shared/types";
import { getChatSummaries, getMessagesByPhone, sendMessageToPhone } from "@/services/API";

// Use shared types aligned with backend API

export default function WhatsAppChannel() {
  const [customers, setCustomers] = useState<ChatSummary[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<ChatSummary | null>(null);
  const [messages, setMessages] = useState<ChatMessageEntry[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [sendingMessage, setSendingMessage] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch customers and chats
  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setLoading(true);
        const chatsData = await getChatSummaries();
        
        // Use the actual API response structure
        setCustomers(chatsData);
        
        // Auto-select first customer if available
        if (chatsData.length > 0) {
          setSelectedCustomer(chatsData[0]);
        }
      } catch (error) {
        console.error('Error fetching customers:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  // Fetch messages for selected customer
  useEffect(() => {
    const fetchMessages = async () => {
      if (!selectedCustomer) return;
      try {
        const { messages: messagesData } = await getMessagesByPhone(selectedCustomer.phone, 1, 50);
        const sortedMessages = messagesData.sort(
          (a: ChatMessageEntry, b: ChatMessageEntry) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
        setMessages(sortedMessages);
      } catch (error) {
        console.error('Error fetching messages:', error);
        setMessages([]);
      }
    };

    fetchMessages();
  }, [selectedCustomer]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Filter customers based on search
  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone.includes(searchTerm)
  );

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatMessage = (message: string) => {
    // Split message into lines and process each line
    const lines = message.split('\n');
    const formattedLines: JSX.Element[] = [];
    
    lines.forEach((line, index) => {
      const trimmedLine = line.trim();
      
      if (trimmedLine === '') {
        // Empty line - add spacing
        formattedLines.push(<br key={`br-${index}`} />);
      } else if (trimmedLine.match(/^\d+\.\s/)) {
        // Numbered list item (e.g., "1. ")
        formattedLines.push(
          <div key={`numbered-${index}`} style={{ marginBottom: '8px', fontWeight: '600' }}>
            {trimmedLine}
          </div>
        );
      } else if (trimmedLine.startsWith('*') || trimmedLine.startsWith('•')) {
        // Bullet point
        const bulletContent = trimmedLine.substring(1).trim();
        formattedLines.push(
          <div key={`bullet-${index}`} style={{ 
            marginLeft: '16px', 
            marginBottom: '4px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px'
          }}>
            <span style={{ color: '#666', fontSize: '14px', marginTop: '2px' }}>•</span>
            <span>{bulletContent}</span>
          </div>
        );
      } else if (trimmedLine.includes('**') && trimmedLine.split('**').length > 2) {
        // Bold text formatting
        const parts = trimmedLine.split('**');
        const formattedParts: (string | JSX.Element)[] = [];
        
        parts.forEach((part, partIndex) => {
          if (partIndex % 2 === 1) {
            // Odd indices are bold text
            formattedParts.push(<strong key={`bold-${index}-${partIndex}`}>{part}</strong>);
          } else {
            formattedParts.push(part);
          }
        });
        
        formattedLines.push(
          <div key={`formatted-${index}`} style={{ marginBottom: '4px' }}>
            {formattedParts}
          </div>
        );
      } else {
        // Regular line
        formattedLines.push(
          <div key={`line-${index}`} style={{ marginBottom: '4px' }}>
            {trimmedLine}
          </div>
        );
      }
    });
    
    return <div style={{ lineHeight: '1.5' }}>{formattedLines}</div>;
  };

  // Send message
  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedCustomer || sendingMessage) return;

    setSendingMessage(true);
    try {
      // Send to API
      await sendMessageToPhone(selectedCustomer.phone, newMessage);

      // Refresh messages after sending
      const { messages: messagesData } = await getMessagesByPhone(selectedCustomer.phone, 1, 50);
      const sortedMessages = messagesData.sort(
        (a: ChatMessageEntry, b: ChatMessageEntry) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      setMessages(sortedMessages);
      setNewMessage("");

    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSendingMessage(false);
    }
  };

  if (loading) {
    return (
      <Container>
        <LoadingContainer>
          <MessageCircle size={48} />
          <p>Loading WhatsApp conversations...</p>
        </LoadingContainer>
      </Container>
    );
  }

  return (
    <Container>
      <Sidebar $hasSelectedCustomer={!!selectedCustomer}>
        <SidebarHeader>
          <h2>WhatsApp Channel</h2>
          <SearchContainer>
            <Search size={20} />
            <SearchInput
              type="text"
              placeholder="Search customers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchContainer>
        </SidebarHeader>
        
        <CustomersList>
          {filteredCustomers.length === 0 ? (
            <EmptyState>
              <MessageCircle size={32} />
              <p>No conversations found</p>
            </EmptyState>
          ) : (
            filteredCustomers.map((customer) => (
              <CustomerItem
                key={customer.phone}
                $isSelected={selectedCustomer?.phone === customer.phone}
                onClick={() => setSelectedCustomer(customer)}
              >
                <CustomerAvatar>
                  <User size={20} />
                </CustomerAvatar>
                <CustomerInfo>
                  <CustomerName>{customer.name}</CustomerName>
                  <CustomerPhone>
                    <Phone size={12} />
                    {customer.phone}
                  </CustomerPhone>
                  <BadgesContainer>
                    {customer.interestType && (
                      <InterestBadge $type={customer.interestType}>
                        {customer.interestType}
                      </InterestBadge>
                    )}
                    {customer.salesCategory && (
                      <SalesBadge $category={customer.salesCategory}>
                        {customer.salesCategory}
                      </SalesBadge>
                    )}
                  </BadgesContainer>
                  <LastMessage>{customer.lastMessage}</LastMessage>
                </CustomerInfo>
                <CustomerMeta>
                  <Timestamp>{formatDate(customer.lastAt)}</Timestamp>
                </CustomerMeta>
              </CustomerItem>
            ))
          )}
        </CustomersList>
      </Sidebar>

      <ChatArea>
        {selectedCustomer ? (
          <>
            <ChatHeader>
              <CustomerAvatar>
                <User size={24} />
              </CustomerAvatar>
              <div>
                <CustomerName>{selectedCustomer.name}</CustomerName>
                <CustomerPhone>
                  <Phone size={14} />
                  {selectedCustomer.phone}
                </CustomerPhone>
              </div>
            </ChatHeader>

            <MessagesContainer>
              {messages.length === 0 ? (
                <EmptyChat>
                  <MessageCircle size={48} />
                  <p>No messages yet</p>
                  <span>Start a conversation with {selectedCustomer.name}</span>
                </EmptyChat>
              ) : (
                messages.map((message, idx) => (
                  <MessageBubble key={`${message.createdAt}-${idx}`} $isFromCustomer={!message.isAgent}>
                    <MessageContent $isFromCustomer={!message.isAgent}>
                      {formatMessage(message.body)}
                    </MessageContent>
                    <MessageTime>
                      <Clock size={12} />
                      {formatTime(message.createdAt)}
                    </MessageTime>
                  </MessageBubble>
                ))
              )}
              <div ref={messagesEndRef} />
            </MessagesContainer>

            <MessageInput>
              <InputContainer>
                <MessageTextArea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                />
                <SendButton 
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || sendingMessage}
                >
                  <Send size={20} />
                </SendButton>
              </InputContainer>
            </MessageInput>
          </>
        ) : (
          <EmptyChat>
            <MessageCircle size={64} />
            <p>Select a conversation</p>
            <span>Choose a customer from the list to start messaging</span>
          </EmptyChat>
        )}
      </ChatArea>
    </Container>
  );
}

// Styled Components
const Container = styled.div`
  display: flex;
  height: 100vh;
  background: ${theme.colors.background};
`;

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 1rem;
  color: ${theme.colors.mutedForeground};

  svg {
    color: ${theme.colors.primary};
  }
`;

const Sidebar = styled.div<{ $hasSelectedCustomer?: boolean }>`
  width: 350px;
  background: ${theme.colors.card};
  border-right: 1px solid ${theme.colors.cardBorder};
  display: flex;
  flex-direction: column;

  @media (max-width: 768px) {
    width: 100%;
    ${props => props.$hasSelectedCustomer && 'display: none;'}
  }
`;

const SidebarHeader = styled.div`
  padding: 1.5rem;
  border-bottom: 1px solid ${theme.colors.cardBorder};

  h2 {
    font-size: 1.5rem;
    font-weight: 700;
    color: ${theme.colors.foreground};
    margin-bottom: 1rem;
  }
`;

const SearchContainer = styled.div`
  position: relative;
  display: flex;
  align-items: center;

  svg {
    position: absolute;
    left: 0.75rem;
    color: ${theme.colors.mutedForeground};
  }
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 0.75rem 0.75rem 0.75rem 2.5rem;
  border: 1px solid ${theme.colors.cardBorder};
  border-radius: ${theme.borderRadius.md};
  background: ${theme.colors.background};
  color: ${theme.colors.foreground};
  font-size: 0.875rem;

  &:focus {
    outline: none;
    border-color: ${theme.colors.primary};
  }

  &::placeholder {
    color: ${theme.colors.mutedForeground};
  }
`;

const CustomersList = styled.div`
  flex: 1;
  overflow-y: auto;
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  gap: 1rem;
  color: ${theme.colors.mutedForeground};

  svg {
    color: ${theme.colors.primary};
  }
`;

const CustomerItem = styled.div<{ $isSelected: boolean }>`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.5rem;
  cursor: pointer;
  border-bottom: 1px solid ${theme.colors.cardBorder};
  background: ${props => props.$isSelected ? theme.colors.primary + '10' : 'transparent'};
  border-left: ${props => props.$isSelected ? `3px solid ${theme.colors.primary}` : '3px solid transparent'};
  transition: all 0.2s;

  &:hover {
    background: ${theme.colors.primary}08;
  }
`;

const CustomerAvatar = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: ${theme.colors.primary}20;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${theme.colors.primary};
  flex-shrink: 0;
`;

const CustomerInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

const CustomerName = styled.div`
  font-weight: 600;
  color: ${theme.colors.foreground};
  margin-bottom: 0.25rem;
`;

const CustomerPhone = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  color: ${theme.colors.mutedForeground};
  margin-bottom: 0.25rem;
`;

const LastMessage = styled.div`
  font-size: 0.875rem;
  color: ${theme.colors.mutedForeground};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const BadgesContainer = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.25rem;
  flex-wrap: wrap;
`;

const InterestBadge = styled.div<{ $type: string }>`
  padding: 0.125rem 0.5rem;
  border-radius: ${theme.borderRadius.sm};
  font-size: 0.625rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.025em;
  white-space: nowrap;
  
  ${props => {
    switch (props.$type) {
      case 'Residential':
        return `
          background: #e3f2fd;
          color: #1565c0;
          border: 1px solid #bbdefb;
        `;
      case 'Commercial':
        return `
          background: #f3e5f5;
          color: #7b1fa2;
          border: 1px solid #e1bee7;
        `;
      case 'Industrial':
        return `
          background: #fff3e0;
          color: #ef6c00;
          border: 1px solid #ffcc02;
        `;
      case 'Land':
        return `
          background: #e8f5e8;
          color: #2e7d32;
          border: 1px solid #c8e6c9;
        `;
      case 'Vacation / Secondary Homes':
        return `
          background: #fce4ec;
          color: #c2185b;
          border: 1px solid #f8bbd9;
        `;
      default: // Unknown
        return `
          background: #f5f5f5;
          color: #757575;
          border: 1px solid #e0e0e0;
        `;
    }
  }}
`;

const SalesBadge = styled.div<{ $category: string }>`
  padding: 0.125rem 0.5rem;
  border-radius: ${theme.borderRadius.sm};
  font-size: 0.625rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.025em;
  white-space: nowrap;
  
  ${props => {
    switch (props.$category) {
      case 'New Leads':
        return `
          background: #e8f5e8;
          color: #2e7d32;
          border: 1px solid #c8e6c9;
        `;
      case 'Hot Leads':
        return `
          background: #ffebee;
          color: #d32f2f;
          border: 1px solid #ffcdd2;
        `;
      case 'Qualified Buyers':
        return `
          background: #e3f2fd;
          color: #1565c0;
          border: 1px solid #bbdefb;
        `;
      case 'Repeat Clients':
        return `
          background: #f3e5f5;
          color: #7b1fa2;
          border: 1px solid #e1bee7;
        `;
      case 'Referrals':
        return `
          background: #fff8e1;
          color: #f57f17;
          border: 1px solid #fff176;
        `;
      default: // Unknown
        return `
          background: #f5f5f5;
          color: #757575;
          border: 1px solid #e0e0e0;
        `;
    }
  }}
`;

const CustomerMeta = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.5rem;
`;

const Timestamp = styled.div`
  font-size: 0.75rem;
  color: ${theme.colors.mutedForeground};
`;

const UnreadBadge = styled.div`
  background: ${theme.colors.primary};
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 600;
`;

const ChatArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  background: ${theme.colors.background};
`;

const ChatHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  background: ${theme.colors.card};
  border-bottom: 1px solid ${theme.colors.cardBorder};
`;

const MessagesContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const EmptyChat = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 1rem;
  color: ${theme.colors.mutedForeground};

  svg {
    color: ${theme.colors.primary};
  }

  p {
    font-size: 1.25rem;
    font-weight: 600;
  }

  span {
    font-size: 0.875rem;
  }
`;

const MessageBubble = styled.div<{ $isFromCustomer: boolean }>`
  display: flex;
  flex-direction: column;
  align-self: ${props => props.$isFromCustomer ? 'flex-start' : 'flex-end'};
  max-width: 70%;
  gap: 0.25rem;
`;

const MessageContent = styled.div<{ $isFromCustomer?: boolean }>`
  padding: 0.75rem 1rem;
  border-radius: ${theme.borderRadius.lg};
  background: ${props => props.$isFromCustomer ? theme.colors.card : theme.colors.primary};
  color: ${props => props.$isFromCustomer ? theme.colors.foreground : 'white'};
  border: ${props => props.$isFromCustomer ? `1px solid ${theme.colors.cardBorder}` : 'none'};
  word-wrap: break-word;
  white-space: pre-wrap;
  line-height: 1.5;
  
  /* RTL support for Arabic text */
  direction: rtl;
  text-align: right;
  
  /* Enhanced formatting for structured content */
  .formatted-line {
    margin: 0.25rem 0;
  }
  
  .bullet-point {
    margin: 0.125rem 0;
    padding-right: 1rem;
    position: relative;
    
    &::before {
      content: "•";
      position: absolute;
      right: 0;
      color: ${props => props.$isFromCustomer ? theme.colors.primary : 'rgba(255,255,255,0.8)'};
      font-weight: bold;
    }
  }
  
  .bold-text {
    font-weight: 600;
    color: ${props => props.$isFromCustomer ? theme.colors.foreground : 'white'};
  }
  
  .property-header {
    font-size: 1.1rem;
    font-weight: 700;
    margin: 0.5rem 0 0.25rem 0;
    color: ${props => props.$isFromCustomer ? theme.colors.primary : 'white'};
  }
  
  .property-details {
    margin: 0.25rem 0;
    font-size: 0.95rem;
  }
  
  /* Emoji spacing */
  .emoji {
    margin-left: 0.25rem;
  }
`;

const MessageImage = styled.div`
  img {
    max-width: 200px;
    max-height: 200px;
    border-radius: ${theme.borderRadius.md};
    object-fit: cover;
  }
`;

const MessageTime = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  color: ${theme.colors.mutedForeground};
  align-self: flex-end;
`;

const MessageInput = styled.div`
  padding: 1rem;
  background: ${theme.colors.card};
  border-top: 1px solid ${theme.colors.cardBorder};
`;

const InputContainer = styled.div`
  display: flex;
  gap: 0.75rem;
  align-items: flex-end;
`;

const MessageTextArea = styled.textarea`
  flex: 1;
  padding: 0.75rem;
  border: 1px solid ${theme.colors.cardBorder};
  border-radius: ${theme.borderRadius.md};
  background: ${theme.colors.background};
  color: ${theme.colors.foreground};
  resize: none;
  min-height: 44px;
  max-height: 120px;
  font-family: inherit;

  &:focus {
    outline: none;
    border-color: ${theme.colors.primary};
  }

  &::placeholder {
    color: ${theme.colors.mutedForeground};
  }
`;

const SendButton = styled.button`
  padding: 0.75rem;
  background: ${theme.colors.primary};
  color: white;
  border: none;
  border-radius: ${theme.borderRadius.md};
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    background: ${theme.colors.primary}dd;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
