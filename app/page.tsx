"use client";
import Link from "next/link";
import { MessageSquare, Building2, Users, TrendingUp, MessageCircle, Settings, Wifi } from "lucide-react";
import styled, { keyframes, css } from "styled-components";
import { theme } from "@/lib/theme";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import React from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { getWhatsAppQR } from "@/services/API";

export default function Dashboard() {
  const { logout } = useAuth();
  const router = useRouter();
  const [summaryStats, setSummaryStats] = React.useState<{ id: string, title: string; value: number | string; icon: any; color: string; bgColor: string; clickable?: boolean; }[]>([
    { id: 'properties', title: "Active Properties", value: 0, icon: Building2, color: theme.colors.chart3, bgColor: `${theme.colors.chart3}1a` },
    { id: 'clients', title: "Active Clients", value: 0, icon: Users, color: theme.colors.primary, bgColor: `${theme.colors.primary}1a` },
    { id: 'whatsapp', title: "WhatsApp Status", value: "Checking...", icon: MessageCircle, color: "#6B7280", bgColor: "#6B72801a", clickable: true },
  ]);

  // ---
  React.useEffect(() => {
    (async function() {
      try {
        // Fetch WhatsApp status
        const whatsappStatus = await getWhatsAppQR();
        
        setSummaryStats(items => items.map(item => ({ 
          ...item, 
          value: item.id === 'properties' ? 125 : // Mock data for properties
                 item.id === 'clients' ? 48 : // Mock data for clients
                 item.id === 'whatsapp' ? (whatsappStatus.status === 'authenticated' ? "Connected" : "Not Connected") : item.value,
          color: item.id === 'whatsapp' ? (whatsappStatus.status === 'authenticated' ? "#25D366" : "#EF4444") : item.color,
          bgColor: item.id === 'whatsapp' ? (whatsappStatus.status === 'authenticated' ? "#25D3661a" : "#EF44441a") : item.bgColor
        })));
      } catch (error) {
        console.error('Error fetching data:', error);
        // Set WhatsApp status to "Not Connected" on error
        setSummaryStats(items => items.map(item => ({ 
          ...item, 
          value: item.id === 'properties' ? 125 : 
                 item.id === 'clients' ? 48 : 
                 item.id === 'whatsapp' ? "Not Connected" : item.value,
          color: item.id === 'whatsapp' ? "#EF4444" : item.color,
          bgColor: item.id === 'whatsapp' ? "#EF44441a" : item.bgColor
        })));
      }
    })();
  }, []);

  const handleCardClick = (stat: any) => {
    if (stat.clickable && stat.id === 'whatsapp') {
      router.push('/qrcode');
    }
  };

  return (
    <PageContainer>
      <Content>
        <Header>
          <h1>EgyProperty Smart Assistant</h1>
          <p>AI-powered real estate management dashboard</p>
        </Header>

        <Section>
          <h2>Overview</h2>
          <Grid>
            {summaryStats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Card 
                  key={stat.title} 
                  $delay={index}
                  $clickable={stat.clickable}
                  onClick={() => handleCardClick(stat)}
                  data-testid={`card-stat-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <StatsCardHeader>
                    <h3>{stat.title}</h3>
                    <IconWrapper $bgColor={stat.bgColor} $color={stat.color}>
                      <Icon />
                    </IconWrapper>
                  </StatsCardHeader>
                  <StatsCardContent>
                    <div className="value" data-testid={`text-${stat.title.toLowerCase().replace(/\s+/g, '-')}-value`}>
                      {stat.value}
                    </div>
                  </StatsCardContent>
                </Card>
              );
            })}
          </Grid>
        </Section>

        <Section>
          <h2>Quick Actions</h2>
          <QuickActionsGrid>
            <QuickActionCard href="/whatsapp-channel">
              <QuickActionIcon $bgColor={`${theme.colors.primary}1a`} $color={theme.colors.primary}>
                <MessageSquare />
              </QuickActionIcon>
              <QuickActionContent>
                <h3>WhatsApp Channel</h3>
                <p>Manage customer conversations and property inquiries</p>
              </QuickActionContent>
            </QuickActionCard>

            <QuickActionCard href="/qrcode">
              <QuickActionIcon $bgColor={`${theme.colors.chart2}1a`} $color={theme.colors.chart2}>
                <Wifi />
              </QuickActionIcon>
              <QuickActionContent>
                <h3>WhatsApp Connection</h3>
                <p>Connect your WhatsApp account for messaging</p>
              </QuickActionContent>
            </QuickActionCard>

            <QuickActionCard href="/apis">
              <QuickActionIcon $bgColor={`${theme.colors.chart3}1a`} $color={theme.colors.chart3}>
                <Settings />
              </QuickActionIcon>
              <QuickActionContent>
                <h3>API Management</h3>
                <p>Configure and manage property search APIs</p>
              </QuickActionContent>
            </QuickActionCard>
          </QuickActionsGrid>
        </Section>
      </Content>
    </PageContainer>
  );
}

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const animationStyles = css<{ $delay?: number }>`
  animation: ${fadeIn} 0.6s ease-out;
  animation-delay: ${props => props.$delay ? `${props.$delay * 0.1}s` : '0s'};
  animation-fill-mode: both;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    opacity: 1;
    transform: none;
  }
`;

const PageContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, ${theme.colors.background} 0%, hsl(220, 15%, 95%) 100%);
  padding: 2rem 1.5rem;
  position: relative;
`;

const LogoutButton = styled(Button)`
  position: absolute;
  top: 1.5rem;
  right: 1.5rem;
  z-index: 100;

  svg {
    margin-left: 0.5rem;
  }
`;

const Content = styled.div`
  max-width: 80rem;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 3rem;
  animation: ${fadeIn} 0.6s ease-out;
  animation-fill-mode: both;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    opacity: 1;
    transform: none;
  }
`;

const Header = styled.div`
  text-align: center;
  padding: 2rem 0;

  h1 {
    font-size: 3rem;
    font-weight: 800;
    background: linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.chart2} 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin-bottom: 0.75rem;
    letter-spacing: -0.02em;

    @media (max-width: 768px) {
      font-size: 2rem;
    }
  }

  p {
    color: ${theme.colors.mutedForeground};
    font-size: 1.25rem;
    font-weight: 500;
  }
`;

const Section = styled.section`
  h2 {
    font-size: 1.5rem;
    font-weight: 700;
    color: ${theme.colors.foreground};
    margin-bottom: 1.5rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;

    &::before {
      content: '';
      width: 4px;
      height: 1.5rem;
      background: linear-gradient(180deg, ${theme.colors.primary} 0%, ${theme.colors.chart2} 100%);
      border-radius: 2px;
    }
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
`;

const Card = styled.div<{ $delay?: number; $clickable?: boolean }>`
  background: ${theme.colors.card};
  border: 1px solid ${theme.colors.cardBorder};
  border-radius: ${theme.borderRadius.xl};
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05), 0 8px 16px -4px rgba(0, 0, 0, 0.04);
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: ${props => props.$clickable ? 'pointer' : 'default'};
  ${animationStyles}

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07), 0 12px 24px -8px rgba(0, 0, 0, 0.12);
    ${props => props.$clickable && `border-color: ${theme.colors.primary}40;`}

    @media (prefers-reduced-motion: reduce) {
      transform: none;
    }
  }
`;

const StatsCardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem 1.5rem 0.75rem;

  h3 {
    font-size: 0.875rem;
    font-weight: 600;
    color: ${theme.colors.mutedForeground};
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
`;

const IconWrapper = styled.div<{ $bgColor: string; $color: string }>`
  padding: 0.75rem;
  border-radius: ${theme.borderRadius.lg};
  background: ${props => props.$bgColor};
  transition: transform 0.3s;
  
  svg {
    height: 1.5rem;
    width: 1.5rem;
    color: ${props => props.$color};
    display: block;
  }

  ${Card}:hover & {
    transform: scale(1.08);

    @media (prefers-reduced-motion: reduce) {
      transform: none;
    }
  }
`;

const StatsCardContent = styled.div`
  padding: 0 1.5rem 1.5rem;

  .value {
    font-size: 2.5rem;
    font-weight: 800;
    color: ${theme.colors.foreground};
    line-height: 1;
    letter-spacing: -0.02em;
  }
`;

const NavCard = styled(Link)<{ $delay?: number }>`
  display: block;
  background: ${theme.colors.card};
  border: 1px solid ${theme.colors.cardBorder};
  border-radius: ${theme.borderRadius.xl};
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05), 0 8px 16px -4px rgba(0, 0, 0, 0.04);
  cursor: pointer;
  text-decoration: none;
  height: 100%;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  ${animationStyles}

  &:hover {
    transform: translateY(-6px);
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.08), 0 20px 32px -12px rgba(0, 0, 0, 0.15);
    border-color: ${theme.colors.primary}40;

    @media (prefers-reduced-motion: reduce) {
      transform: none;
    }
  }
`;

const NavCardHeader = styled.div`
  padding: 2rem 2rem 1rem;
`;

const NavCardIconWrapper = styled.div<{ $bgColor: string; $color: string }>`
  width: fit-content;
  padding: 1rem;
  border-radius: ${theme.borderRadius.lg};
  background: ${props => props.$bgColor};
  margin-bottom: 1rem;
  transition: transform 0.3s;

  svg {
    height: 2.5rem;
    width: 2.5rem;
    color: ${props => props.$color};
    display: block;
  }

  ${NavCard}:hover & {
    transform: scale(1.05);

    @media (prefers-reduced-motion: reduce) {
      transform: none;
    }
  }
`;

const NavCardContent = styled.div`
  padding: 0 2rem 2rem;

  h2 {
    font-size: 1.5rem;
    font-weight: 700;
    color: ${theme.colors.foreground};
    margin-bottom: 0.75rem;
    letter-spacing: -0.01em;
  }

  p {
    font-size: 0.95rem;
    color: ${theme.colors.mutedForeground};
    line-height: 1.6;
    margin-bottom: 1.5rem;
  }
`;

const ActionButton = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: ${theme.colors.primary};
  font-size: 0.95rem;
  font-weight: 600;
  transition: gap 0.3s;

  svg {
    height: 1rem;
    width: 1rem;
    transition: transform 0.3s;
  }

  ${NavCard}:hover & {
    gap: 0.75rem;

    svg {
      transform: translateX(4px);
    }

    @media (prefers-reduced-motion: reduce) {
      gap: 0.5rem;
      
      svg {
        transform: none;
      }
    }
  }
`;

const QuickActionsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
`;

const QuickActionCard = styled(Link)`
  display: flex;
  align-items: center;
  gap: 1.5rem;
  background: ${theme.colors.card};
  border: 1px solid ${theme.colors.cardBorder};
  border-radius: ${theme.borderRadius.xl};
  padding: 2rem;
  text-decoration: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05), 0 8px 16px -4px rgba(0, 0, 0, 0.04);

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07), 0 12px 24px -8px rgba(0, 0, 0, 0.12);
    border-color: ${theme.colors.primary}40;

    @media (prefers-reduced-motion: reduce) {
      transform: none;
    }
  }
`;

const QuickActionIcon = styled.div<{ $bgColor: string; $color: string }>`
  padding: 1rem;
  border-radius: ${theme.borderRadius.lg};
  background: ${props => props.$bgColor};
  flex-shrink: 0;
  transition: transform 0.3s;
  
  svg {
    height: 2rem;
    width: 2rem;
    color: ${props => props.$color};
    display: block;
  }

  ${QuickActionCard}:hover & {
    transform: scale(1.05);

    @media (prefers-reduced-motion: reduce) {
      transform: none;
    }
  }
`;

const QuickActionContent = styled.div`
  flex: 1;

  h3 {
    font-size: 1.25rem;
    font-weight: 700;
    color: ${theme.colors.foreground};
    margin-bottom: 0.5rem;
    letter-spacing: -0.01em;
  }

  p {
    font-size: 0.95rem;
    color: ${theme.colors.mutedForeground};
    line-height: 1.5;
  }
`;
