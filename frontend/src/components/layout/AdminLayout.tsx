import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import styled, { css } from 'styled-components';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

const ADMIN_LINKS = [
  { to: '/admin', label: '대시보드', icon: '📊' },
  { to: '/admin/players', label: '선수 관리', icon: '⚽' },
  { to: '/admin/matches', label: '경기 관리', icon: '🏟️' },
  { to: '/admin/gallery', label: '갤러리', icon: '📸' },
  { to: '/admin/staff', label: '스태프', icon: '👥' },
  { to: '/admin/achievements', label: '성과/수상', icon: '🏆' },
  { to: '/admin/standings', label: '순위', icon: '📋' },
  { to: '/admin/notices', label: '공지사항', icon: '📢' },
  { to: '/admin/applications', label: '지원서', icon: '📝' },
  { to: '/admin/settings', label: '설정', icon: '⚙️' },
];

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { admin, logout } = useAuth();

  const isActive = (path: string) => {
    if (path === '/admin') return location.pathname === '/admin';
    return location.pathname.startsWith(path);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <Wrapper>
      <Sidebar $collapsed={collapsed} $mobileOpen={mobileOpen}>
        <SidebarHeader>
          {!collapsed && <SidebarLogo>APOLLO FC</SidebarLogo>}
          <CollapseButton onClick={() => setCollapsed((v) => !v)}>
            {collapsed ? '▶' : '◀'}
          </CollapseButton>
        </SidebarHeader>
        <SidebarNav>
          {ADMIN_LINKS.map((link) => (
            <SidebarLink
              key={link.to}
              to={link.to}
              $active={isActive(link.to)}
              onClick={() => setMobileOpen(false)}
              title={link.label}
            >
              <span>{link.icon}</span>
              {!collapsed && <span>{link.label}</span>}
            </SidebarLink>
          ))}
        </SidebarNav>
        <SidebarFooter>
          <SidebarLink to="/" $active={false}>
            <span>🌐</span>
            {!collapsed && <span>홈페이지 보기</span>}
          </SidebarLink>
        </SidebarFooter>
      </Sidebar>

      {mobileOpen && <MobileOverlay onClick={() => setMobileOpen(false)} />}

      <Content $collapsed={collapsed}>
        <TopBar>
          <MobileMenuButton onClick={() => setMobileOpen((v) => !v)}>☰</MobileMenuButton>
          <TopBarTitle>관리자</TopBarTitle>
          <TopBarSpacer />
          {admin && (
            <TopBarUser>
              <UserName>{admin.name || admin.username}</UserName>
              <RoleBadge>{admin.role === 'SUPER_ADMIN' ? '최고관리자' : admin.role === 'ADMIN' ? '관리자' : '에디터'}</RoleBadge>
              <LogoutButton onClick={handleLogout}>로그아웃</LogoutButton>
            </TopBarUser>
          )}
        </TopBar>
        <ContentArea>
          <Outlet />
        </ContentArea>
      </Content>
    </Wrapper>
  );
}

const Wrapper = styled.div`
  display: flex;
  min-height: 100vh;
  background: #F5F5F5;
`;

const Sidebar = styled.aside<{ $collapsed: boolean; $mobileOpen: boolean }>`
  width: ${({ $collapsed }) => ($collapsed ? '72px' : '240px')};
  background: #1A1A2E;
  color: #F1F1F1;
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 50;
  overflow-x: hidden;

  @media (max-width: 1024px) {
    transform: ${({ $mobileOpen }) => ($mobileOpen ? 'translateX(0)' : 'translateX(-100%)')};
    width: 240px;
    z-index: 200;
  }
`;

const SidebarHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
`;

const SidebarLogo = styled.span`
  font-size: 1.1rem;
  font-weight: 700;
  letter-spacing: 2px;
  color: #E63946;
  white-space: nowrap;
`;

const CollapseButton = styled.button`
  color: #8A8A8A;
  font-size: 0.8rem;
  padding: 4px;
  &:hover { color: #F1F1F1; }

  @media (max-width: 1024px) {
    display: none;
  }
`;

const SidebarNav = styled.nav`
  flex: 1;
  padding: 12px 8px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow-y: auto;
`;

const SidebarLink = styled(Link)<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 0.9rem;
  color: #B0B0B0;
  transition: all 0.2s;
  white-space: nowrap;

  ${({ $active }) =>
    $active &&
    css`
      color: #F1F1F1;
      background: rgba(230, 57, 70, 0.15);
    `}

  &:hover {
    color: #F1F1F1;
    background: rgba(255, 255, 255, 0.08);
  }
`;

const SidebarFooter = styled.div`
  padding: 12px 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
`;

const MobileOverlay = styled.div`
  display: none;
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 199;

  @media (max-width: 1024px) {
    display: block;
  }
`;

const Content = styled.div<{ $collapsed: boolean }>`
  flex: 1;
  margin-left: ${({ $collapsed }) => ($collapsed ? '72px' : '240px')};
  transition: margin-left 0.3s ease;
  display: flex;
  flex-direction: column;
  min-height: 100vh;

  @media (max-width: 1024px) {
    margin-left: 0;
  }
`;

const TopBar = styled.header`
  height: 56px;
  background: #fff;
  border-bottom: 1px solid #E0E0E0;
  display: flex;
  align-items: center;
  padding: 0 24px;
  gap: 16px;
`;

const MobileMenuButton = styled.button`
  display: none;
  font-size: 1.3rem;
  color: #333;

  @media (max-width: 1024px) {
    display: block;
  }
`;

const TopBarTitle = styled.h1`
  font-size: 1rem;
  font-weight: 600;
  color: #333;
`;

const TopBarSpacer = styled.div`
  flex: 1;
`;

const TopBarUser = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const UserName = styled.span`
  font-size: 0.85rem;
  font-weight: 500;
  color: #333;

  @media (max-width: 640px) {
    display: none;
  }
`;

const RoleBadge = styled.span`
  font-size: 0.7rem;
  font-weight: 600;
  background: #F0F0F0;
  color: #666;
  padding: 2px 8px;
  border-radius: 99px;

  @media (max-width: 640px) {
    display: none;
  }
`;

const LogoutButton = styled.button`
  font-size: 0.8rem;
  color: #8A8A8A;
  padding: 6px 12px;
  border-radius: 6px;
  transition: all 0.2s;

  &:hover {
    color: #E63946;
    background: #FFF0F0;
  }
`;

const ContentArea = styled.div`
  flex: 1;
  padding: 24px;
`;
