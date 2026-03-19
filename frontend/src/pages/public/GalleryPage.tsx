import { useEffect, useState, useCallback } from 'react';
import styled, { css } from 'styled-components';
import { useStaggerChildren } from '@/hooks/useScrollAnimation';
import { getGalleries, getGalleryDetail, Gallery, GalleryImage } from '@/api/public';

const CATEGORIES = [
  { key: 'ALL', label: '전체' },
  { key: 'MATCH', label: '경기' },
  { key: 'TRAINING', label: '훈련' },
  { key: 'EVENT', label: '이벤트' },
] as const;

export default function GalleryPage() {
  const [galleries, setGalleries] = useState<Gallery[]>([]);
  const [filter, setFilter] = useState('ALL');
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  // Lightbox
  const [lightboxImages, setLightboxImages] = useState<GalleryImage[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const gridRef = useStaggerChildren<HTMLDivElement>('[data-animate]');

  const fetchGalleries = useCallback(async (cat: string, pg: number, append: boolean) => {
    setLoading(true);
    try {
      const res = await getGalleries(cat, pg);
      setGalleries((prev) => (append ? [...prev, ...res.content] : res.content));
      setHasMore(pg + 1 < res.totalPages);
    } catch {
      if (!append) setGalleries([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setPage(0);
    fetchGalleries(filter, 0, false);
  }, [filter, fetchGalleries]);

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchGalleries(filter, next, true);
  };

  const openLightbox = async (gallery: Gallery) => {
    try {
      const detail = await getGalleryDetail(gallery.id);
      if (detail.images && detail.images.length > 0) {
        setLightboxImages(detail.images.sort((a, b) => a.sortOrder - b.sortOrder));
        setLightboxIndex(0);
        setLightboxOpen(true);
      }
    } catch {}
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
    setLightboxImages([]);
  };

  const prevImage = () => setLightboxIndex((i) => (i > 0 ? i - 1 : lightboxImages.length - 1));
  const nextImage = () => setLightboxIndex((i) => (i < lightboxImages.length - 1 ? i + 1 : 0));

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') prevImage();
      if (e.key === 'ArrowRight') nextImage();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  });

  return (
    <PageWrapper>
      <PageHero>
        <PageLabel>GALLERY</PageLabel>
        <PageTitle>갤러리</PageTitle>
      </PageHero>

      <Section>
        <SectionInner>
          <FilterBar>
            {CATEGORIES.map((c) => (
              <FilterButton key={c.key} $active={filter === c.key} onClick={() => setFilter(c.key)}>
                {c.label}
              </FilterButton>
            ))}
          </FilterBar>

          {galleries.length > 0 ? (
            <>
              <MasonryGrid ref={gridRef} key={filter}>
                {galleries.map((g) => (
                  <GalleryCard key={g.id} data-animate onClick={() => openLightbox(g)}>
                    <GalleryThumb>
                      {g.images && g.images.length > 0 ? (
                        <GalleryImg src={g.images[0].imageUrl} alt={g.title} />
                      ) : (
                        <GalleryPlaceholder>No Image</GalleryPlaceholder>
                      )}
                      <GalleryOverlay>
                        <GalleryOverlayText>보기</GalleryOverlayText>
                      </GalleryOverlay>
                    </GalleryThumb>
                    <GalleryInfo>
                      <GalleryTitle>{g.title}</GalleryTitle>
                      <GalleryMeta>
                        <CategoryTag>{CATEGORIES.find((c) => c.key === g.category)?.label || g.category}</CategoryTag>
                        <GalleryDate>
                          {new Date(g.createdAt).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                        </GalleryDate>
                      </GalleryMeta>
                    </GalleryInfo>
                  </GalleryCard>
                ))}
              </MasonryGrid>
              {hasMore && (
                <LoadMoreWrap>
                  <LoadMoreButton onClick={loadMore} disabled={loading}>
                    {loading ? '불러오는 중...' : '더 보기'}
                  </LoadMoreButton>
                </LoadMoreWrap>
              )}
            </>
          ) : (
            <EmptyText>{loading ? '불러오는 중...' : '갤러리가 없습니다'}</EmptyText>
          )}
        </SectionInner>
      </Section>

      {/* ── Lightbox ── */}
      {lightboxOpen && lightboxImages.length > 0 && (
        <LightboxOverlay onClick={closeLightbox}>
          <LightboxContent onClick={(e) => e.stopPropagation()}>
            <LightboxClose onClick={closeLightbox}>&times;</LightboxClose>
            <LightboxNav $left onClick={prevImage}>&#8249;</LightboxNav>
            <LightboxImg src={lightboxImages[lightboxIndex].imageUrl} alt="" />
            <LightboxNav onClick={nextImage}>&#8250;</LightboxNav>
            <LightboxCounter>
              {lightboxIndex + 1} / {lightboxImages.length}
            </LightboxCounter>
          </LightboxContent>
        </LightboxOverlay>
      )}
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
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
`;

const EmptyText = styled.p`
  text-align: center;
  color: ${({ theme }) => theme.colors.textMuted};
  padding: 60px 0;
`;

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

// ── Masonry Grid ──

const MasonryGrid = styled.div`
  columns: 3;
  column-gap: 16px;

  @media (max-width: 1024px) { columns: 2; }
  @media (max-width: 640px) { columns: 1; }
`;

const GalleryCard = styled.div`
  break-inside: avoid;
  margin-bottom: 16px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s;
  &:hover { transform: translateY(-4px); }
`;

const GalleryThumb = styled.div`
  position: relative;
  overflow: hidden;
  aspect-ratio: 4/3;
`;

const GalleryImg = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
  ${GalleryCard}:hover & { transform: scale(1.05); }
`;

const GalleryPlaceholder = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.9rem;
`;

const GalleryOverlay = styled.div`
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
  ${GalleryCard}:hover & { opacity: 1; }
`;

const GalleryOverlayText = styled.span`
  color: #fff;
  font-weight: 600;
  font-size: 1rem;
  letter-spacing: 2px;
`;

const GalleryInfo = styled.div`
  padding: 14px 16px;
`;

const GalleryTitle = styled.h3`
  font-size: 0.95rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 6px;
`;

const GalleryMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const CategoryTag = styled.span`
  font-size: 0.7rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 99px;
  background: ${({ theme }) => theme.colors.accent}18;
  color: ${({ theme }) => theme.colors.accent};
`;

const GalleryDate = styled.span`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const LoadMoreWrap = styled.div`
  text-align: center;
  margin-top: 32px;
`;

const LoadMoreButton = styled.button`
  padding: 12px 36px;
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: 99px;
  font-size: 0.9rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textMuted};
  transition: all 0.2s;
  &:hover:not(:disabled) {
    border-color: ${({ theme }) => theme.colors.accent};
    color: ${({ theme }) => theme.colors.accent};
  }
  &:disabled { opacity: 0.6; cursor: not-allowed; }
`;

// ── Lightbox ──

const LightboxOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 300;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: fadeIn 0.2s ease;
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
`;

const LightboxContent = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: 16px;
  max-width: 90vw;
  max-height: 90vh;
`;

const LightboxImg = styled.img`
  max-width: 80vw;
  max-height: 80vh;
  object-fit: contain;
  border-radius: 8px;
`;

const LightboxClose = styled.button`
  position: absolute;
  top: -40px;
  right: 0;
  font-size: 2rem;
  color: #fff;
  &:hover { color: #E63946; }
`;

const LightboxNav = styled.button<{ $left?: boolean }>`
  font-size: 3rem;
  color: rgba(255, 255, 255, 0.7);
  padding: 16px;
  transition: color 0.2s;
  flex-shrink: 0;
  &:hover { color: #fff; }
`;

const LightboxCounter = styled.span`
  position: absolute;
  bottom: -32px;
  left: 50%;
  transform: translateX(-50%);
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.85rem;
`;
