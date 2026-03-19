import { useState, useEffect, useCallback, useRef } from 'react';
import styled from 'styled-components';
import { getPlayers } from '@/api/public';
import { createPlayer, updatePlayer, deletePlayer } from '@/api/admin';
import type { Player, PageResponse } from '@/api/public';

type Position = 'ALL' | 'GK' | 'DF' | 'MF' | 'FW';

const POSITION_TABS: { label: string; value: Position }[] = [
  { label: '전체', value: 'ALL' },
  { label: 'GK', value: 'GK' },
  { label: 'DF', value: 'DF' },
  { label: 'MF', value: 'MF' },
  { label: 'FW', value: 'FW' },
];

interface PlayerForm {
  name: string;
  backNumber: string;
  position: 'GK' | 'DF' | 'MF' | 'FW';
  birthDate: string;
  height: string;
  weight: string;
  bio: string;
  isActive: boolean;
  profileFile: File | null;
  profilePreview: string;
}

const INITIAL_FORM: PlayerForm = {
  name: '',
  backNumber: '',
  position: 'MF',
  birthDate: '',
  height: '',
  weight: '',
  bio: '',
  isActive: true,
  profileFile: null,
  profilePreview: '',
};

export default function PlayersPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(0);
  const [posFilter, setPosFilter] = useState<Position>('ALL');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [form, setForm] = useState<PlayerForm>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<Player | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);

  const fetchPlayers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res: PageResponse<Player> = await getPlayers(posFilter === 'ALL' ? undefined : posFilter);
      setPlayers(res.content);
      setTotalPages(res.totalPages);
    } catch {
      setError('선수 목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, [posFilter]);

  useEffect(() => {
    fetchPlayers();
  }, [fetchPlayers]);

  // ── Modal helpers ──

  const openCreateModal = () => {
    setEditingPlayer(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEditModal = (player: Player) => {
    setEditingPlayer(player);
    setForm({
      name: player.name,
      backNumber: String(player.backNumber),
      position: player.position,
      birthDate: player.birthDate ?? '',
      height: player.height ? String(player.height) : '',
      weight: player.weight ? String(player.weight) : '',
      bio: player.bio ?? '',
      isActive: player.isActive,
      profileFile: null,
      profilePreview: player.profileImage ?? '',
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingPlayer(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setForm((prev) => ({
      ...prev,
      profileFile: file,
      profilePreview: URL.createObjectURL(file),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('backNumber', form.backNumber);
      fd.append('position', form.position);
      fd.append('birthDate', form.birthDate);
      fd.append('height', form.height);
      fd.append('weight', form.weight);
      fd.append('bio', form.bio);
      fd.append('isActive', String(form.isActive));
      if (form.profileFile) fd.append('profileImage', form.profileFile);

      if (editingPlayer) {
        await updatePlayer(editingPlayer.id, fd);
      } else {
        await createPlayer(fd);
      }
      closeModal();
      fetchPlayers();
    } catch {
      alert('저장에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deletePlayer(deleteTarget.id);
      setDeleteTarget(null);
      fetchPlayers();
    } catch {
      alert('삭제에 실패했습니다.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Container>
      <Header>
        <Title>선수 관리</Title>
        <PrimaryButton onClick={openCreateModal}>선수 등록</PrimaryButton>
      </Header>

      <Tabs>
        {POSITION_TABS.map((t) => (
          <Tab key={t.value} $active={posFilter === t.value} onClick={() => { setPosFilter(t.value); setPage(0); }}>
            {t.label}
          </Tab>
        ))}
      </Tabs>

      {error && <ErrorMsg>{error}</ErrorMsg>}

      <Card>
        {loading ? (
          <LoadingWrap>불러오는 중...</LoadingWrap>
        ) : players.length === 0 ? (
          <EmptyWrap>등록된 선수가 없습니다.</EmptyWrap>
        ) : (
          <TableWrap>
            <Table>
              <thead>
                <tr>
                  <Th>프로필</Th>
                  <Th>등번호</Th>
                  <Th>이름</Th>
                  <Th>포지션</Th>
                  <Th>입부일</Th>
                  <Th>상태</Th>
                  <Th>관리</Th>
                </tr>
              </thead>
              <tbody>
                {players.map((p) => (
                  <tr key={p.id}>
                    <Td>
                      <Avatar src={p.profileImage || '/placeholder-avatar.png'} alt={p.name} />
                    </Td>
                    <Td>{p.backNumber}</Td>
                    <Td><strong>{p.name}</strong></Td>
                    <Td><PosBadge>{p.position}</PosBadge></Td>
                    <Td>{p.joinedAt ?? '-'}</Td>
                    <Td>
                      <StatusBadge $active={p.isActive}>
                        {p.isActive ? '활동중' : '비활동'}
                      </StatusBadge>
                    </Td>
                    <Td>
                      <ActionRow>
                        <GhostButton onClick={() => openEditModal(p)}>수정</GhostButton>
                        <DangerButton onClick={() => setDeleteTarget(p)}>삭제</DangerButton>
                      </ActionRow>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableWrap>
        )}
      </Card>

      {totalPages > 1 && (
        <Pagination>
          {Array.from({ length: totalPages }, (_, i) => (
            <PageBtn key={i} $active={page === i} onClick={() => setPage(i)}>
              {i + 1}
            </PageBtn>
          ))}
        </Pagination>
      )}

      {/* ── Create / Edit Modal ── */}
      {modalOpen && (
        <Overlay onClick={closeModal}>
          <Modal onClick={(e) => e.stopPropagation()}>
            <ModalTitle>{editingPlayer ? '선수 수정' : '선수 등록'}</ModalTitle>
            <Form onSubmit={handleSubmit}>
              <FormGrid>
                <FieldGroup>
                  <Label>이름 *</Label>
                  <Input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
                </FieldGroup>
                <FieldGroup>
                  <Label>등번호 *</Label>
                  <Input type="number" min={0} value={form.backNumber} onChange={(e) => setForm((p) => ({ ...p, backNumber: e.target.value }))} required />
                </FieldGroup>
                <FieldGroup>
                  <Label>포지션 *</Label>
                  <Select value={form.position} onChange={(e) => setForm((p) => ({ ...p, position: e.target.value as PlayerForm['position'] }))}>
                    <option value="GK">GK</option>
                    <option value="DF">DF</option>
                    <option value="MF">MF</option>
                    <option value="FW">FW</option>
                  </Select>
                </FieldGroup>
                <FieldGroup>
                  <Label>생년월일</Label>
                  <Input type="date" value={form.birthDate} onChange={(e) => setForm((p) => ({ ...p, birthDate: e.target.value }))} />
                </FieldGroup>
                <FieldGroup>
                  <Label>키 (cm)</Label>
                  <Input type="number" value={form.height} onChange={(e) => setForm((p) => ({ ...p, height: e.target.value }))} />
                </FieldGroup>
                <FieldGroup>
                  <Label>몸무게 (kg)</Label>
                  <Input type="number" value={form.weight} onChange={(e) => setForm((p) => ({ ...p, weight: e.target.value }))} />
                </FieldGroup>
              </FormGrid>

              <FieldGroup style={{ marginTop: 12 }}>
                <Label>프로필 사진</Label>
                <FileRow>
                  {form.profilePreview && <PreviewImg src={form.profilePreview} alt="미리보기" />}
                  <GhostButton type="button" onClick={() => fileRef.current?.click()}>
                    {form.profilePreview ? '변경' : '업로드'}
                  </GhostButton>
                  <HiddenInput ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} />
                </FileRow>
              </FieldGroup>

              <FieldGroup style={{ marginTop: 12 }}>
                <Label>한줄 소개</Label>
                <Textarea value={form.bio} onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))} rows={2} />
              </FieldGroup>

              <ToggleRow style={{ marginTop: 12 }}>
                <Label style={{ marginBottom: 0 }}>활동 여부</Label>
                <ToggleSwitch $on={form.isActive} onClick={() => setForm((p) => ({ ...p, isActive: !p.isActive }))}>
                  <ToggleKnob $on={form.isActive} />
                </ToggleSwitch>
              </ToggleRow>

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

      {/* ── Delete Confirmation ── */}
      {deleteTarget && (
        <Overlay onClick={() => setDeleteTarget(null)}>
          <ConfirmModal onClick={(e) => e.stopPropagation()}>
            <ModalTitle>선수 삭제</ModalTitle>
            <p style={{ color: '#555', margin: '12px 0 24px' }}>
              <strong>{deleteTarget.name}</strong> 선수를 삭제하시겠습니까?<br />이 작업은 되돌릴 수 없습니다.
            </p>
            <ModalActions>
              <GhostButton onClick={() => setDeleteTarget(null)}>취소</GhostButton>
              <DangerSolidButton onClick={handleDelete} disabled={deleting}>
                {deleting ? '삭제 중...' : '삭제'}
              </DangerSolidButton>
            </ModalActions>
          </ConfirmModal>
        </Overlay>
      )}
    </Container>
  );
}

// ── Styled Components ──

const Container = styled.div``;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 12px;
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
  &:disabled { opacity: 0.5; cursor: default; }
`;

const GhostButton = styled.button`
  background: transparent;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 6px 16px;
  font-size: 0.85rem;
  cursor: pointer;
  color: #333;
  transition: border-color 0.2s;
  &:hover { border-color: #aaa; }
`;

const DangerButton = styled(GhostButton)`
  color: #dc2626;
  border-color: #fca5a5;
  &:hover { border-color: #dc2626; }
`;

const DangerSolidButton = styled.button`
  background: #dc2626;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 8px 20px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  &:hover { opacity: 0.9; }
  &:disabled { opacity: 0.5; cursor: default; }
`;

const Tabs = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
  flex-wrap: wrap;
`;

const Tab = styled.button<{ $active: boolean }>`
  padding: 6px 18px;
  border-radius: 20px;
  border: none;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  background: ${({ $active }) => ($active ? '#E63946' : '#fff')};
  color: ${({ $active }) => ($active ? '#fff' : '#555')};
  border: 1px solid ${({ $active }) => ($active ? '#E63946' : '#E0E0E0')};
  &:hover { border-color: #E63946; }
`;

const Card = styled.div`
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  overflow: hidden;
`;

const TableWrap = styled.div`
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const Th = styled.th`
  text-align: left;
  padding: 12px 16px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #8a8a8a;
  background: #f9f9f9;
  white-space: nowrap;
`;

const Td = styled.td`
  padding: 12px 16px;
  font-size: 0.88rem;
  color: #333;
  border-bottom: 1px solid #f0f0f0;
  vertical-align: middle;
`;

const Avatar = styled.img`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  background: #eee;
`;

const PosBadge = styled.span`
  display: inline-block;
  padding: 2px 10px;
  border-radius: 12px;
  font-size: 0.78rem;
  font-weight: 600;
  background: #eef2ff;
  color: #4f46e5;
`;

const StatusBadge = styled.span<{ $active: boolean }>`
  display: inline-block;
  padding: 3px 12px;
  border-radius: 12px;
  font-size: 0.78rem;
  font-weight: 600;
  background: ${({ $active }) => ($active ? '#dcfce7' : '#f3f4f6')};
  color: ${({ $active }) => ($active ? '#16a34a' : '#6b7280')};
`;

const ActionRow = styled.div`
  display: flex;
  gap: 6px;
`;

const LoadingWrap = styled.div`
  padding: 48px;
  text-align: center;
  color: #8a8a8a;
`;

const EmptyWrap = styled(LoadingWrap)``;

const ErrorMsg = styled.div`
  color: #dc2626;
  margin-bottom: 12px;
  font-size: 0.9rem;
`;

const Pagination = styled.div`
  display: flex;
  justify-content: center;
  gap: 6px;
  margin-top: 20px;
`;

const PageBtn = styled.button<{ $active: boolean }>`
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid ${({ $active }) => ($active ? '#E63946' : '#E0E0E0')};
  background: ${({ $active }) => ($active ? '#E63946' : '#fff')};
  color: ${({ $active }) => ($active ? '#fff' : '#555')};
  font-size: 0.85rem;
  cursor: pointer;
  &:hover { border-color: #E63946; }
`;

// ── Modal styles ──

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
  padding: 28px;
`;

const ConfirmModal = styled(Modal)`
  max-width: 420px;
`;

const ModalTitle = styled.h3`
  font-size: 1.2rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 20px;
`;

const ModalActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 24px;
`;

const Form = styled.form``;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  @media (max-width: 500px) { grid-template-columns: 1fr; }
`;

const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

const Label = styled.label`
  font-size: 0.82rem;
  font-weight: 600;
  color: #555;
  margin-bottom: 6px;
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
  &:focus { border-color: #e63946; }
`;

const Textarea = styled.textarea`
  border: 1px solid #d0d0d0;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 0.9rem;
  outline: none;
  resize: vertical;
  &:focus { border-color: #e63946; }
`;

const HiddenInput = styled.input`
  display: none;
`;

const FileRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const PreviewImg = styled.img`
  width: 56px;
  height: 56px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid #e0e0e0;
`;

const ToggleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const ToggleSwitch = styled.div<{ $on: boolean }>`
  width: 44px;
  height: 24px;
  border-radius: 12px;
  background: ${({ $on }) => ($on ? '#16a34a' : '#d1d5db')};
  cursor: pointer;
  position: relative;
  transition: background 0.2s;
`;

const ToggleKnob = styled.div<{ $on: boolean }>`
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #fff;
  position: absolute;
  top: 2px;
  left: ${({ $on }) => ($on ? '22px' : '2px')};
  transition: left 0.2s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
`;
