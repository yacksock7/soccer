import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import styled, { css } from 'styled-components';
import { useThemeContext } from '@/context/ThemeContext';

const NAV_LINKS = [
  { to: '/', label: '홈' },
  { to: '/about', label: '팀 소개' },
  { to: '/squad', label: '선수단' },
  { to: '/schedule', label: '일정/결과' },
  { to: '/gallery', label: '갤러리' },
  { to: '/notices', label: '공지사항' },
  { to: '/join', label: '입부 신청' },
];

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { toggleSettings } = useThemeContext();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  return (
    <Header $scrolled={scrolled}>
      <Nav>
        <Logo to="/">
          <LogoText>APOLLO FC</LogoText>
        </Logo>

        <DesktopLinks>
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} $active={location.pathname === link.to}>
              {link.label}
            </NavLink>
          ))}
        </DesktopLinks>

        <Actions>
          <SettingsButton onClick={toggleSettings} aria-label="테마 설정">
            &#9881;
          </SettingsButton>
          <HamburgerButton
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="메뉴"
            $open={mobileOpen}
          >
            <span />
            <span />
            <span />
          </HamburgerButton>
        </Actions>
      </Nav>

      {mobileOpen && (
        <MobileMenu>
          {NAV_LINKS.map((link) => (
            <MobileLink key={link.to} to={link.to} $active={location.pathname === link.to}>
              {link.label}
            </MobileLink>
          ))}
        </MobileMenu>
      )}
    </Header>
  );
}

const Header = styled.header<{ $scrolled: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  transition: background-color 0.3s ease, box-shadow 0.3s ease;
  background: ${({ $scrolled, theme }) =>
    $scrolled ? theme.colors.headerSolid : 'transparent'};
  box-shadow: ${({ $scrolled }) =>
    $scrolled ? '0 2px 20px rgba(0,0,0,0.15)' : 'none'};
  backdrop-filter: ${({ $scrolled }) => ($scrolled ? 'blur(10px)' : 'none')};
`;

const Nav = styled.nav`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Logo = styled(Link)`
  display: flex;
  align-items: center;
  gap: 8px;
  z-index: 101;
`;

const LogoText = styled.span`
  font-family: ${({ theme }) => theme.fonts.headline};
  font-size: 1.6rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.accent};
  letter-spacing: 2px;
`;

const DesktopLinks = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;

  @media (max-width: 1024px) {
    display: none;
  }
`;

const NavLink = styled(Link)<{ $active: boolean }>`
  padding: 8px 14px;
  font-size: 0.9rem;
  font-weight: 500;
  border-radius: 8px;
  transition: all 0.2s;
  color: ${({ theme }) => theme.colors.text};

  ${({ $active, theme }) =>
    $active &&
    css`
      color: ${theme.colors.accent};
      background: ${theme.colors.accent}15;
    `}

  &:hover {
    color: ${({ theme }) => theme.colors.accent};
    background: ${({ theme }) => theme.colors.accent}10;
  }
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  z-index: 101;
`;

const SettingsButton = styled.button`
  font-size: 1.3rem;
  padding: 8px;
  border-radius: 8px;
  color: ${({ theme }) => theme.colors.textMuted};
  transition: all 0.2s;

  &:hover {
    color: ${({ theme }) => theme.colors.text};
    background: ${({ theme }) => theme.colors.accent}15;
  }
`;

const HamburgerButton = styled.button<{ $open: boolean }>`
  display: none;
  flex-direction: column;
  gap: 5px;
  padding: 8px;
  border-radius: 8px;

  @media (max-width: 1024px) {
    display: flex;
  }

  span {
    display: block;
    width: 22px;
    height: 2px;
    background: ${({ theme }) => theme.colors.text};
    border-radius: 2px;
    transition: all 0.3s ease;
  }

  ${({ $open }) =>
    $open &&
    css`
      span:nth-child(1) {
        transform: rotate(45deg) translate(5px, 5px);
      }
      span:nth-child(2) {
        opacity: 0;
      }
      span:nth-child(3) {
        transform: rotate(-45deg) translate(5px, -5px);
      }
    `}
`;

const MobileMenu = styled.div`
  display: none;
  position: fixed;
  inset: 0;
  top: 72px;
  background: ${({ theme }) => theme.colors.background};
  padding: 24px;
  flex-direction: column;
  gap: 4px;
  animation: slideDown 0.3s ease;

  @keyframes slideDown {
    from { opacity: 0; transform: translateY(-10px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @media (max-width: 1024px) {
    display: flex;
  }
`;

const MobileLink = styled(Link)<{ $active: boolean }>`
  padding: 16px;
  font-size: 1.1rem;
  font-weight: 500;
  border-radius: 12px;
  transition: all 0.2s;
  color: ${({ theme }) => theme.colors.text};

  ${({ $active, theme }) =>
    $active &&
    css`
      color: ${theme.colors.accent};
      background: ${theme.colors.accent}15;
    `}

  &:hover {
    background: ${({ theme }) => theme.colors.accent}10;
  }
`;
