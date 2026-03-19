import { useState, useEffect, useCallback } from 'react';
import styled from 'styled-components';
import { getNotices } from '@/api/public';
import { createNotice, updateNotice, deleteNotice } from '@/api/admin';
import type { Notice } from '@/api/public';

type Category = 'GENERAL' | 'RECRUIT' | 'EVENT' | 'SCHEDULE';

const CATEGORY_TABS: { label: string; value: string }[] = [
  { label: '전체', value: '' },
  { label: '공지', value: 'GENERAL' },
  { label: '모집', value: 'RECRUIT' },
  { label: '이벤트', value: 'EVENT' },
  { label: '일정', value: 'SCHEDULE' },
];

const CATEGORY_LABELS: Record<Category, string> = {
  GENERAL: '공지',
  RECRUIT: '모집',
  EVENT: '이벤트',
  SCHEDULE: '일정',
};

const CATEGORY_COLORS: Record<Category, string> = {
  GENERAL: '#2563EB',
  RECRUIT: '#16A34A',
  EVENT: '#E63946',
  SCHEDULE: '#F59E0B',
};

interface NoticeForm {
  title: string;
  category: Category;
  content: string;
  isPinned: boolean;
}

const EMPTY_FORM: NoticeForm = {
  title: '',
  category: 'GENERAL',
  content: '',
  isPinned: false,
};

export default function NoticesPage() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Notice | null>(null);
  const [form, setForm] = useState<NoticeForm>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Notice | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getNotices(activeTab || undefined);
      // Sort: pinned first, then by date desc
      const sorted = data.content.sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      });
      setNotices(sorted);
    } catch {
      setError('공지사항을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (notice: Notice) => {
    setEditing(notice);
    setForm({
      title: notice.title,
      category: notice.category,
      content: notice.content,
      isPinned: notice.isPinned,
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSubmitting(true);
    try {
      if (editing) {
        await updateNotice(editing.id, form);
      } else {
        await createNotice(form);
      }
      closeModal();
      await fetchData();
    } catch {
      setError('저장에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteNotice(deleteTarget.id);
      setDeleteTarget(null);
      await fetchData();
    } catch {
      setError('삭제에 실패했습니다.');
    }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  };

  return (
    <div>
      <Header>
        <Title>공지사항 관리</Title>
        <PrimaryButton onClick={openCreate}>공지 작성</PrimaryButton>
      </Header>

      {error && <ErrorBanner>{error}<CloseBtn onClick={() => setError('')}>x</CloseBtn></ErrorBanner>}

      <TabRow>
        {CATEGORY_TABS.map((tab) => (
          <Tab
            key={tab.value}
            $active={activeTab === tab.value}
            onClick={() => setActiveTab(tab.value)}
          >
            {tab.label}
          </Tab>
        ))}
      </TabRow>

      {loading ? (
        <LoadingText>불러오는 중...</LoadingText>
      ) : notices.length === 0 ? (
        <EmptyCard>공지사항이 없습니다.</EmptyCard>
      ) : (
        <TableCard>
          <TableWrapper>
            <Table>
              <thead>
                <tr>
                  <Th style={{ width: '40%' }}>제목</Th>
                  <Th style={{ width: 80 }}>카테고리</Th>
                  <Th style={{ width: 60 }}>고정</Th>
                  <Th style={{ width: 70 }}>조회수</Th>
                  <Th style={{ width: 100 }}>작성일</Th>
                  <Th style={{ width: 120 }}>관리</Th>
                </tr>
              </thead>
              <tbody>
                {notices.map((notice) => (
                  <Tr key={notice.id}>
                    <Td>
                      <TitleCell>
                        {notice.isPinned && <PinIcon>&#128204;</PinIcon>}
                        {notice.title}
                      </TitleCell>
                    </Td>
                    <Td style={{ textAlign: 'center' }}>
                      <CategoryBadge $color={CATEGORY_COLORS[notice.category]}>
                        {CATEGORY_LABELS[notice.category]}
                      </CategoryBadge>
                    </Td>
                    <Td style={{ textAlign: 'center' }}>
                      {notice.isPinned ? <PinIcon>&#128204;</PinIcon> : <MutedText>-</MutedText>}
                    </Td>
                    <Td style={{ textAlign: 'center' }}>
                      <MutedText>{notice.viewCount}</MutedText>
                    </Td>
                    <Td style={{ textAlign: 'center' }}>
                      <MutedText>{formatDate(notice.createdAt)}</MutedText>
                    </Td>
                    <Td style={{ textAlign: 'center' }}>
                      <ActionGroup>
                        <SmallGhost onClick={() => openEdit(notice)}>수정</SmallGhost>
                        <SmallDanger onClick={() => setDeleteTarget(notice)}>삭제</SmallDanger>
                      </ActionGroup>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </TableWrapper>
        </TableCard>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <Overlay onClick={closeModal}>
          <Modal onClick={(e) => e.stopPropagation()}>
            <ModalTitle>{editing ? '공지 수정' : '공지 작성'}</ModalTitle>
            <Form onSubmit={handleSubmit}>
              <FormGroup>
                <Label>제목 *</Label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="공지 제목을 입력하세요"
                  required
                />
              </FormGroup>
              <FormGroup>
                <Label>카테고리</Label>
                <Select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as Category })}
                >
                  <option value="GENERAL">공지</option>
                  <option value="RECRUIT">모집</option>
                  <option value="EVENT">이벤트</option>
                  <option value="SCHEDULE">일정</option>
                </Select>
              </FormGroup>
              <FormGroup>
                <Label>내용</Label>
                <LargeTextarea
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="공지 내용을 입력하세요"
                  rows={10}
                />
                <HelpText>* 리치 텍스트 에디터 추후 적용</HelpText>
              </FormGroup>
              <FormGroup>
                <ToggleRow>
                  <Label>상단 고정</Label>
                  <Toggle
                    type="button"
                    $active={form.isPinned}
                    onClick={() => setForm({ ...form, isPinned: !form.isPinned })}
                  >
                    <ToggleKnob $active={form.isPinned} />
                  </Toggle>
                </ToggleRow>
              </FormGroup>
              <ModalActions>
                <GhostButton type="button" onClick={closeModal}>취소</GhostButton>
                <PrimaryButton type="submit" disabled={submitting}>
                  {submitting ? '저장 중...' : '저장'}
                </PrimaryButton>
              </ModalActions>
            </Form>
          </Modal>
        </Overlay>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <Overlay onClick={() => setDeleteTarget(null)}>
          <ConfirmModal onClick={(e) => e.stopPropagation()}>
            <ModalTitle>공지 삭제</ModalTitle>
            <ConfirmText>
              <strong>{deleteTarget.title}</strong> 공지를 삭제하시겠습니까?<br />
              이 작업은 되돌릴 수 없습니다.
            </ConfirmText>
            <ModalActions>
              <GhostButton onClick={() => setDeleteTarget(null)}>취소</GhostButton>
              <DangerSolidButton onClick={handleDelete}>삭제</DangerSolidButton>
            </ModalActions>
          </ConfirmModal>
        </Overlay>
      )}
    </div>
  );
}

/* ── Styled Components ── */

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
  color: #1a1a1a;
`;

const PrimaryButton = styled.button`
  background: #e63946;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 8px 20px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;

  &:hover { opacity: 0.9; }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

const GhostButton = styled.button`
  background: #fff;
  color: #333;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 8px 20px;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.2s;

  &:hover { border-color: #bbb; }
`;

const DangerSolidButton = styled(PrimaryButton)`
  background: #dc2626;
`;

const ErrorBanner = styled.div`
  background: #fef2f2;
  color: #dc2626;
  border: 1px solid #fecaca;
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
`;

const CloseBtn = styled.button`
  background: none;
  border: none;
  color: #dc2626;
  cursor: pointer;
  font-size: 1rem;
`;

const LoadingText = styled.p`
  text-align: center;
  color: #8a8a8a;
  padding: 40px 0;
`;

const EmptyCard = styled.div`
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  padding: 48px;
  text-align: center;
  color: #b0b0b0;
  font-size: 0.9rem;
`;

/* ── Tabs ── */

const TabRow = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
  flex-wrap: wrap;
`;

const Tab = styled.button<{ $active: boolean }>`
  padding: 8px 18px;
  border-radius: 20px;
  border: none;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  background: ${({ $active }) => ($active ? '#E63946' : '#f5f5f5')};
  color: ${({ $active }) => ($active ? '#fff' : '#666')};

  &:hover {
    background: ${({ $active }) => ($active ? '#E63946' : '#eee')};
  }
`;

/* ── Table ── */

const TableCard = styled.div`
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  overflow: hidden;
`;

const TableWrapper = styled.div`
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const Th = styled.th`
  background: #f9f9f9;
  padding: 14px 12px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #666;
  text-align: left;
  border-bottom: 1px solid #e0e0e0;
  white-space: nowrap;
`;

const Tr = styled.tr`
  border-bottom: 1px solid #f0f0f0;

  &:last-child { border-bottom: none; }
  &:hover { background: #fafafa; }
`;

const Td = styled.td`
  padding: 14px 12px;
  font-size: 0.9rem;
  color: #333;
  vertical-align: middle;
`;

const TitleCell = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 500;
`;

const PinIcon = styled.span`
  color: #f59e0b;
  font-size: 1rem;
`;

const CategoryBadge = styled.span<{ $color: string }>`
  display: inline-block;
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  color: ${({ $color }) => $color};
  background: ${({ $color }) => `${$color}14`};
`;

const MutedText = styled.span`
  color: #8a8a8a;
  font-size: 0.85rem;
`;

const ActionGroup = styled.div`
  display: flex;
  gap: 6px;
  justify-content: center;
`;

const SmallGhost = styled.button`
  background: none;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  padding: 4px 12px;
  font-size: 0.8rem;
  color: #333;
  cursor: pointer;

  &:hover { border-color: #bbb; }
`;

const SmallDanger = styled(SmallGhost)`
  color: #dc2626;
  border-color: #dc2626;

  &:hover { background: #fef2f2; }
`;

/* ── Modal ── */

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
`;

const Modal = styled.div`
  background: #fff;
  border-radius: 12px;
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 32px;
`;

const ConfirmModal = styled(Modal)`
  max-width: 420px;
`;

const ModalTitle = styled.h3`
  font-size: 1.2rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 24px;
`;

const ConfirmText = styled.p`
  font-size: 0.95rem;
  color: #333;
  line-height: 1.6;
  margin-bottom: 24px;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.label`
  font-size: 0.85rem;
  font-weight: 600;
  color: #333;
`;

const Input = styled.input`
  border: 1px solid #d0d0d0;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 0.9rem;
  outline: none;
  transition: border-color 0.2s;

  &:focus { border-color: #e63946; }
`;

const Select = styled.select`
  border: 1px solid #d0d0d0;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 0.9rem;
  outline: none;
  background: #fff;
  transition: border-color 0.2s;

  &:focus { border-color: #e63946; }
`;

const LargeTextarea = styled.textarea`
  border: 1px solid #d0d0d0;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 0.9rem;
  outline: none;
  resize: vertical;
  font-family: inherit;
  min-height: 200px;
  transition: border-color 0.2s;

  &:focus { border-color: #e63946; }
`;

const HelpText = styled.span`
  font-size: 0.8rem;
  color: #8a8a8a;
  font-style: italic;
`;

const ToggleRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Toggle = styled.button<{ $active: boolean }>`
  width: 48px;
  height: 26px;
  border-radius: 13px;
  border: none;
  cursor: pointer;
  position: relative;
  transition: background 0.2s;
  background: ${({ $active }) => ($active ? '#E63946' : '#d0d0d0')};
  padding: 0;
`;

const ToggleKnob = styled.div<{ $active: boolean }>`
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #fff;
  position: absolute;
  top: 2px;
  transition: left 0.2s;
  left: ${({ $active }) => ($active ? '24px' : '2px')};
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
`;

const ModalActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 8px;
`;
