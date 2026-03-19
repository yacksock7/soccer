import styled from 'styled-components';
import { useThemeContext } from '@/context/ThemeContext';
import { themes, ThemeName } from '@/styles/theme';
import { useEffect, useRef } from 'react';

const themeList = Object.values(themes);

export default function ThemeSettings() {
  const { themeName, setTheme, isSettingsOpen, closeSettings } = useThemeContext();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isSettingsOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSettings();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isSettingsOpen, closeSettings]);

  useEffect(() => {
    if (!isSettingsOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        closeSettings();
      }
    };
    const timer = setTimeout(() => document.addEventListener('click', handleClick), 0);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('click', handleClick);
    };
  }, [isSettingsOpen, closeSettings]);

  if (!isSettingsOpen) return null;

  return (
    <Overlay>
      <Panel ref={panelRef}>
        <PanelHeader>
          <PanelTitle>테마 설정</PanelTitle>
          <CloseButton onClick={closeSettings} aria-label="닫기">&times;</CloseButton>
        </PanelHeader>
        <ThemeGrid>
          {themeList.map((t) => (
            <ThemeCard
              key={t.name}
              $active={themeName === t.name}
              onClick={() => setTheme(t.name as ThemeName)}
            >
              <ThemePreview>
                <PreviewBar $bg={t.colors.background} />
                <PreviewAccent $bg={t.colors.accent} />
                <PreviewSurface $bg={t.colors.surface} />
                <PreviewText $color={t.colors.text}>Aa</PreviewText>
              </ThemePreview>
              <ThemeLabel>{t.label}</ThemeLabel>
              <ThemeDesc>{t.description}</ThemeDesc>
              {themeName === t.name && <ActiveBadge>사용 중</ActiveBadge>}
            </ThemeCard>
          ))}
        </ThemeGrid>
      </Panel>
    </Overlay>
  );
}

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(4px);
  animation: fadeIn 0.2s ease;

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
`;

const Panel = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 16px;
  padding: 32px;
  max-width: 520px;
  width: 90%;
  animation: slideUp 0.3s ease;

  @keyframes slideUp {
    from { transform: translateY(20px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }
`;

const PanelHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;

const PanelTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
`;

const CloseButton = styled.button`
  font-size: 1.5rem;
  color: ${({ theme }) => theme.colors.textMuted};
  transition: color 0.2s;
  &:hover { color: ${({ theme }) => theme.colors.text}; }
`;

const ThemeGrid = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const ThemeCard = styled.button<{ $active: boolean }>`
  position: relative;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border-radius: 12px;
  border: 2px solid ${({ $active, theme }) => ($active ? theme.colors.accent : theme.colors.border)};
  background: ${({ theme }) => theme.colors.background};
  cursor: pointer;
  transition: all 0.2s;
  text-align: left;

  &:hover {
    border-color: ${({ theme }) => theme.colors.accent};
    transform: translateY(-1px);
  }
`;

const ThemePreview = styled.div`
  width: 56px;
  height: 56px;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
  flex-shrink: 0;
  border: 1px solid rgba(128, 128, 128, 0.2);
`;

const PreviewBar = styled.div<{ $bg: string }>`
  position: absolute;
  inset: 0;
  background: ${({ $bg }) => $bg};
`;

const PreviewAccent = styled.div<{ $bg: string }>`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 6px;
  background: ${({ $bg }) => $bg};
`;

const PreviewSurface = styled.div<{ $bg: string }>`
  position: absolute;
  top: 8px;
  left: 8px;
  width: 20px;
  height: 14px;
  border-radius: 3px;
  background: ${({ $bg }) => $bg};
`;

const PreviewText = styled.div<{ $color: string }>`
  position: absolute;
  top: 8px;
  right: 8px;
  font-size: 14px;
  font-weight: 700;
  color: ${({ $color }) => $color};
`;

const ThemeLabel = styled.span`
  font-size: 1rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
`;

const ThemeDesc = styled.span`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.textMuted};
  flex: 1;
`;

const ActiveBadge = styled.span`
  font-size: 0.7rem;
  font-weight: 600;
  background: ${({ theme }) => theme.colors.accent};
  color: #fff;
  padding: 2px 8px;
  border-radius: 99px;
  flex-shrink: 0;
`;
