import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { useTypingAnimation } from '@/hooks/useTypingAnimation';
import { useFadeInUp, useStaggerChildren } from '@/hooks/useScrollAnimation';
import { getMatches, getPlayers, getNotices, Match, Player, Notice } from '@/api/public';

// ── Helper ──
function getTimeLeft(date: string) {
  const diff = new Date(date).getTime() - Date.now();
  if (diff <= 0) return null;
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return { days: d, hours: h, minutes: m };
}

function resultColor(result: string | null) {
  if (result === 'WIN') return '#16A34A';
  if (result === 'LOSS') return '#E63946';
  return '#F59E0B';
}

const CATEGORY_LABELS: Record<string, string> = {
  GENERAL: '공지',
  RECRUIT: '모집',
  EVENT: '이벤트',
  SCHEDULE: '일정',
};

export default function HomePage() {
  const { displayed, done } = useTypingAnimation('RISE TOGETHER', 120, 600);
  const [nextMatch, setNextMatch] = useState<Match | null>(null);
  const [recentMatches, setRecentMatches] = useState<Match[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [timeLeft, setTimeLeft] = useState<ReturnType<typeof getTimeLeft>>(null);

  const countdownRef = useFadeInUp();
  const resultsRef = useStaggerChildren<HTMLDivElement>('[data-animate]');
  const playersRef = useStaggerChildren<HTMLDivElement>('[data-animate]');
  const noticesRef = useFadeInUp();

  useEffect(() => {
    getMatches('upcoming').then((res) => {
      if (res.content.length > 0) setNextMatch(res.content[0]);
    }).catch(() => {});
    getMatches('past').then((res) => setRecentMatches(res.content.slice(0, 3))).catch(() => {});
    getPlayers().then((res) => {
      const positions: Player['position'][] = ['GK', 'DF', 'MF', 'FW'];
      const picked: Player[] = [];
      for (const pos of positions) {
        const p = res.content.find((pl) => pl.position === pos && !picked.includes(pl));
        if (p) picked.push(p);
      }
      setPlayers(picked.length > 0 ? picked : res.content.slice(0, 4));
    }).catch(() => {});
    getNotices().then((res) => setNotices(res.content.slice(0, 3))).catch(() => {});
  }, []);

  useEffect(() => {
    if (!nextMatch) return;
    const update = () => setTimeLeft(getTimeLeft(nextMatch.matchDate));
    update();
    const id = setInterval(update, 60000);
    return () => clearInterval(id);
  }, [nextMatch]);

  return (
    <>
      {/* ── Hero ── */}
      <Hero>
        <HeroOverlay />
        <HeroContent>
          <HeroSubtitle>APOLLO FC</HeroSubtitle>
          <HeroTitle>
            {displayed}
            {!done && <Cursor>|</Cursor>}
          </HeroTitle>
          <HeroCTA>
            <PrimaryButton as={Link} to="/join">입부 신청</PrimaryButton>
            <SecondaryButton as={Link} to="/schedule">경기 일정</SecondaryButton>
          </HeroCTA>
          <ScrollIndicator>
            <span>SCROLL</span>
            <Arrow />
          </ScrollIndicator>
        </HeroContent>
      </Hero>

      {/* ── Next Match Countdown ── */}
      <Section ref={countdownRef}>
        <SectionInner>
          <SectionLabel>NEXT MATCH</SectionLabel>
          {nextMatch && timeLeft ? (
            <CountdownCard>
              <MatchInfo>
                <VsText>APOLLO FC</VsText>
                <VsDivider>VS</VsDivider>
                <VsText>{nextMatch.opponent}</VsText>
              </MatchInfo>
              <CountdownRow>
                <CountdownUnit>
                  <CountdownNumber>{timeLeft.days}</CountdownNumber>
                  <CountdownLabel>DAYS</CountdownLabel>
                </CountdownUnit>
                <CountdownSep>:</CountdownSep>
                <CountdownUnit>
                  <CountdownNumber>{timeLeft.hours}</CountdownNumber>
                  <CountdownLabel>HOURS</CountdownLabel>
                </CountdownUnit>
                <CountdownSep>:</CountdownSep>
                <CountdownUnit>
                  <CountdownNumber>{timeLeft.minutes}</CountdownNumber>
                  <CountdownLabel>MINS</CountdownLabel>
                </CountdownUnit>
              </CountdownRow>
              <MatchMeta>
                {nextMatch.location} &middot;{' '}
                {new Date(nextMatch.matchDate).toLocaleDateString('ko-KR', {
                  month: 'long',
                  day: 'numeric',
                  weekday: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </MatchMeta>
            </CountdownCard>
          ) : (
            <EmptyText>예정된 경기가 없습니다</EmptyText>
          )}
        </SectionInner>
      </Section>

      {/* ── Recent Results ── */}
      <Section $alt>
        <SectionInner>
          <SectionLabel>RECENT RESULTS</SectionLabel>
          <SectionTitle>최근 경기 결과</SectionTitle>
          {recentMatches.length > 0 ? (
            <ResultsGrid ref={resultsRef}>
              {recentMatches.map((m) => (
                <ResultCard key={m.id} data-animate>
                  <ResultBadge $color={resultColor(m.result)}>
                    {m.result === 'WIN' ? '승' : m.result === 'LOSS' ? '패' : '무'}
                  </ResultBadge>
                  <ResultScore>
                    <span>{m.homeScore ?? '-'}</span>
                    <ScoreDivider>:</ScoreDivider>
                    <span>{m.awayScore ?? '-'}</span>
                  </ResultScore>
                  <ResultOpponent>vs {m.opponent}</ResultOpponent>
                  <ResultDate>
                    {new Date(m.matchDate).toLocaleDateString('ko-KR', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </ResultDate>
                </ResultCard>
              ))}
            </ResultsGrid>
          ) : (
            <EmptyText>경기 결과가 없습니다</EmptyText>
          )}
          <CenterLink to="/schedule">전체 일정 보기 &rarr;</CenterLink>
        </SectionInner>
      </Section>

      {/* ── Squad Preview ── */}
      <Section>
        <SectionInner>
          <SectionLabel>SQUAD</SectionLabel>
          <SectionTitle>선수단</SectionTitle>
          {players.length > 0 ? (
            <PlayersGrid ref={playersRef}>
              {players.map((p) => (
                <PlayerPreviewCard key={p.id} data-animate>
                  <PlayerImageWrap>
                    {p.profileImage ? (
                      <PlayerImg src={p.profileImage} alt={p.name} />
                    ) : (
                      <PlayerImgPlaceholder>
                        <span>{p.backNumber}</span>
                      </PlayerImgPlaceholder>
                    )}
                  </PlayerImageWrap>
                  <PlayerNumber>#{p.backNumber}</PlayerNumber>
                  <PlayerName>{p.name}</PlayerName>
                  <PlayerPosition>{p.position}</PlayerPosition>
                </PlayerPreviewCard>
              ))}
            </PlayersGrid>
          ) : (
            <EmptyText>선수 정보가 없습니다</EmptyText>
          )}
          <CenterLink to="/squad">전체 선수단 보기 &rarr;</CenterLink>
        </SectionInner>
      </Section>

      {/* ── Notices Preview ── */}
      <Section $alt ref={noticesRef}>
        <SectionInner>
          <SectionLabel>NOTICE</SectionLabel>
          <SectionTitle>공지사항</SectionTitle>
          {notices.length > 0 ? (
            <NoticeList>
              {notices.map((n) => (
                <NoticeItem key={n.id} to={`/notices`}>
                  <NoticeCategory>{CATEGORY_LABELS[n.category] || n.category}</NoticeCategory>
                  <NoticeTitle>{n.title}</NoticeTitle>
                  <NoticeDate>
                    {new Date(n.createdAt).toLocaleDateString('ko-KR', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </NoticeDate>
                </NoticeItem>
              ))}
            </NoticeList>
          ) : (
            <EmptyText>공지사항이 없습니다</EmptyText>
          )}
          <CenterLink to="/notices">전체 공지 보기 &rarr;</CenterLink>
        </SectionInner>
      </Section>
    </>
  );
}

// ── Styles ──

const Hero = styled.section`
  position: relative;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => theme.colors.background};
  overflow: hidden;
`;

const HeroOverlay = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(
    135deg,
    ${({ theme }) => theme.colors.secondary}CC 0%,
    ${({ theme }) => theme.colors.background}EE 100%
  );
`;

const HeroContent = styled.div`
  position: relative;
  z-index: 1;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
`;

const HeroSubtitle = styled.span`
  font-family: ${({ theme }) => theme.fonts.headline};
  font-size: clamp(1rem, 3vw, 1.5rem);
  letter-spacing: 8px;
  color: ${({ theme }) => theme.colors.accent};
`;

const HeroTitle = styled.h1`
  font-family: ${({ theme }) => theme.fonts.headline};
  font-size: clamp(3rem, 10vw, 7rem);
  letter-spacing: 4px;
  line-height: 1;
  color: ${({ theme }) => theme.colors.text};
  min-height: 1.2em;
`;

const Cursor = styled.span`
  animation: blink 0.8s step-end infinite;
  @keyframes blink {
    50% { opacity: 0; }
  }
`;

const HeroCTA = styled.div`
  display: flex;
  gap: 16px;
  margin-top: 16px;
  @media (max-width: 640px) {
    flex-direction: column;
    width: 100%;
    padding: 0 24px;
  }
`;

const PrimaryButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 14px 36px;
  background: ${({ theme }) => theme.colors.accent};
  color: #fff;
  font-weight: 600;
  font-size: 1rem;
  border-radius: 8px;
  transition: all 0.2s;
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 20px ${({ theme }) => theme.colors.accent}66;
  }
`;

const SecondaryButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 14px 36px;
  border: 2px solid ${({ theme }) => theme.colors.text}33;
  color: ${({ theme }) => theme.colors.text};
  font-weight: 600;
  font-size: 1rem;
  border-radius: 8px;
  transition: all 0.2s;
  &:hover {
    border-color: ${({ theme }) => theme.colors.accent};
    color: ${({ theme }) => theme.colors.accent};
  }
`;

const ScrollIndicator = styled.div`
  position: absolute;
  bottom: -120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.7rem;
  letter-spacing: 3px;
  animation: bounce 2s infinite;
  @keyframes bounce {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(8px); }
  }
`;

const Arrow = styled.div`
  width: 1px;
  height: 30px;
  background: ${({ theme }) => theme.colors.textMuted};
`;

const Section = styled.section<{ $alt?: boolean }>`
  padding: 80px 0;
  background: ${({ $alt, theme }) => ($alt ? theme.colors.surface : theme.colors.background)};
  transition: background-color 0.3s;
`;

const SectionInner = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
`;

const SectionLabel = styled.span`
  display: block;
  font-family: ${({ theme }) => theme.fonts.numeric};
  font-size: 0.8rem;
  letter-spacing: 4px;
  color: ${({ theme }) => theme.colors.accent};
  margin-bottom: 8px;
  text-transform: uppercase;
`;

const SectionTitle = styled.h2`
  font-size: clamp(1.5rem, 4vw, 2.5rem);
  margin-bottom: 40px;
  color: ${({ theme }) => theme.colors.text};
`;

const EmptyText = styled.p`
  text-align: center;
  color: ${({ theme }) => theme.colors.textMuted};
  padding: 40px 0;
`;

const CenterLink = styled(Link)`
  display: block;
  text-align: center;
  margin-top: 32px;
  font-size: 0.9rem;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.accent};
  transition: opacity 0.2s;
  &:hover { opacity: 0.8; }
`;

// ── Countdown ──

const CountdownCard = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 16px;
  padding: 40px;
  text-align: center;
`;

const MatchInfo = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-bottom: 32px;
  flex-wrap: wrap;
`;

const VsText = styled.span`
  font-family: ${({ theme }) => theme.fonts.headline};
  font-size: clamp(1.2rem, 3vw, 1.8rem);
  color: ${({ theme }) => theme.colors.text};
  letter-spacing: 2px;
`;

const VsDivider = styled.span`
  font-family: ${({ theme }) => theme.fonts.headline};
  font-size: 1rem;
  color: ${({ theme }) => theme.colors.accent};
  letter-spacing: 2px;
`;

const CountdownRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 24px;
`;

const CountdownUnit = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const CountdownNumber = styled.span`
  font-family: ${({ theme }) => theme.fonts.numeric};
  font-size: clamp(2.5rem, 6vw, 4rem);
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  line-height: 1;
`;

const CountdownLabel = styled.span`
  font-size: 0.7rem;
  letter-spacing: 2px;
  color: ${({ theme }) => theme.colors.textMuted};
  margin-top: 4px;
`;

const CountdownSep = styled.span`
  font-family: ${({ theme }) => theme.fonts.numeric};
  font-size: 2rem;
  color: ${({ theme }) => theme.colors.textMuted};
  margin-bottom: 16px;
`;

const MatchMeta = styled.p`
  font-size: 0.9rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

// ── Results ──

const ResultsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
`;

const ResultCard = styled.div`
  background: ${({ theme }) => theme.colors.background};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  padding: 24px;
  text-align: center;
  transition: transform 0.2s;
  &:hover { transform: translateY(-4px); }
`;

const ResultBadge = styled.span<{ $color: string }>`
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 3px 12px;
  border-radius: 99px;
  color: #fff;
  background: ${({ $color }) => $color};
  margin-bottom: 12px;
`;

const ResultScore = styled.div`
  font-family: ${({ theme }) => theme.fonts.numeric};
  font-size: 2.5rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
`;

const ScoreDivider = styled.span`
  font-size: 1.5rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const ResultOpponent = styled.p`
  font-size: 0.9rem;
  color: ${({ theme }) => theme.colors.textMuted};
  margin-top: 8px;
`;

const ResultDate = styled.p`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.textMuted};
  margin-top: 4px;
`;

// ── Players ──

const PlayersGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 20px;
`;

const PlayerPreviewCard = styled.div`
  text-align: center;
  padding: 24px 16px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  transition: transform 0.2s;
  &:hover { transform: translateY(-4px); }
`;

const PlayerImageWrap = styled.div`
  width: 100px;
  height: 100px;
  margin: 0 auto 16px;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid ${({ theme }) => theme.colors.border};
`;

const PlayerImg = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const PlayerImgPlaceholder = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => theme.colors.background};
  font-family: ${({ theme }) => theme.fonts.numeric};
  font-size: 2rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const PlayerNumber = styled.span`
  font-family: ${({ theme }) => theme.fonts.numeric};
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.accent};
  font-weight: 600;
`;

const PlayerName = styled.h3`
  font-size: 1.1rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin: 4px 0;
`;

const PlayerPosition = styled.span`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

// ── Notices ──

const NoticeList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1px;
  background: ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  overflow: hidden;
`;

const NoticeItem = styled(Link)`
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px 20px;
  background: ${({ theme }) => theme.colors.background};
  transition: background 0.2s;
  &:hover { background: ${({ theme }) => theme.colors.surface}; }

  @media (max-width: 640px) {
    flex-wrap: wrap;
    gap: 8px;
  }
`;

const NoticeCategory = styled.span`
  font-size: 0.75rem;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 99px;
  background: ${({ theme }) => theme.colors.accent}18;
  color: ${({ theme }) => theme.colors.accent};
  flex-shrink: 0;
`;

const NoticeTitle = styled.span`
  flex: 1;
  font-size: 0.95rem;
  color: ${({ theme }) => theme.colors.text};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const NoticeDate = styled.span`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.textMuted};
  flex-shrink: 0;
`;
