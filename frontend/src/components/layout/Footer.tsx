import styled from 'styled-components';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <FooterWrapper>
      <FooterInner>
        <FooterBrand>
          <BrandName>APOLLO FC</BrandName>
          <BrandSlogan>RISE TOGETHER</BrandSlogan>
        </FooterBrand>

        <FooterLinks>
          <FooterSection>
            <SectionTitle>사이트맵</SectionTitle>
            <FooterLink to="/about">팀 소개</FooterLink>
            <FooterLink to="/squad">선수단</FooterLink>
            <FooterLink to="/schedule">일정/결과</FooterLink>
            <FooterLink to="/gallery">갤러리</FooterLink>
            <FooterLink to="/notices">공지사항</FooterLink>
            <FooterLink to="/join">입부 신청</FooterLink>
          </FooterSection>

          <FooterSection>
            <SectionTitle>SNS</SectionTitle>
            <ExternalLink href="https://instagram.com" target="_blank" rel="noopener noreferrer">
              Instagram
            </ExternalLink>
            <ExternalLink href="https://youtube.com" target="_blank" rel="noopener noreferrer">
              YouTube
            </ExternalLink>
          </FooterSection>
        </FooterLinks>
      </FooterInner>

      <FooterBottom>
        <Copyright>&copy; {new Date().getFullYear()} APOLLO FC. All rights reserved.</Copyright>
      </FooterBottom>
    </FooterWrapper>
  );
}

const FooterWrapper = styled.footer`
  background: ${({ theme }) => theme.colors.surface};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  margin-top: auto;
`;

const FooterInner = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 48px 24px 32px;
  display: flex;
  justify-content: space-between;
  gap: 48px;

  @media (max-width: 640px) {
    flex-direction: column;
    gap: 32px;
  }
`;

const FooterBrand = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const BrandName = styled.span`
  font-family: ${({ theme }) => theme.fonts.headline};
  font-size: 1.5rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.accent};
  letter-spacing: 2px;
`;

const BrandSlogan = styled.span`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textMuted};
  letter-spacing: 3px;
  text-transform: uppercase;
`;

const FooterLinks = styled.div`
  display: flex;
  gap: 64px;

  @media (max-width: 640px) {
    gap: 32px;
  }
`;

const FooterSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const SectionTitle = styled.h4`
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: ${({ theme }) => theme.colors.textMuted};
  margin-bottom: 4px;
`;

const footerLinkStyle = `
  font-size: 0.9rem;
  transition: color 0.2s;
`;

const FooterLink = styled(Link)`
  ${footerLinkStyle}
  color: ${({ theme }) => theme.colors.text};
  &:hover { color: ${({ theme }) => theme.colors.accent}; }
`;

const ExternalLink = styled.a`
  ${footerLinkStyle}
  color: ${({ theme }) => theme.colors.text};
  &:hover { color: ${({ theme }) => theme.colors.accent}; }
`;

const FooterBottom = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px 24px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

const Copyright = styled.p`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;
