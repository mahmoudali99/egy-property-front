"use client";

import { useState, useRef, useEffect } from "react";
import styled from "styled-components";
import { theme } from "@/lib/theme";
import { Button } from "@/components/ui/button";
import { Send, Paperclip, X, MessageSquare, Trash2 } from "lucide-react";

const PageContainer = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, ${theme.colors.background} 0%, hsl(220, 15%, 95%) 100%);
  padding: 1rem;
`;

const ChatContainer = styled.div`
  width: 100%;
  max-width: 800px;
  height: 90vh;
  background: ${theme.colors.card};
  border: 1px solid ${theme.colors.cardBorder};
  border-radius: ${theme.borderRadius.xl};
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07), 0 20px 30px -10px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const ChatHeader = styled.div`
  padding: 1.5rem;
  border-bottom: 1px solid ${theme.colors.border};
  background: linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.chart2} 100%);
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;

  h1 {
    font-size: 1.5rem;
    font-weight: 700;
    margin-bottom: 0.25rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  p {
    font-size: 0.875rem;
    opacity: 0.9;
  }
`;

const HeaderContent = styled.div`
  flex: 1;
`;

const DeleteButton = styled(Button)`
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  padding: 0.5rem 1rem;
  font-size: 0.875rem;

  &:hover {
    background: rgba(255, 255, 255, 0.3);
  }

  svg {
    width: 1rem;
    height: 1rem;
    margin-right: 0.5rem;
  }
`;

const WelcomeForm = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  text-align: center;

  h2 {
    font-size: 1.5rem;
    font-weight: 700;
    color: ${theme.colors.foreground};
    margin-bottom: 0.5rem;
  }

  p {
    color: ${theme.colors.mutedForeground};
    margin-bottom: 2rem;
  }
`;

const Form = styled.form`
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  text-align: left;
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

const MessagesContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const Message = styled.div<{ $isBot?: boolean }>`
  display: flex;
  justify-content: ${props => props.$isBot ? 'flex-start' : 'flex-end'};
`;

const MessageBubble = styled.div<{ $isBot?: boolean }>`
  max-width: 70%;
  padding: 0.75rem 1rem;
  border-radius: ${theme.borderRadius.lg};
  background: ${props => props.$isBot ? theme.colors.secondary : theme.colors.primary};
  color: ${props => props.$isBot ? theme.colors.foreground : theme.colors.primaryForeground};
  font-size: 0.875rem;
  line-height: 1.5;
  word-wrap: break-word;

  ${props => props.$isBot && `
    border-bottom-left-radius: 4px;
  `}

  ${props => !props.$isBot && `
    border-bottom-right-radius: 4px;
  `}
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

const FilePreview = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  background: ${theme.colors.background};
  border-radius: ${theme.borderRadius.md};
  margin-top: 0.5rem;
  font-size: 0.75rem;
  color: ${theme.colors.mutedForeground};
`;

const ChatInputContainer = styled.div`
  padding: 1rem 1.5rem;
  border-top: 1px solid ${theme.colors.border};
  background: ${theme.colors.background};
`;

const AttachedFilePreview = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  background: ${theme.colors.card};
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.borderRadius.md};
  margin-bottom: 0.5rem;
  font-size: 0.875rem;

  button {
    margin-left: auto;
    padding: 0.25rem;
    border: none;
    background: transparent;
    cursor: pointer;
    color: ${theme.colors.mutedForeground};
    display: flex;
    align-items: center;

    &:hover {
      color: ${theme.colors.destructive};
    }
  }
`;

const InputWrapper = styled.div`
  display: flex;
  gap: 0.5rem;
  align-items: flex-end;
`;

const TextArea = styled.textarea`
  flex: 1;
  padding: 0.625rem 0.875rem;
  font-size: 0.875rem;
  color: ${theme.colors.foreground};
  background-color: ${theme.colors.card};
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.borderRadius.md};
  outline: none;
  resize: none;
  min-height: 44px;
  max-height: 120px;
  font-family: inherit;
  transition: all 0.2s;

  &:focus {
    border-color: ${theme.colors.primary};
    box-shadow: 0 0 0 3px ${theme.colors.primary}20;
  }

  &::placeholder {
    color: ${theme.colors.mutedForeground};
  }
`;

const FileInput = styled.input`
  display: none;
`;

const IconButton = styled(Button)`
  padding: 0.625rem;
  min-width: 44px;

  svg {
    width: 1.25rem;
    height: 1.25rem;
  }
`;

interface Message {
  id: string;
  content: string;
  isBot: boolean;
  timestamp: Date;
  fileName?: string;
  fileURL?: string;
}

export default function ChatPage() {
  const [userName, setUserName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isStarted, setIsStarted] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const storedName = localStorage.getItem("chatUserName");
    const storedPhone = localStorage.getItem("chatPhoneNumber");
    
    if (storedName && storedPhone) {
      setUserName(storedName);
      setPhoneNumber(storedPhone);
      setIsStarted(true);
      setMessages([
        {
          id: "1",
          content: `Welcome back ${storedName}! How can I assist you today?`,
          isBot: true,
          timestamp: new Date(),
        },
      ]);
    }
  }, []);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (userName.trim() && phoneNumber.trim()) {
      localStorage.setItem("chatUserName", userName.trim());
      localStorage.setItem("chatPhoneNumber", phoneNumber.trim());
      
      setIsStarted(true);
      setMessages([
        {
          id: "1",
          content: `Hello ${userName}! Welcome to Pharmacy Smart. How can I assist you today?`,
          isBot: true,
          timestamp: new Date(),
        },
      ]);
    }
  };

  const handleDeleteData = () => {
    localStorage.removeItem("chatUserName");
    localStorage.removeItem("chatPhoneNumber");
    setUserName("");
    setPhoneNumber("");
    setIsStarted(false);
    setMessages([]);
    setInputMessage("");
    setAttachedFile(null);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachedFile(file);
    }
  };

  const handleRemoveFile = () => {
    setAttachedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inputMessage.trim() && !attachedFile) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputMessage.trim() || "Sent a file",
      isBot: false,
      timestamp: new Date(),
      fileName: attachedFile?.name,
    };

    setMessages(prev => [...prev, userMessage]);

    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: getBotResponse(inputMessage),
        isBot: true,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botResponse]);
    }, 500);

    setInputMessage("");
    setAttachedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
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

  const getBotResponse = (userInput: string): string => {
    const input = userInput.toLowerCase();
    
    if (input.includes("prescription") || input.includes("medicine")) {
      return "I can help you with prescriptions and medicine orders. Please provide your prescription details or the name of the medicine you need.";
    }
    
    if (input.includes("hours") || input.includes("open")) {
      return "Our pharmacy is open Monday to Saturday from 8:00 AM to 8:00 PM, and Sunday from 9:00 AM to 6:00 PM.";
    }
    
    if (input.includes("delivery") || input.includes("shipping")) {
      return "We offer free delivery for orders over EGP 50. Standard delivery takes 1-2 business days.";
    }
    
    if (input.includes("price") || input.includes("cost")) {
      return "I'd be happy to help you check the price. Please provide the name of the medicine you're interested in.";
    }

    if (input.includes("hello") || input.includes("hi")) {
      return `Hello ${userName}! How can I help you today?`;
    }
    
    return "Thank you for your message. Our team will review your request and get back to you shortly. Is there anything else I can help you with?";
  };

  return (
    <PageContainer>
      <ChatContainer>
        <ChatHeader>
          <HeaderContent>
            <h1>
              <MessageSquare />
              Pharmacy Smart Chat
            </h1>
            <p>Get instant help from our AI assistant</p>
          </HeaderContent>
          {isStarted && (
            <DeleteButton 
              variant="outline" 
              onClick={handleDeleteData}
              data-testid="button-delete-data"
            >
              <Trash2 />
              Clear Data
            </DeleteButton>
          )}
        </ChatHeader>

        {!isStarted ? (
          <WelcomeForm>
            <h2>Welcome!</h2>
            <p>Please provide your information to start chatting with our assistant</p>
            <Form onSubmit={handleStart}>
              <FormGroup>
                <Label htmlFor="name">Your Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  data-testid="input-name"
                  required
                  autoFocus
                />
              </FormGroup>
              <FormGroup>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="Enter your phone number"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  data-testid="input-phone"
                  required
                />
              </FormGroup>
              <Button type="submit" data-testid="button-start-chat">
                Start Chat
              </Button>
            </Form>
          </WelcomeForm>
        ) : (
          <>
            <MessagesContainer>
              {messages.map((message) => (
                <Message key={message.id} $isBot={message.isBot}>
                  <MessageBubble $isBot={message.isBot} data-testid={message.isBot ? "message-bot" : "message-user"}>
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
                              // Fallback to showing the message content if image fails to load
                              e.currentTarget.style.display = 'none';
                              e.currentTarget.parentElement!.innerHTML += message.content;
                            }}
                          />
                        );
                      } else {
                        return message.content;
                      }
                    })()}
                    
                    {/* Display file preview if fileName exists but no fileURL */}
                    {message.fileName && !message.fileURL && (
                      <FilePreview>
                        <Paperclip size={16} />
                        <span>{message.fileName}</span>
                      </FilePreview>
                    )}
                  </MessageBubble>
                </Message>
              ))}
              <div ref={messagesEndRef} />
            </MessagesContainer>

            <ChatInputContainer>
              {attachedFile && (
                <AttachedFilePreview data-testid="attached-file-preview">
                  <Paperclip style={{ width: '16px', height: '16px' }} />
                  <span>{attachedFile.name}</span>
                  <button onClick={handleRemoveFile} type="button" data-testid="button-remove-file">
                    <X style={{ width: '16px', height: '16px' }} />
                  </button>
                </AttachedFilePreview>
              )}
              <form onSubmit={handleSendMessage}>
                <InputWrapper>
                  <FileInput
                    ref={fileInputRef}
                    type="file"
                    onChange={handleFileSelect}
                    accept="image/*,.pdf,.doc,.docx"
                    data-testid="input-file"
                  />
                  <IconButton
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    data-testid="button-attach-file"
                  >
                    <Paperclip />
                  </IconButton>
                  <TextArea
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Type your message..."
                    rows={1}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage(e);
                      }
                    }}
                    data-testid="input-message"
                  />
                  <IconButton type="submit" data-testid="button-send">
                    <Send />
                  </IconButton>
                </InputWrapper>
              </form>
            </ChatInputContainer>
          </>
        )}
      </ChatContainer>
    </PageContainer>
  );
}
