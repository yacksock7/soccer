import { useEffect, useState } from 'react';
import styled, { css } from 'styled-components';
import { useFadeInUp, useStaggerChildren } from '@/hooks/useScrollAnimation';
import { getMatches, getStandings, Match, Standing } from '@/api/public';

type Tab = 'upcoming' | 'past' | 'standings';

function resultColor(result: string | null) {
  if (result === 'WIN') return '#16A34A';
  if (result === 'LOSS') return '#E63946';
  return '#F59E0B';
}

const MATCH_TYPE_LABELS: Record<string, string> = {
  LEAGUE: '리그',
  FRIENDLY: '친선',
  TOURNAMENT: '대회',
};

export default function SchedulePage() {
  const [tab, setTab] = useState<Tab>('upcoming');
  const [upcoming, setUpcoming] = useState<Match[]>([]);
  const [past, setPast] = useState<Match[]>([]);
  const [standings, setStandings] = useState<Standing[]>([]);

  const listRef = useStaggerChildren<HTMLDivElement>('[data-animate]');
  const tableRef = useFadeInUp();

  useEffect(() => {
    getMatches('upcoming').then((r) => setUpcoming(r.content)).catch(() => {});
    getMatches('past').then((r) => setPast(r.content)).catch(() => {});
    getStandings().then(setStandings).catch(() => {});
  }, []);

  const currentList = tab === 'upcoming' ? upcoming : past;

  return (
    <PageWrapper>
      <PageHero>
        <PageLabel>SCHEDULE &amp; RESULTS</PageLabel>
        <PageTitle>일정 &amp; 결과</PageTitle>
      </PageHero>

      <Section>
        <SectionInner>
          <TabBar>
            <TabButton $active={tab === 'upcoming'} onClick={() => setTab('upcoming')}>
              다가오는 경기
            </TabButton>
            <TabButton $active={tab === 'past'} onClick={() => setTab('past')}>
              지난 경기
            </TabButton>
            <TabButton $active={tab === 'standings'} onClick={() => setTab('standings')}>
              리그 순위
            </TabButton>
          </TabBar>

          {tab !== 'standings' ? (
            currentList.length > 0 ? (
              <Timeline ref={listRef} key={tab}>
                {currentList.map((m) => (
                  <TimelineItem key={m.id} data-animate>
                    <TimelineDot $color={tab === 'past' ? resultColor(m.result) : undefined} />
                    <MatchCard>
                      <MatchCardTop>
                        <MatchTypeBadge>
                          {MATCH_TYPE_LABELS[m.matchType] || m.matchType}
                        </MatchTypeBadge>
                        <MatchDate>
                          {new Date(m.matchDate).toLocaleDateString('ko-KR', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            weekday: 'short',
                          })}
                          {' '}
                          {new Date(m.matchDate).toLocaleTimeString('ko-KR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </MatchDate>
                      </MatchCardTop>

                      <MatchScoreRow>
                        <TeamName>APOLLO FC</TeamName>
                        {tab === 'past' ? (
                          <ScoreBox>
                            <Score>{m.homeScore ?? '-'}</Score>
                            <ScoreSep>:</ScoreSep>
                            <Score>{m.awayScore ?? '-'}</Score>
                            {m.result && (
                              <ResultBadge $color={resultColor(m.result)}>
                                {m.result === 'WIN' ? '승' : m.result === 'LOSS' ? '패' : '무'}
                              </ResultBadge>
                            )}
                          </ScoreBox>
                        ) : (
                          <VsBadge>VS</VsBadge>
                        )}
                        <TeamName>{m.opponent}</TeamName>
                      </MatchScoreRow>

                      <MatchMeta>{m.location}</MatchMeta>
                      {m.summary && <MatchSummary>{m.summary}</MatchSummary>}
                    </MatchCard>
                  </TimelineItem>
                ))}
              </Timeline>
            ) : (
              <EmptyText>
                {tab === 'upcoming' ? '예정된 경기가 없습니다' : '지난 경기가 없습니다'}
              </EmptyText>
            )
          ) : (
            /* Standings Table */
            standings.length > 0 ? (
              <TableWrap ref={tableRef}>
                <StandingsTable>
                  <thead>
                    <tr>
                      <Th>순위</Th>
                      <Th $left>팀</Th>
                      <Th>경기</Th>
                      <Th>승</Th>
                      <Th>무</Th>
                      <Th>패</Th>
                      <Th $hide>득점</Th>
                      <Th $hide>실점</Th>
                      <Th>승점</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {standings
                      .sort((a, b) => a.rank - b.rank)
                      .map((s) => (
                        <Tr key={s.id} $highlight={s.isOurTeam}>
                          <Td>{s.rank}</Td>
                          <Td $left $bold={s.isOurTeam}>{s.teamName}</Td>
                          <Td>{s.played}</Td>
                          <Td>{s.won}</Td>
                          <Td>{s.drawn}</Td>
                          <Td>{s.lost}</Td>
                          <Td $hide>{s.goalsFor}</Td>
                          <Td $hide>{s.goalsAgainst}</Td>
                          <Td $bold>{s.points}</Td>
                        </Tr>
                      ))}
                  </tbody>
                </StandingsTable>
              </TableWrap>
            ) : (
              <EmptyText>순위 정보가 없습니다</EmptyText>
            )
          )}
        </SectionInner>
      </Section>
    </PageWrapper>
  );
}

// ── Styles ──

const PageWrapper = styled.div``;

const PageHero = styled.div`
  text-align: center;
  padding: 160px 24px 60px;
  background: ${({ theme }) => theme.colors.background};
`;

const PageLabel = styled.span`
  font-family: ${({ theme }) => theme.fonts.numeric};
  font-size: 0.8rem;
  letter-spacing: 4px;
  color: ${({ theme }) => theme.colors.accent};
`;

const PageTitle = styled.h1`
  font-size: clamp(2.5rem, 8vw, 5rem);
  letter-spacing: 4px;
  margin-top: 8px;
  color: ${({ theme }) => theme.colors.text};
`;

const Section = styled.section`
  padding: 0 0 80px;
  background: ${({ theme }) => theme.colors.background};
`;

const SectionInner = styled.div`
  max-width: 900px;
  margin: 0 auto;
  padding: 0 24px;
`;

const EmptyText = styled.p`
  text-align: center;
  color: ${({ theme }) => theme.colors.textMuted};
  padding: 60px 0;
`;

// ── Tabs ──

const TabBar = styled.div`
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-bottom: 40px;
  flex-wrap: wrap;
`;

const TabButton = styled.button<{ $active: boolean }>`
  padding: 10px 24px;
  border-radius: 99px;
  font-size: 0.9rem;
  font-weight: 600;
  border: 2px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.textMuted};
  background: transparent;
  transition: all 0.2s;

  ${({ $active, theme }) =>
    $active &&
    css`
      border-color: ${theme.colors.accent};
      color: #fff;
      background: ${theme.colors.accent};
    `}
`;

// ── Timeline ──

const Timeline = styled.div`
  position: relative;
  padding-left: 32px;
  &::before {
    content: '';
    position: absolute;
    left: 7px;
    top: 0;
    bottom: 0;
    width: 2px;
    background: ${({ theme }) => theme.colors.border};
  }
`;

const TimelineItem = styled.div`
  position: relative;
  margin-bottom: 24px;
  &:last-child { margin-bottom: 0; }
`;

const TimelineDot = styled.div<{ $color?: string }>`
  position: absolute;
  left: -28px;
  top: 20px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: ${({ $color, theme }) => $color || theme.colors.accent};
  border: 3px solid ${({ theme }) => theme.colors.background};
`;

const MatchCard = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  padding: 24px;
`;

const MatchCardTop = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 8px;
`;

const MatchTypeBadge = styled.span`
  font-size: 0.7rem;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 99px;
  background: ${({ theme }) => theme.colors.accent}18;
  color: ${({ theme }) => theme.colors.accent};
`;

const MatchDate = styled.span`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const MatchScoreRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  margin-bottom: 12px;
  flex-wrap: wrap;
`;

const TeamName = styled.span`
  font-family: ${({ theme }) => theme.fonts.headline};
  font-size: 1.1rem;
  color: ${({ theme }) => theme.colors.text};
  letter-spacing: 1px;
  min-width: 100px;
  text-align: center;
`;

const ScoreBox = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Score = styled.span`
  font-family: ${({ theme }) => theme.fonts.numeric};
  font-size: 2rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
`;

const ScoreSep = styled.span`
  font-size: 1.2rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const ResultBadge = styled.span<{ $color: string }>`
  font-size: 0.7rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 99px;
  color: #fff;
  background: ${({ $color }) => $color};
`;

const VsBadge = styled.span`
  font-family: ${({ theme }) => theme.fonts.headline};
  font-size: 1rem;
  color: ${({ theme }) => theme.colors.accent};
  letter-spacing: 2px;
`;

const MatchMeta = styled.p`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textMuted};
  text-align: center;
`;

const MatchSummary = styled.p`
  font-size: 0.9rem;
  color: ${({ theme }) => theme.colors.textMuted};
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  line-height: 1.6;
`;

// ── Standings ──

const TableWrap = styled.div`
  overflow-x: auto;
`;

const StandingsTable = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const Th = styled.th<{ $left?: boolean; $hide?: boolean }>`
  padding: 12px 8px;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textMuted};
  border-bottom: 2px solid ${({ theme }) => theme.colors.border};
  text-align: ${({ $left }) => ($left ? 'left' : 'center')};

  ${({ $hide }) =>
    $hide &&
    css`
      @media (max-width: 640px) { display: none; }
    `}
`;

const Tr = styled.tr<{ $highlight?: boolean }>`
  ${({ $highlight, theme }) =>
    $highlight &&
    css`
      background: ${theme.colors.accent}0D;
    `}
`;

const Td = styled.td<{ $left?: boolean; $bold?: boolean; $hide?: boolean }>`
  padding: 12px 8px;
  font-size: 0.9rem;
  text-align: ${({ $left }) => ($left ? 'left' : 'center')};
  color: ${({ theme }) => theme.colors.text};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  font-weight: ${({ $bold }) => ($bold ? '700' : '400')};

  ${({ $hide }) =>
    $hide &&
    css`
      @media (max-width: 640px) { display: none; }
    `}
`;
