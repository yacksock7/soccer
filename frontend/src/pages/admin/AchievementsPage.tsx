import { useState, useEffect, useCallback } from 'react';
import styled from 'styled-components';
import { getAchievements } from '@/api/public';
import { createAchievement, updateAchievement, deleteAchievement } from '@/api/admin';
import type { Achievement } from '@/api/public';

interface AchievementForm {
  title: string;
  description: string;
  achievedDate: string;
}

const EMPTY_FORM: AchievementForm = {
  title: '',
  description: '',
  achievedDate: '',
};

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Achievement | null>(null);
  const [form, setForm] = useState<AchievementForm>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Achievement | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAchievements();
      setAchievements(data.sort((a, b) => b.achievedDate.localeCompare(a.achievedDate)));
    } catch {
      setError('성과 목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (item: Achievement) => {
    setEditing(item);
    setForm({
      title: item.title,
      description: item.description,
      achievedDate: item.achievedDate,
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
    if (!form.title.trim() || !form.achievedDate) return;
    setSubmitting(true);
    try {
      if (editing) {
        await updateAchievement(editing.id, form);
      } else {
        await createAchievement(form as Omit<Achievement, 'id'>);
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
      await deleteAchievement(deleteTarget.id);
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
        <Title>성과/수상 관리</Title>
        <PrimaryButton onClick={openCreate}>성과 등록</PrimaryButton>
      </Header>

      {error && <ErrorBanner>{error}<CloseBtn onClick={() => setError('')}>x</CloseBtn></ErrorBanner>}

      {loading ? (
        <LoadingText>불러오는 중...</LoadingText>
      ) : achievements.length === 0 ? (
        <EmptyCard>등록된 성과가 없습니다.</EmptyCard>
      ) : (
        <Timeline>
          {achievements.map((item) => (
            <TimelineItem key={item.id}>
              <TimelineDot />
              <TimelineContent>
                <DateBadge>{formatDate(item.achievedDate)}</DateBadge>
                <ItemTitle>{item.title}</ItemTitle>
                {item.description && <ItemDesc>{item.description}</ItemDesc>}
                <ItemActions>
                  <GhostButton onClick={() => openEdit(item)}>수정</GhostButton>
                  <DangerButton onClick={() => setDeleteTarget(item)}>삭제</DangerButton>
                </ItemActions>
              </TimelineContent>
            </TimelineItem>
          ))}
        </Timeline>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <Overlay onClick={closeModal}>
          <Modal onClick={(e) => e.stopPropagation()}>
            <ModalTitle>{editing ? '성과 수정' : '성과 등록'}</ModalTitle>
            <Form onSubmit={handleSubmit}>
              <FormGroup>
                <Label>수상명 *</Label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="수상명 또는 성과를 입력하세요"
                  required
                />
              </FormGroup>
              <FormGroup>
                <Label>설명</Label>
                <Textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="성과에 대한 설명을 입력하세요"
                  rows={4}
                />
              </FormGroup>
              <FormGroup>
                <Label>달성 날짜 *</Label>
                <Input
                  type="date"
                  value={form.achievedDate}
                  onChange={(e) => setForm({ ...form, achievedDate: e.target.value })}
                  required
                />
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
            <ModalTitle>성과 삭제</ModalTitle>
            <ConfirmText>
              <strong>{deleteTarget.title}</strong> 항목을 삭제하시겠습니까?<br />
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

const DangerButton = styled(GhostButton)`
  color: #dc2626;
  border-color: #dc2626;

  &:hover { background: #fef2f2; }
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

/* ── Timeline ── */

const Timeline = styled.div`
  position: relative;
  padding-left: 28px;

  &::before {
    content: '';
    position: absolute;
    left: 8px;
    top: 8px;
    bottom: 8px;
    width: 2px;
    background: #e0e0e0;
  }
`;

const TimelineItem = styled.div`
  position: relative;
  margin-bottom: 24px;

  &:last-child { margin-bottom: 0; }
`;

const TimelineDot = styled.div`
  position: absolute;
  left: -24px;
  top: 6px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #e63946;
  border: 2px solid #fff;
  box-shadow: 0 0 0 2px #e63946;
`;

const TimelineContent = styled.div`
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  padding: 20px;
  transition: box-shadow 0.2s;

  &:hover { box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06); }
`;

const DateBadge = styled.span`
  display: inline-block;
  background: #f5f5f5;
  color: #666;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 20px;
  margin-bottom: 8px;
`;

const ItemTitle = styled.h4`
  font-size: 1.05rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 4px;
`;

const ItemDesc = styled.p`
  font-size: 0.9rem;
  color: #666;
  line-height: 1.5;
  margin-bottom: 12px;
  white-space: pre-wrap;
`;

const ItemActions = styled.div`
  display: flex;
  gap: 8px;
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

const Textarea = styled.textarea`
  border: 1px solid #d0d0d0;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 0.9rem;
  outline: none;
  resize: vertical;
  font-family: inherit;
  transition: border-color 0.2s;

  &:focus { border-color: #e63946; }
`;

const ModalActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 8px;
`;
