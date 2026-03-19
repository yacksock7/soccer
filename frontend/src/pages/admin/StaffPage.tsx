import { useState, useEffect, useCallback, useRef } from 'react';
import styled from 'styled-components';
import { getStaff } from '@/api/public';
import { createStaff, updateStaff, deleteStaff } from '@/api/admin';
import type { Staff } from '@/api/public';

interface StaffForm {
  name: string;
  role: string;
  bio: string;
  sortOrder: number;
  profileImageFile: File | null;
  profileImagePreview: string;
}

const EMPTY_FORM: StaffForm = {
  name: '',
  role: '',
  bio: '',
  sortOrder: 0,
  profileImageFile: null,
  profileImagePreview: '',
};

export default function StaffPage() {
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [form, setForm] = useState<StaffForm>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Staff | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const fetchStaff = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getStaff();
      setStaffList(data.sort((a, b) => a.sortOrder - b.sortOrder));
    } catch {
      setError('스태프 목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  const openCreate = () => {
    setEditingStaff(null);
    setForm({ ...EMPTY_FORM, sortOrder: staffList.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (staff: Staff) => {
    setEditingStaff(staff);
    setForm({
      name: staff.name,
      role: staff.role,
      bio: staff.bio,
      sortOrder: staff.sortOrder,
      profileImageFile: null,
      profileImagePreview: staff.profileImage || '',
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingStaff(null);
    setForm(EMPTY_FORM);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setForm((prev) => ({
      ...prev,
      profileImageFile: file,
      profileImagePreview: URL.createObjectURL(file),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.role.trim()) return;
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('role', form.role);
      fd.append('bio', form.bio);
      fd.append('sortOrder', String(form.sortOrder));
      if (form.profileImageFile) {
        fd.append('profileImage', form.profileImageFile);
      }

      if (editingStaff) {
        await updateStaff(editingStaff.id, fd);
      } else {
        await createStaff(fd);
      }
      closeModal();
      await fetchStaff();
    } catch {
      setError('저장에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteStaff(deleteTarget.id);
      setDeleteTarget(null);
      await fetchStaff();
    } catch {
      setError('삭제에 실패했습니다.');
    }
  };

  const handleSortChange = async (staff: Staff, direction: 'up' | 'down') => {
    const idx = staffList.findIndex((s) => s.id === staff.id);
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= staffList.length) return;

    const other = staffList[swapIdx];
    try {
      const fd1 = new FormData();
      fd1.append('sortOrder', String(other.sortOrder));
      const fd2 = new FormData();
      fd2.append('sortOrder', String(staff.sortOrder));
      await Promise.all([
        updateStaff(staff.id, fd1),
        updateStaff(other.id, fd2),
      ]);
      await fetchStaff();
    } catch {
      setError('순서 변경에 실패했습니다.');
    }
  };

  return (
    <div>
      <Header>
        <Title>스태프 관리</Title>
        <PrimaryButton onClick={openCreate}>스태프 등록</PrimaryButton>
      </Header>

      {error && <ErrorBanner>{error}<CloseBtn onClick={() => setError('')}>x</CloseBtn></ErrorBanner>}

      {loading ? (
        <LoadingText>불러오는 중...</LoadingText>
      ) : staffList.length === 0 ? (
        <EmptyCard>등록된 스태프가 없습니다.</EmptyCard>
      ) : (
        <CardGrid>
          {staffList.map((staff, idx) => (
            <StaffCard key={staff.id}>
              <CardTop>
                <ProfileCircle>
                  {staff.profileImage ? (
                    <img src={staff.profileImage} alt={staff.name} />
                  ) : (
                    <Placeholder>{staff.name[0]}</Placeholder>
                  )}
                </ProfileCircle>
                <CardInfo>
                  <CardName>{staff.name}</CardName>
                  <CardRole>{staff.role}</CardRole>
                  <CardOrder>순서: {staff.sortOrder}</CardOrder>
                </CardInfo>
              </CardTop>
              <CardActions>
                <ArrowGroup>
                  <ArrowBtn disabled={idx === 0} onClick={() => handleSortChange(staff, 'up')}>
                    &#9650;
                  </ArrowBtn>
                  <ArrowBtn disabled={idx === staffList.length - 1} onClick={() => handleSortChange(staff, 'down')}>
                    &#9660;
                  </ArrowBtn>
                </ArrowGroup>
                <ButtonGroup>
                  <GhostButton onClick={() => openEdit(staff)}>수정</GhostButton>
                  <DangerButton onClick={() => setDeleteTarget(staff)}>삭제</DangerButton>
                </ButtonGroup>
              </CardActions>
            </StaffCard>
          ))}
        </CardGrid>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <Overlay onClick={closeModal}>
          <Modal onClick={(e) => e.stopPropagation()}>
            <ModalTitle>{editingStaff ? '스태프 수정' : '스태프 등록'}</ModalTitle>
            <Form onSubmit={handleSubmit}>
              <FormGroup>
                <Label>이름 *</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="이름을 입력하세요"
                  required
                />
              </FormGroup>
              <FormGroup>
                <Label>직책 *</Label>
                <Input
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  placeholder="예: 감독, 코치, 트레이너"
                  required
                />
              </FormGroup>
              <FormGroup>
                <Label>프로필 사진</Label>
                <FileRow>
                  {form.profileImagePreview && (
                    <PreviewCircle>
                      <img src={form.profileImagePreview} alt="미리보기" />
                    </PreviewCircle>
                  )}
                  <GhostButton type="button" onClick={() => fileRef.current?.click()}>
                    사진 선택
                  </GhostButton>
                  <HiddenInput ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} />
                </FileRow>
              </FormGroup>
              <FormGroup>
                <Label>소개</Label>
                <Textarea
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  placeholder="스태프 소개를 입력하세요"
                  rows={4}
                />
              </FormGroup>
              <FormGroup>
                <Label>표시 순서</Label>
                <Input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                  min={0}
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
            <ModalTitle>스태프 삭제</ModalTitle>
            <ConfirmText>
              <strong>{deleteTarget.name}</strong> 스태프를 삭제하시겠습니까?<br />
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

const CardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
`;

const StaffCard = styled.div`
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  transition: box-shadow 0.2s;

  &:hover { box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06); }
`;

const CardTop = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const ProfileCircle = styled.div`
  width: 64px;
  height: 64px;
  border-radius: 50%;
  overflow: hidden;
  background: #f0f0f0;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const Placeholder = styled.span`
  font-size: 1.4rem;
  font-weight: 700;
  color: #8a8a8a;
`;

const CardInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const CardName = styled.div`
  font-size: 1rem;
  font-weight: 700;
  color: #1a1a1a;
`;

const CardRole = styled.div`
  font-size: 0.85rem;
  color: #8a8a8a;
`;

const CardOrder = styled.div`
  font-size: 0.8rem;
  color: #b0b0b0;
`;

const CardActions = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const ArrowGroup = styled.div`
  display: flex;
  gap: 4px;
`;

const ArrowBtn = styled.button`
  background: #f5f5f5;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  width: 32px;
  height: 32px;
  font-size: 0.7rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;

  &:hover:not(:disabled) { background: #eee; }
  &:disabled { opacity: 0.3; cursor: not-allowed; }
`;

const ButtonGroup = styled.div`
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

const FileRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const PreviewCircle = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  background: #f0f0f0;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const HiddenInput = styled.input`
  display: none;
`;

const ModalActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 8px;
`;
