import { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useAuth } from '@/context/AuthContext';
import { getTeamInfo, type TeamInfo } from '@/api/public';
import {
  updateTeam,
  getAdminUsers,
  createAdminUser,
  deleteAdminUser,
  type AdminUser,
} from '@/api/admin';

type SettingsTab = 'team' | 'admins';

const ROLE_LABEL: Record<AdminUser['role'], string> = {
  SUPER_ADMIN: '최고 관리자',
  ADMIN: '관리자',
  EDITOR: '편집자',
};

const ROLE_COLOR: Record<AdminUser['role'], string> = {
  SUPER_ADMIN: '#E63946',
  ADMIN: '#2563EB',
  EDITOR: '#8A8A8A',
};

const SNS_KEYS = ['instagram', 'youtube', 'kakao'] as const;

const SNS_LABEL: Record<string, string> = {
  instagram: 'Instagram',
  youtube: 'YouTube',
  kakao: 'Kakao',
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

export default function SettingsPage() {
  const { admin } = useAuth();
  const isSuperAdmin = admin?.role === 'SUPER_ADMIN';

  const [activeTab, setActiveTab] = useState<SettingsTab>('team');

  // ── Team Info State ──
  const [teamForm, setTeamForm] = useState<Partial<TeamInfo>>({});
  const [snsLinks, setSnsLinks] = useState<Record<string, string>>({});
  const [teamLoading, setTeamLoading] = useState(true);
  const [teamSaving, setTeamSaving] = useState(false);
  const [teamError, setTeamError] = useState('');
  const [teamSuccess, setTeamSuccess] = useState('');

  // ── Admin Users State ──
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [adminsLoading, setAdminsLoading] = useState(false);
  const [adminsError, setAdminsError] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({ username: '', password: '', name: '', role: 'ADMIN' });
  const [addLoading, setAddLoading] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // ── Load Team Info ──
  useEffect(() => {
    (async () => {
      setTeamLoading(true);
      try {
        const info = await getTeamInfo();
        setTeamForm({
          teamName: info.teamName,
          slogan: info.slogan,
          foundedYear: info.foundedYear,
          description: info.description,
          logoUrl: info.logoUrl,
          homeGround: info.homeGround,
          contactEmail: info.contactEmail,
        });
        setSnsLinks(info.snsLinks || {});
      } catch {
        setTeamError('팀 정보를 불러올 수 없습니다.');
      } finally {
        setTeamLoading(false);
      }
    })();
  }, []);

  // ── Load Admin Users ──
  useEffect(() => {
    if (!isSuperAdmin) return;
    (async () => {
      setAdminsLoading(true);
      try {
        const users = await getAdminUsers();
        setAdminUsers(users);
      } catch {
        setAdminsError('관리자 목록을 불러올 수 없습니다.');
      } finally {
        setAdminsLoading(false);
      }
    })();
  }, [isSuperAdmin]);

  // ── Handlers: Team ──
  const handleTeamChange = (field: keyof TeamInfo, value: string | number) => {
    setTeamForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSnsChange = (key: string, value: string) => {
    setSnsLinks((prev) => ({ ...prev, [key]: value }));
  };

  const handleTeamSave = async () => {
    setTeamSaving(true);
    setTeamError('');
    setTeamSuccess('');
    try {
      await updateTeam({ ...teamForm, snsLinks } as Partial<TeamInfo>);
      setTeamSuccess('저장되었습니다.');
      setTimeout(() => setTeamSuccess(''), 3000);
    } catch {
      setTeamError('저장에 실패했습니다.');
    } finally {
      setTeamSaving(false);
    }
  };

  // ── Handlers: Admin Users ──
  const handleAddAdmin = async () => {
    if (!addForm.username || !addForm.password || !addForm.name) {
      alert('모든 항목을 입력해주세요.');
      return;
    }
    setAddLoading(true);
    try {
      const newUser = await createAdminUser(addForm);
      setAdminUsers((prev) => [...prev, newUser]);
      setShowAddModal(false);
      setAddForm({ username: '', password: '', name: '', role: 'ADMIN' });
    } catch {
      alert('관리자 추가에 실패했습니다.');
    } finally {
      setAddLoading(false);
    }
  };

  const handleDeleteAdmin = async (id: number) => {
    setDeleteLoading(true);
    try {
      await deleteAdminUser(id);
      setAdminUsers((prev) => prev.filter((u) => u.id !== id));
      setDeleteConfirmId(null);
    } catch {
      alert('삭제에 실패했습니다.');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div>
      <Header>
        <Title>설정</Title>
      </Header>

      {isSuperAdmin && (
        <TabRow>
          <Tab $active={activeTab === 'team'} onClick={() => setActiveTab('team')}>
            팀 기본 정보
          </Tab>
          <Tab $active={activeTab === 'admins'} onClick={() => setActiveTab('admins')}>
            관리자 계정 관리
          </Tab>
        </TabRow>
      )}

      {/* ── Section A: Team Info ── */}
      {activeTab === 'team' && (
        <Card>
          <SectionTitle>팀 기본 정보</SectionTitle>

          {teamLoading ? (
            <EmptyState>불러오는 중...</EmptyState>
          ) : (
            <Form>
              <FormGroup>
                <Label>팀명</Label>
                <Input
                  value={teamForm.teamName || ''}
                  onChange={(e) => handleTeamChange('teamName', e.target.value)}
                  placeholder="팀명을 입력하세요"
                />
              </FormGroup>

              <FormGroup>
                <Label>슬로건</Label>
                <Input
                  value={teamForm.slogan || ''}
                  onChange={(e) => handleTeamChange('slogan', e.target.value)}
                  placeholder="슬로건을 입력하세요"
                />
              </FormGroup>

              <FormGroup>
                <Label>창단 연도</Label>
                <Input
                  type="number"
                  value={teamForm.foundedYear || ''}
                  onChange={(e) => handleTeamChange('foundedYear', Number(e.target.value))}
                  placeholder="예: 2020"
                />
              </FormGroup>

              <FormGroup>
                <Label>팀 소개</Label>
                <Textarea
                  rows={5}
                  value={teamForm.description || ''}
                  onChange={(e) => handleTeamChange('description', e.target.value)}
                  placeholder="팀 소개를 입력하세요"
                />
              </FormGroup>

              <FormGroup>
                <Label>로고 URL</Label>
                <Input
                  value={teamForm.logoUrl || ''}
                  onChange={(e) => handleTeamChange('logoUrl', e.target.value)}
                  placeholder="https://..."
                />
              </FormGroup>

              <FormGroup>
                <Label>홈 구장</Label>
                <Input
                  value={teamForm.homeGround || ''}
                  onChange={(e) => handleTeamChange('homeGround', e.target.value)}
                  placeholder="홈 구장 이름"
                />
              </FormGroup>

              <FormGroup>
                <Label>연락처 이메일</Label>
                <Input
                  type="email"
                  value={teamForm.contactEmail || ''}
                  onChange={(e) => handleTeamChange('contactEmail', e.target.value)}
                  placeholder="email@example.com"
                />
              </FormGroup>

              <Divider />

              <SubSectionTitle>SNS 링크</SubSectionTitle>
              {SNS_KEYS.map((key) => (
                <FormGroup key={key}>
                  <Label>{SNS_LABEL[key]}</Label>
                  <Input
                    value={snsLinks[key] || ''}
                    onChange={(e) => handleSnsChange(key, e.target.value)}
                    placeholder={`${SNS_LABEL[key]} URL`}
                  />
                </FormGroup>
              ))}

              {teamError && <ErrorMsg>{teamError}</ErrorMsg>}
              {teamSuccess && <SuccessMsg>{teamSuccess}</SuccessMsg>}

              <ButtonRow>
                <PrimaryButton onClick={handleTeamSave} disabled={teamSaving}>
                  {teamSaving ? '저장 중...' : '저장'}
                </PrimaryButton>
              </ButtonRow>
            </Form>
          )}
        </Card>
      )}

      {/* ── Section B: Admin Users ── */}
      {activeTab === 'admins' && isSuperAdmin && (
        <Card>
          <SectionHeader>
            <SectionTitle>관리자 계정 관리</SectionTitle>
            <PrimaryButton onClick={() => setShowAddModal(true)}>관리자 추가</PrimaryButton>
          </SectionHeader>

          {adminsLoading ? (
            <EmptyState>불러오는 중...</EmptyState>
          ) : adminsError ? (
            <EmptyState>{adminsError}</EmptyState>
          ) : adminUsers.length === 0 ? (
            <EmptyState>등록된 관리자가 없습니다.</EmptyState>
          ) : (
            <TableWrapper>
              <Table>
                <thead>
                  <tr>
                    <Th>아이디</Th>
                    <Th>이름</Th>
                    <Th>역할</Th>
                    <Th>가입일</Th>
                    <Th>관리</Th>
                  </tr>
                </thead>
                <tbody>
                  {adminUsers.map((user) => (
                    <tr key={user.id}>
                      <Td>{user.username}</Td>
                      <Td>{user.name}</Td>
                      <Td>
                        <RoleBadge $color={ROLE_COLOR[user.role]}>{ROLE_LABEL[user.role]}</RoleBadge>
                      </Td>
                      <Td>{formatDate(user.createdAt)}</Td>
                      <Td>
                        {user.role === 'SUPER_ADMIN' ? (
                          <MutedText>-</MutedText>
                        ) : deleteConfirmId === user.id ? (
                          <ConfirmRow>
                            <DangerButton
                              disabled={deleteLoading}
                              onClick={() => handleDeleteAdmin(user.id)}
                            >
                              {deleteLoading ? '삭제 중...' : '확인'}
                            </DangerButton>
                            <GhostButton onClick={() => setDeleteConfirmId(null)}>취소</GhostButton>
                          </ConfirmRow>
                        ) : (
                          <DangerButton onClick={() => setDeleteConfirmId(user.id)}>삭제</DangerButton>
                        )}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </TableWrapper>
          )}
        </Card>
      )}

      {/* ── Add Admin Modal ── */}
      {showAddModal && (
        <Overlay onClick={() => setShowAddModal(false)}>
          <Modal onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>관리자 추가</ModalTitle>
              <CloseButton onClick={() => setShowAddModal(false)}>&times;</CloseButton>
            </ModalHeader>

            <Form>
              <FormGroup>
                <Label>아이디</Label>
                <Input
                  value={addForm.username}
                  onChange={(e) => setAddForm((f) => ({ ...f, username: e.target.value }))}
                  placeholder="아이디"
                />
              </FormGroup>

              <FormGroup>
                <Label>비밀번호</Label>
                <Input
                  type="password"
                  value={addForm.password}
                  onChange={(e) => setAddForm((f) => ({ ...f, password: e.target.value }))}
                  placeholder="비밀번호"
                />
              </FormGroup>

              <FormGroup>
                <Label>이름</Label>
                <Input
                  value={addForm.name}
                  onChange={(e) => setAddForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="이름"
                />
              </FormGroup>

              <FormGroup>
                <Label>역할</Label>
                <Select
                  value={addForm.role}
                  onChange={(e) => setAddForm((f) => ({ ...f, role: e.target.value }))}
                >
                  <option value="ADMIN">관리자</option>
                  <option value="EDITOR">편집자</option>
                </Select>
              </FormGroup>

              <ButtonRow>
                <GhostButton onClick={() => setShowAddModal(false)}>취소</GhostButton>
                <PrimaryButton onClick={handleAddAdmin} disabled={addLoading}>
                  {addLoading ? '추가 중...' : '추가'}
                </PrimaryButton>
              </ButtonRow>
            </Form>
          </Modal>
        </Overlay>
      )}
    </div>
  );
}

/* ── Styled Components ── */

const Header = styled.div`
  margin-bottom: 24px;
`;

const Title = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: #1a1a1a;
`;

const TabRow = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
`;

const Tab = styled.button<{ $active: boolean }>`
  padding: 8px 18px;
  border-radius: 20px;
  border: 1px solid ${({ $active }) => ($active ? '#E63946' : '#E0E0E0')};
  background: ${({ $active }) => ($active ? '#E63946' : '#fff')};
  color: ${({ $active }) => ($active ? '#fff' : '#555')};
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    border-color: #e63946;
  }
`;

const Card = styled.div`
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  padding: 24px;
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const SectionTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 20px;
`;

const SubSectionTitle = styled.h4`
  font-size: 0.95rem;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 12px;
`;

const Form = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.label`
  font-size: 0.82rem;
  font-weight: 600;
  color: #555;
`;

const Input = styled.input`
  border: 1px solid #d0d0d0;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 0.9rem;
  color: #333;
  outline: none;
  transition: border-color 0.2s;

  &:focus {
    border-color: #e63946;
  }

  &::placeholder {
    color: #bbb;
  }
`;

const Textarea = styled.textarea`
  border: 1px solid #d0d0d0;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 0.9rem;
  color: #333;
  outline: none;
  resize: vertical;
  font-family: inherit;
  transition: border-color 0.2s;

  &:focus {
    border-color: #e63946;
  }

  &::placeholder {
    color: #bbb;
  }
`;

const Select = styled.select`
  border: 1px solid #d0d0d0;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 0.9rem;
  color: #333;
  outline: none;
  background: #fff;
  transition: border-color 0.2s;

  &:focus {
    border-color: #e63946;
  }
`;

const Divider = styled.hr`
  border: none;
  border-top: 1px solid #f0f0f0;
  margin: 8px 0;
`;

const ButtonRow = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 4px;
`;

const PrimaryButton = styled.button`
  padding: 8px 20px;
  border-radius: 8px;
  border: none;
  background: #e63946;
  color: #fff;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;

  &:hover:not(:disabled) {
    opacity: 0.85;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const GhostButton = styled.button`
  padding: 8px 20px;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  background: #fff;
  color: #555;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    border-color: #ccc;
  }
`;

const DangerButton = styled.button`
  padding: 5px 14px;
  border-radius: 6px;
  border: none;
  background: #dc2626;
  color: #fff;
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.2s;

  &:hover:not(:disabled) {
    opacity: 0.85;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const ErrorMsg = styled.p`
  font-size: 0.85rem;
  color: #dc2626;
`;

const SuccessMsg = styled.p`
  font-size: 0.85rem;
  color: #16a34a;
`;

const EmptyState = styled.p`
  text-align: center;
  color: #b0b0b0;
  font-size: 0.9rem;
  padding: 32px 0;
`;

/* ── Table ── */

const TableWrapper = styled.div`
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const Th = styled.th`
  text-align: left;
  padding: 12px 14px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #8a8a8a;
  background: #f9f9f9;
  white-space: nowrap;

  &:first-child {
    border-radius: 8px 0 0 8px;
  }
  &:last-child {
    border-radius: 0 8px 8px 0;
  }
`;

const Td = styled.td`
  padding: 14px;
  font-size: 0.88rem;
  color: #333;
  border-bottom: 1px solid #f0f0f0;
  white-space: nowrap;
`;

const RoleBadge = styled.span<{ $color: string }>`
  display: inline-block;
  padding: 3px 10px;
  border-radius: 6px;
  font-size: 0.78rem;
  font-weight: 600;
  background: ${({ $color }) => `${$color}14`};
  color: ${({ $color }) => $color};
`;

const MutedText = styled.span`
  color: #b0b0b0;
  font-size: 0.85rem;
`;

const ConfirmRow = styled.div`
  display: flex;
  gap: 6px;
  align-items: center;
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
  max-width: 600px;
  width: 100%;
  max-height: 85vh;
  overflow-y: auto;
  padding: 28px;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;

const ModalTitle = styled.h3`
  font-size: 1.2rem;
  font-weight: 700;
  color: #1a1a1a;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #8a8a8a;
  cursor: pointer;
  padding: 0 4px;
  line-height: 1;

  &:hover {
    color: #333;
  }
`;
