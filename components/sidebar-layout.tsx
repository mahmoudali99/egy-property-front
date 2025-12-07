"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styled from "styled-components";
import { theme } from "@/lib/theme";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { 
  Home, 
  MessageSquare, 
  Wifi, 
  Settings, 
  LogOut,
  Building2
} from "lucide-react";

interface SidebarLayoutProps {
  children: React.ReactNode;
}

const navigationItems = [
  {
    title: "Dashboard",
    href: "/",
    icon: Home,
  },
  {
    title: "WhatsApp Channel",
    href: "/whatsapp-channel",
    icon: MessageSquare,
  },
  {
    title: "WhatsApp Connection",
    href: "/qrcode",
    icon: Wifi,
  },
  {
    title: "APIs",
    href: "/apis",
    icon: Settings,
  },
];

export default function SidebarLayout({ children }: SidebarLayoutProps) {
  const pathname = usePathname();
  const { logout } = useAuth();

  return (
    <LayoutContainer>
      <Sidebar>
        <SidebarHeader>
          <Logo>
            <Building2 size={32} />
            <LogoText>
              <h1>EgyProperty</h1>
              <p>Smart Assistant</p>
            </LogoText>
          </Logo>
        </SidebarHeader>

        <Navigation>
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            
            return (
              <NavItem key={item.href}>
                <NavLink 
                  href={item.href} 
                  $active={isActive}
                >
                  <Icon size={20} />
                  <span>{item.title}</span>
                </NavLink>
              </NavItem>
            );
          })}
        </Navigation>

        <SidebarFooter>
          <LogoutButton 
            variant="ghost" 
            size="sm" 
            onClick={logout}
          >
            <LogOut size={16} />
            Logout
          </LogoutButton>
        </SidebarFooter>
      </Sidebar>

      <MainContent>
        {children}
      </MainContent>
    </LayoutContainer>
  );
}

const LayoutContainer = styled.div`
  display: flex;
  min-height: 100vh;
  background-color: ${theme.colors.background};
`;

const Sidebar = styled.aside`
  width: 260px;
  background-color: ${theme.colors.card};
  border-right: 1px solid ${theme.colors.border};
  display: flex;
  flex-direction: column;
  position: fixed;
  height: 100vh;
  left: 0;
  top: 0;
  z-index: 50;
`;

const SidebarHeader = styled.div`
  padding: 1.5rem;
  border-bottom: 1px solid ${theme.colors.border};
`;

const Logo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;

  svg {
    color: ${theme.colors.primary};
    flex-shrink: 0;
  }
`;

const LogoText = styled.div`
  h1 {
    font-size: 1.25rem;
    font-weight: 700;
    color: ${theme.colors.foreground};
    margin: 0;
    line-height: 1.2;
  }

  p {
    font-size: 0.75rem;
    color: ${theme.colors.mutedForeground};
    margin: 0;
    line-height: 1.2;
  }
`;

const Navigation = styled.nav`
  flex: 1;
  padding: 1rem 0;
`;

const NavItem = styled.div`
  margin-bottom: 0.25rem;
`;

const NavLink = styled(Link)<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1.5rem;
  color: ${props => props.$active ? theme.colors.primaryForeground : theme.colors.mutedForeground};
  background-color: ${props => props.$active ? theme.colors.primary : 'transparent'};
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 500;
  transition: all 0.2s ease;
  border-radius: 0;

  &:hover {
    background-color: ${props => props.$active ? theme.colors.primary : `${theme.colors.primary}10`};
    color: ${props => props.$active ? theme.colors.primaryForeground : theme.colors.primary};
  }

  svg {
    flex-shrink: 0;
  }
`;

const SidebarFooter = styled.div`
  padding: 1rem 1.5rem;
  border-top: 1px solid ${theme.colors.border};
`;

const LogoutButton = styled(Button)`
  width: 100%;
  justify-content: flex-start;
  gap: 0.5rem;
  color: ${theme.colors.mutedForeground};

  &:hover {
    color: ${theme.colors.destructive};
    background-color: ${theme.colors.destructive}10;
  }
`;

const MainContent = styled.main`
  flex: 1;
  margin-left: 260px;
  min-height: 100vh;
`;