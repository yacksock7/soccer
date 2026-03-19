import { useEffect, useState, useRef, useCallback } from 'react';
import styled, { css } from 'styled-components';
import { useStaggerChildren } from '@/hooks/useScrollAnimation';
import { getPlayers, Player } from '@/api/public';

const POSITIONS = [
  { key: 'ALL', label: '전체' },
  { key: 'GK', label: 'GK' },
  { key: 'DF', label: 'DF' },
  { key: 'MF', label: 'MF' },
  { key: 'FW', label: 'FW' },
] as const;

const POSITION_COLORS: Record<string, string> = {
  GK: '#F59E0B',
  DF: '#2563EB',
  MF: '#16A34A',
  FW: '#E63946',
};

export default function SquadPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [filter, setFilter] = useState('ALL');
  const [selected, setSelected] = useState<Player | null>(null);

  const gridRef = useStaggerChildren<HTMLDivElement>('[data-animate]');

  useEffect(() => {
    getPlayers().then((res) => setPlayers(res.content)).catch(() => {});
  }, []);

  const filtered = filter === 'ALL' ? players : players.filter((p) => p.position === filter);

  return (
    <PageWrapper>
      <PageHero>
        <PageLabel>SQUAD</PageLabel>
        <PageTitle>선수단</PageTitle>
      </PageHero>

      <Section>
        <SectionInner>
          <FilterBar>
            {POSITIONS.map((p) => (
              <FilterButton
                key={p.key}
                $active={filter === p.key}
                onClick={() => setFilter(p.key)}
              >
                {p.label}
              </FilterButton>
            ))}
          </FilterBar>

          {filtered.length > 0 ? (
            <PlayersGrid ref={gridRef} key={filter}>
              {filtered.map((player) => (
                <TiltCard
                  key={player.id}
                  data-animate
                  onClick={() => setSelected(player)}
                >
                  <CardInner player={player} />
                </TiltCard>
              ))}
            </PlayersGrid>
          ) : (
            <EmptyText>선수 정보가 없습니다</EmptyText>
          )}
        </SectionInner>
      </Section>

      {/* ── Detail Modal ── */}
      {selected && (
        <ModalOverlay onClick={() => setSelected(null)}>
          <ModalCard onClick={(e) => e.stopPropagation()}>
            <ModalClose onClick={() => setSelected(null)}>&times;</ModalClose>
            <ModalTop>
              <ModalImage>
                {selected.profileImage ? (
                  <img src={selected.profileImage} alt={selected.name} />
                ) : (
                  <ModalImgPlaceholder>#{selected.backNumber}</ModalImgPlaceholder>
                )}
              </ModalImage>
              <ModalInfo>
                <ModalPosition $color={POSITION_COLORS[selected.position] || '#888'}>
                  {selected.position}
                </ModalPosition>
                <ModalNumber>#{selected.backNumber}</ModalNumber>
                <ModalName>{selected.name}</ModalName>
              </ModalInfo>
            </ModalTop>
            <ModalStats>
              {selected.birthDate && (
                <ModalStat>
                  <ModalStatLabel>생년월일</ModalStatLabel>
                  <ModalStatValue>
                    {new Date(selected.birthDate).toLocaleDateString('ko-KR')}
                  </ModalStatValue>
                </ModalStat>
              )}
              {selected.height > 0 && (
                <ModalStat>
                  <ModalStatLabel>키</ModalStatLabel>
                  <ModalStatValue>{selected.height}cm</ModalStatValue>
                </ModalStat>
              )}
              {selected.weight > 0 && (
                <ModalStat>
                  <ModalStatLabel>몸무게</ModalStatLabel>
                  <ModalStatValue>{selected.weight}kg</ModalStatValue>
                </ModalStat>
              )}
              {selected.joinedAt && (
                <ModalStat>
                  <ModalStatLabel>입부일</ModalStatLabel>
                  <ModalStatValue>
                    {new Date(selected.joinedAt).toLocaleDateString('ko-KR')}
                  </ModalStatValue>
                </ModalStat>
              )}
            </ModalStats>
            {selected.bio && <ModalBio>{selected.bio}</ModalBio>}
          </ModalCard>
        </ModalOverlay>
      )}
    </PageWrapper>
  );
}

// ── 3D Tilt Card inner ──
function CardInner({ player }: { player: Player }) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(800px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) scale(1.02)`;
  }, []);

  const handleMouseLeave = useCallback(() => {
    const el = cardRef.current;
    if (el) el.style.transform = '';
  }, []);

  return (
    <CardContent
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <CardImageWrap>
        {player.profileImage ? (
          <CardImg src={player.profileImage} alt={player.name} />
        ) : (
          <CardImgPlaceholder>
            <span>{player.backNumber}</span>
          </CardImgPlaceholder>
        )}
        <PositionTag $color={POSITION_COLORS[player.position] || '#888'}>
          {player.position}
        </PositionTag>
      </CardImageWrap>
      <CardNumber>#{player.backNumber}</CardNumber>
      <CardName>{player.name}</CardName>
    </CardContent>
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
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
`;

const EmptyText = styled.p`
  text-align: center;
  color: ${({ theme }) => theme.colors.textMuted};
  padding: 60px 0;
`;

// ── Filter ──

const FilterBar = styled.div`
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-bottom: 40px;
  flex-wrap: wrap;
`;

const FilterButton = styled.button<{ $active: boolean }>`
  padding: 10px 24px;
  border-radius: 99px;
  font-size: 0.9rem;
  font-weight: 600;
  transition: all 0.2s;
  border: 2px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.textMuted};
  background: transparent;

  ${({ $active, theme }) =>
    $active &&
    css`
      border-color: ${theme.colors.accent};
      color: #fff;
      background: ${theme.colors.accent};
    `}

  &:hover:not(:disabled) {
    border-color: ${({ theme }) => theme.colors.accent};
  }
`;

// ── Player Grid / Card ──

const PlayersGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 24px;
`;

const TiltCard = styled.div`
  cursor: pointer;
`;

const CardContent = styled.div`
  text-align: center;
  padding: 24px 16px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 16px;
  transition: transform 0.15s ease, box-shadow 0.2s;
  will-change: transform;

  &:hover {
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
  }
`;

const CardImageWrap = styled.div`
  position: relative;
  width: 140px;
  height: 140px;
  margin: 0 auto 16px;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid ${({ theme }) => theme.colors.border};
`;

const CardImg = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const CardImgPlaceholder = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => theme.colors.background};
  font-family: ${({ theme }) => theme.fonts.numeric};
  font-size: 2.5rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const PositionTag = styled.span<{ $color: string }>`
  position: absolute;
  bottom: 4px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 0.7rem;
  font-weight: 700;
  padding: 2px 10px;
  border-radius: 99px;
  color: #fff;
  background: ${({ $color }) => $color};
`;

const CardNumber = styled.span`
  font-family: ${({ theme }) => theme.fonts.numeric};
  font-size: 0.9rem;
  color: ${({ theme }) => theme.colors.accent};
  font-weight: 600;
`;

const CardName = styled.h3`
  font-size: 1.15rem;
  font-weight: 600;
  margin-top: 4px;
  color: ${({ theme }) => theme.colors.text};
`;

// ── Modal ──

const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  animation: fadeIn 0.2s ease;
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
`;

const ModalCard = styled.div`
  position: relative;
  background: ${({ theme }) => theme.colors.surface};
  border-radius: 20px;
  padding: 40px;
  max-width: 480px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  animation: slideUp 0.3s ease;
  @keyframes slideUp {
    from { transform: translateY(20px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }
`;

const ModalClose = styled.button`
  position: absolute;
  top: 16px;
  right: 20px;
  font-size: 1.8rem;
  color: ${({ theme }) => theme.colors.textMuted};
  &:hover { color: ${({ theme }) => theme.colors.text}; }
`;

const ModalTop = styled.div`
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 24px;

  @media (max-width: 480px) {
    flex-direction: column;
    text-align: center;
  }
`;

const ModalImage = styled.div`
  width: 120px;
  height: 120px;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid ${({ theme }) => theme.colors.border};
  flex-shrink: 0;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const ModalImgPlaceholder = styled.div`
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

const ModalInfo = styled.div``;

const ModalPosition = styled.span<{ $color: string }>`
  font-size: 0.75rem;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 99px;
  color: #fff;
  background: ${({ $color }) => $color};
`;

const ModalNumber = styled.span`
  display: block;
  font-family: ${({ theme }) => theme.fonts.numeric};
  font-size: 2rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.accent};
  margin-top: 8px;
`;

const ModalName = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
`;

const ModalStats = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 20px;
`;

const ModalStat = styled.div`
  padding: 12px;
  background: ${({ theme }) => theme.colors.background};
  border-radius: 8px;
`;

const ModalStatLabel = styled.div`
  font-size: 0.7rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textMuted};
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 2px;
`;

const ModalStatValue = styled.div`
  font-size: 1rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
`;

const ModalBio = styled.p`
  font-size: 0.95rem;
  color: ${({ theme }) => theme.colors.textMuted};
  line-height: 1.6;
  padding-top: 16px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;
