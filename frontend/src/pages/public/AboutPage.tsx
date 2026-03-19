import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { useFadeInUp, useStaggerChildren } from '@/hooks/useScrollAnimation';
import { getTeamInfo, getStaff, getAchievements, TeamInfo, Staff, Achievement } from '@/api/public';

export default function AboutPage() {
  const [team, setTeam] = useState<TeamInfo | null>(null);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  const heroRef = useFadeInUp();
  const staffRef = useStaggerChildren<HTMLDivElement>('[data-animate]');
  const timelineRef = useStaggerChildren<HTMLDivElement>('[data-animate]');

  useEffect(() => {
    getTeamInfo().then(setTeam).catch(() => {});
    getStaff().then(setStaff).catch(() => {});
    getAchievements()
      .then((data) => {
        const sorted = [...data].sort(
          (a, b) => new Date(b.achievedDate).getTime() - new Date(a.achievedDate).getTime(),
        );
        setAchievements(sorted);
      })
      .catch(() => {});
  }, []);

  return (
    <PageWrapper>
      {/* ── Hero ── */}
      <PageHero ref={heroRef}>
        <PageLabel>ABOUT US</PageLabel>
        <PageTitle>{team?.teamName || 'APOLLO FC'}</PageTitle>
        <PageSlogan>{team?.slogan || 'RISE TOGETHER'}</PageSlogan>
      </PageHero>

      {/* ── History / Vision ── */}
      <Section>
        <SectionInner>
          <SectionLabel>OUR STORY</SectionLabel>
          <SectionTitle>팀 소개</SectionTitle>
          {team ? (
            <StoryGrid>
              <StoryContent>
                <StoryText>{team.description || '팀 소개 내용이 여기에 표시됩니다.'}</StoryText>
              </StoryContent>
              <StoryMeta>
                <MetaItem>
                  <MetaLabel>창단</MetaLabel>
                  <MetaValue>{team.foundedYear}년</MetaValue>
                </MetaItem>
                <MetaItem>
                  <MetaLabel>홈 구장</MetaLabel>
                  <MetaValue>{team.homeGround || '-'}</MetaValue>
                </MetaItem>
                <MetaItem>
                  <MetaLabel>연락처</MetaLabel>
                  <MetaValue>{team.contactEmail || '-'}</MetaValue>
                </MetaItem>
              </StoryMeta>
            </StoryGrid>
          ) : (
            <EmptyText>팀 정보를 불러오는 중입니다...</EmptyText>
          )}
        </SectionInner>
      </Section>

      {/* ── Staff ── */}
      <Section $alt>
        <SectionInner>
          <SectionLabel>COACHING STAFF</SectionLabel>
          <SectionTitle>지도자 &amp; 스태프</SectionTitle>
          {staff.length > 0 ? (
            <StaffGrid ref={staffRef}>
              {staff.map((s) => (
                <StaffCard key={s.id} data-animate>
                  <StaffImageWrap>
                    {s.profileImage ? (
                      <StaffImg src={s.profileImage} alt={s.name} />
                    ) : (
                      <StaffImgPlaceholder>{s.name[0]}</StaffImgPlaceholder>
                    )}
                  </StaffImageWrap>
                  <StaffRole>{s.role}</StaffRole>
                  <StaffName>{s.name}</StaffName>
                  {s.bio && <StaffBio>{s.bio}</StaffBio>}
                </StaffCard>
              ))}
            </StaffGrid>
          ) : (
            <EmptyText>스태프 정보가 없습니다</EmptyText>
          )}
        </SectionInner>
      </Section>

      {/* ── Achievements Timeline ── */}
      <Section>
        <SectionInner>
          <SectionLabel>ACHIEVEMENTS</SectionLabel>
          <SectionTitle>수상 &amp; 성과</SectionTitle>
          {achievements.length > 0 ? (
            <Timeline ref={timelineRef}>
              {achievements.map((a, i) => (
                <TimelineItem key={a.id} data-animate $even={i % 2 === 1}>
                  <TimelineDot />
                  <TimelineCard>
                    <TimelineDate>
                      {new Date(a.achievedDate).toLocaleDateString('ko-KR', {
                        year: 'numeric',
                        month: 'long',
                      })}
                    </TimelineDate>
                    <TimelineTitle>{a.title}</TimelineTitle>
                    {a.description && <TimelineDesc>{a.description}</TimelineDesc>}
                  </TimelineCard>
                </TimelineItem>
              ))}
            </Timeline>
          ) : (
            <EmptyText>수상/성과 기록이 없습니다</EmptyText>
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
  padding: 160px 24px 80px;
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
  margin: 8px 0;
  color: ${({ theme }) => theme.colors.text};
`;

const PageSlogan = styled.p`
  font-family: ${({ theme }) => theme.fonts.headline};
  font-size: 1.2rem;
  letter-spacing: 6px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const Section = styled.section<{ $alt?: boolean }>`
  padding: 80px 0;
  background: ${({ $alt, theme }) => ($alt ? theme.colors.surface : theme.colors.background)};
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

// ── Story ──

const StoryGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 40px;
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const StoryContent = styled.div``;

const StoryText = styled.p`
  font-size: 1.05rem;
  line-height: 1.8;
  color: ${({ theme }) => theme.colors.text};
  white-space: pre-line;
`;

const StoryMeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 24px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  height: fit-content;
`;

const MetaItem = styled.div``;

const MetaLabel = styled.div`
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 1px;
  color: ${({ theme }) => theme.colors.textMuted};
  margin-bottom: 4px;
  text-transform: uppercase;
`;

const MetaValue = styled.div`
  font-size: 1rem;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
`;

// ── Staff ──

const StaffGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 24px;
`;

const StaffCard = styled.div`
  text-align: center;
  padding: 32px 20px;
  background: ${({ theme }) => theme.colors.background};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
`;

const StaffImageWrap = styled.div`
  width: 96px;
  height: 96px;
  margin: 0 auto 16px;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid ${({ theme }) => theme.colors.border};
`;

const StaffImg = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const StaffImgPlaceholder = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => theme.colors.surface};
  font-size: 2rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const StaffRole = styled.span`
  font-size: 0.75rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.accent};
  letter-spacing: 1px;
  text-transform: uppercase;
`;

const StaffName = styled.h3`
  font-size: 1.1rem;
  font-weight: 600;
  margin: 6px 0;
  color: ${({ theme }) => theme.colors.text};
`;

const StaffBio = styled.p`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textMuted};
  line-height: 1.5;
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

const TimelineItem = styled.div<{ $even: boolean }>`
  position: relative;
  margin-bottom: 32px;
  &:last-child { margin-bottom: 0; }
`;

const TimelineDot = styled.div`
  position: absolute;
  left: -28px;
  top: 6px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.accent};
  border: 3px solid ${({ theme }) => theme.colors.background};
`;

const TimelineCard = styled.div`
  padding: 20px 24px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
`;

const TimelineDate = styled.span`
  font-family: ${({ theme }) => theme.fonts.numeric};
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.accent};
  font-weight: 600;
`;

const TimelineTitle = styled.h4`
  font-size: 1.1rem;
  font-weight: 600;
  margin: 4px 0;
  color: ${({ theme }) => theme.colors.text};
`;

const TimelineDesc = styled.p`
  font-size: 0.9rem;
  color: ${({ theme }) => theme.colors.textMuted};
  line-height: 1.5;
  margin-top: 4px;
`;
