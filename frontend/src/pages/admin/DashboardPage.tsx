import styled from 'styled-components';
import { useAuth } from '@/context/AuthContext';
import { Link } from 'react-router-dom';

const STAT_CARDS = [
  { label: '등록 선수', value: '-', icon: '⚽', color: '#2563EB' },
  { label: '다음 경기', value: '미정', icon: '🏟️', color: '#E63946' },
  { label: '시즌 전적', value: '-', icon: '📊', color: '#16A34A' },
  { label: '신규 지원서', value: '-', icon: '📝', color: '#F59E0B' },
];

const QUICK_ACTIONS = [
  { label: '선수 등록', to: '/admin/players', icon: '⚽' },
  { label: '경기 등록', to: '/admin/matches', icon: '🏟️' },
  { label: '공지 작성', to: '/admin/notices', icon: '📢' },
  { label: '사진 업로드', to: '/admin/gallery', icon: '📸' },
];

export default function DashboardPage() {
  const { admin } = useAuth();

  return (
    <div>
      <Header>
        <Title>대시보드</Title>
        <Welcome>
          {admin?.name || admin?.username}님, 환영합니다
        </Welcome>
      </Header>

      <StatsGrid>
        {STAT_CARDS.map((card) => (
          <StatCard key={card.label}>
            <StatIcon $color={card.color}>{card.icon}</StatIcon>
            <StatInfo>
              <StatLabel>{card.label}</StatLabel>
              <StatValue>{card.value}</StatValue>
            </StatInfo>
          </StatCard>
        ))}
      </StatsGrid>

      <SectionTitle>빠른 작업</SectionTitle>
      <QuickGrid>
        {QUICK_ACTIONS.map((action) => (
          <QuickButton key={action.label} to={action.to}>
            <QuickIcon>{action.icon}</QuickIcon>
            <QuickLabel>{action.label}</QuickLabel>
          </QuickButton>
        ))}
      </QuickGrid>

      <SectionTitle>최근 활동</SectionTitle>
      <ActivityCard>
        <EmptyState>아직 활동 기록이 없습니다.</EmptyState>
      </ActivityCard>
    </div>
  );
}

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28px;
  flex-wrap: wrap;
  gap: 8px;
`;

const Title = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: #1A1A1A;
`;

const Welcome = styled.span`
  font-size: 0.9rem;
  color: #8A8A8A;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  margin-bottom: 36px;
`;

const StatCard = styled.div`
  background: #fff;
  border: 1px solid #E0E0E0;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  transition: box-shadow 0.2s;

  &:hover {
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  }
`;

const StatIcon = styled.div<{ $color: string }>`
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: ${({ $color }) => `${$color}12`};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.3rem;
  flex-shrink: 0;
`;

const StatInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const StatLabel = styled.div`
  font-size: 0.8rem;
  color: #8A8A8A;
`;

const StatValue = styled.div`
  font-size: 1.4rem;
  font-weight: 700;
  color: #1A1A1A;
`;

const SectionTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: 600;
  color: #1A1A1A;
  margin-bottom: 16px;
`;

const QuickGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 12px;
  margin-bottom: 36px;
`;

const QuickButton = styled(Link)`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px 16px;
  background: #fff;
  border: 1px solid #E0E0E0;
  border-radius: 12px;
  transition: all 0.2s;
  text-decoration: none;

  &:hover {
    border-color: #E63946;
    box-shadow: 0 2px 12px rgba(230, 57, 70, 0.1);
    transform: translateY(-2px);
  }
`;

const QuickIcon = styled.span`
  font-size: 1.5rem;
`;

const QuickLabel = styled.span`
  font-size: 0.85rem;
  font-weight: 500;
  color: #333;
`;

const ActivityCard = styled.div`
  background: #fff;
  border: 1px solid #E0E0E0;
  border-radius: 12px;
  padding: 32px;
`;

const EmptyState = styled.p`
  text-align: center;
  color: #B0B0B0;
  font-size: 0.9rem;
`;
