import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import styled, { css } from 'styled-components';
import { useFadeInUp } from '@/hooks/useScrollAnimation';
import { getNotices, getNotice, Notice } from '@/api/public';

const CATEGORIES = [
  { key: 'ALL', label: '전체' },
  { key: 'GENERAL', label: '공지' },
  { key: 'RECRUIT', label: '모집' },
  { key: 'EVENT', label: '이벤트' },
  { key: 'SCHEDULE', label: '일정' },
] as const;

const CATEGORY_LABELS: Record<string, string> = {
  GENERAL: '공지',
  RECRUIT: '모집',
  EVENT: '이벤트',
  SCHEDULE: '일정',
};

export default function NoticesPage() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [filter, setFilter] = useState('ALL');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);

  const listRef = useFadeInUp<HTMLTableElement>();

  useEffect(() => {
    setPage(0);
    fetchNotices(filter, 0);
  }, [filter]);

  const fetchNotices = async (cat: string, pg: number) => {
    setLoading(true);
    try {
      const res = await getNotices(cat, pg, 10);
      setNotices(res.content);
      setTotalPages(res.totalPages);
    } catch {
      setNotices([]);
    } finally {
      setLoading(false);
    }
  };

  const goPage = (pg: number) => {
    setPage(pg);
    fetchNotices(filter, pg);
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  return (
    <PageWrapper>
      <PageHero>
        <PageLabel>NOTICE</PageLabel>
        <PageTitle>공지사항</PageTitle>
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

          {notices.length > 0 ? (
            <NoticeTable ref={listRef}>
              <thead>
                <tr>
                  <NTh $hide>카테고리</NTh>
                  <NTh $left>제목</NTh>
                  <NTh $hide>조회</NTh>
                  <NTh>날짜</NTh>
                </tr>
              </thead>
              <tbody>
                {notices.map((n) => (
                  <NTr key={n.id} $pinned={n.isPinned}>
                    <NTd $hide>
                      <CategoryBadge>{CATEGORY_LABELS[n.category] || n.category}</CategoryBadge>
                    </NTd>
                    <NTd $left>
                      <NoticeLink to={`/notices/${n.id}`}>
                        {n.isPinned && <PinIcon>[고정]</PinIcon>}
                        {n.title}
                      </NoticeLink>
                    </NTd>
                    <NTd $hide $muted>{n.viewCount}</NTd>
                    <NTd $muted>
                      {new Date(n.createdAt).toLocaleDateString('ko-KR', {
                        month: '2-digit',
                        day: '2-digit',
                      })}
                    </NTd>
                  </NTr>
                ))}
              </tbody>
            </NoticeTable>
          ) : (
            <EmptyText>{loading ? '불러오는 중...' : '공지사항이 없습니다'}</EmptyText>
          )}

          {totalPages > 1 && (
            <Pagination>
              {Array.from({ length: totalPages }, (_, i) => (
                <PageButton key={i} $active={page === i} onClick={() => goPage(i)}>
                  {i + 1}
                </PageButton>
              ))}
            </Pagination>
          )}
        </SectionInner>
      </Section>
    </PageWrapper>
  );
}

// ── Notice Detail (used as separate route) ──
export function NoticeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [loading, setLoading] = useState(true);
  const contentRef = useFadeInUp();

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getNotice(Number(id))
      .then(setNotice)
      .catch(() => setNotice(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageWrapper><LoadingText>불러오는 중...</LoadingText></PageWrapper>;
  if (!notice) return <PageWrapper><LoadingText>공지사항을 찾을 수 없습니다</LoadingText></PageWrapper>;

  return (
    <PageWrapper>
      <DetailWrapper ref={contentRef}>
        <BackLink to="/notices">&larr; 목록으로</BackLink>
        <DetailCategory>{CATEGORY_LABELS[notice.category] || notice.category}</DetailCategory>
        <DetailTitle>{notice.title}</DetailTitle>
        <DetailMeta>
          <span>
            {new Date(notice.createdAt).toLocaleDateString('ko-KR', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </span>
          <span>조회 {notice.viewCount}</span>
        </DetailMeta>
        <DetailContent dangerouslySetInnerHTML={{ __html: notice.content }} />
        <BackLink to="/notices">&larr; 목록으로 돌아가기</BackLink>
      </DetailWrapper>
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

const LoadingText = styled.p`
  text-align: center;
  color: ${({ theme }) => theme.colors.textMuted};
  padding: 200px 24px;
`;

const FilterBar = styled.div`
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-bottom: 32px;
  flex-wrap: wrap;
`;

const FilterButton = styled.button<{ $active: boolean }>`
  padding: 8px 20px;
  border-radius: 99px;
  font-size: 0.85rem;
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

// ── Table ──

const NoticeTable = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const NTh = styled.th<{ $left?: boolean; $hide?: boolean }>`
  padding: 12px 8px;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 1px;
  color: ${({ theme }) => theme.colors.textMuted};
  border-bottom: 2px solid ${({ theme }) => theme.colors.border};
  text-align: ${({ $left }) => ($left ? 'left' : 'center')};
  text-transform: uppercase;
  ${({ $hide }) => $hide && css`@media (max-width: 640px) { display: none; }`}
`;

const NTr = styled.tr<{ $pinned: boolean }>`
  ${({ $pinned, theme }) =>
    $pinned &&
    css`background: ${theme.colors.accent}08;`}
`;

const NTd = styled.td<{ $left?: boolean; $muted?: boolean; $hide?: boolean }>`
  padding: 14px 8px;
  font-size: 0.9rem;
  text-align: ${({ $left }) => ($left ? 'left' : 'center')};
  color: ${({ $muted, theme }) => ($muted ? theme.colors.textMuted : theme.colors.text)};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  ${({ $hide }) => $hide && css`@media (max-width: 640px) { display: none; }`}
`;

const CategoryBadge = styled.span`
  font-size: 0.7rem;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 99px;
  background: ${({ theme }) => theme.colors.accent}18;
  color: ${({ theme }) => theme.colors.accent};
`;

const NoticeLink = styled(Link)`
  color: inherit;
  transition: color 0.2s;
  &:hover { color: ${({ theme }) => theme.colors.accent}; }
`;

const PinIcon = styled.span`
  color: ${({ theme }) => theme.colors.accent};
  font-weight: 700;
  font-size: 0.8rem;
  margin-right: 6px;
`;

const Pagination = styled.div`
  display: flex;
  justify-content: center;
  gap: 4px;
  margin-top: 32px;
`;

const PageButton = styled.button<{ $active: boolean }>`
  width: 36px;
  height: 36px;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 500;
  transition: all 0.2s;
  color: ${({ theme }) => theme.colors.textMuted};
  border: 1px solid transparent;

  ${({ $active, theme }) =>
    $active &&
    css`
      background: ${theme.colors.accent};
      color: #fff;
    `}

  &:hover:not(:disabled) {
    border-color: ${({ theme }) => theme.colors.accent};
  }
`;

// ── Detail ──

const DetailWrapper = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 160px 24px 80px;
`;

const BackLink = styled(Link)`
  display: inline-block;
  font-size: 0.9rem;
  color: ${({ theme }) => theme.colors.accent};
  margin-bottom: 24px;
  transition: opacity 0.2s;
  &:hover { opacity: 0.7; }
`;

const DetailCategory = styled.span`
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 4px 12px;
  border-radius: 99px;
  background: ${({ theme }) => theme.colors.accent}18;
  color: ${({ theme }) => theme.colors.accent};
  margin-bottom: 12px;
`;

const DetailTitle = styled.h1`
  font-size: clamp(1.5rem, 4vw, 2.2rem);
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 12px;
`;

const DetailMeta = styled.div`
  display: flex;
  gap: 16px;
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textMuted};
  padding-bottom: 24px;
  margin-bottom: 32px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const DetailContent = styled.div`
  font-size: 1rem;
  line-height: 1.8;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 48px;

  p { margin-bottom: 16px; }
  img { border-radius: 8px; margin: 16px 0; }
  a { color: ${({ theme }) => theme.colors.accent}; }
`;
