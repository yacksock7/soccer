import { useState, useEffect, useCallback } from 'react';
import styled from 'styled-components';
import { getPlayers, getMatches } from '@/api/public';
import {
  createMatch,
  updateMatch,
  deleteMatch,
  getMatchDetail,
  saveMatchPlayers,
} from '@/api/admin';
import type { Match, Player, PageResponse } from '@/api/public';
import type { MatchPlayer, MatchDetail } from '@/api/admin';

type Filter = 'ALL' | 'upcoming' | 'past';

const FILTER_TABS: { label: string; value: Filter }[] = [
  { label: '전체', value: 'ALL' },
  { label: '예정', value: 'upcoming' },
  { label: '완료', value: 'past' },
];

const MATCH_TYPE_LABEL: Record<string, string> = {
  LEAGUE: '리그',
  FRIENDLY: '친선',
  TOURNAMENT: '대회',
};

interface MatchForm {
  opponent: string;
  matchDate: string;
  location: string;
  matchType: 'LEAGUE' | 'FRIENDLY' | 'TOURNAMENT';
  homeScore: string;
  awayScore: string;
  result: 'WIN' | 'DRAW' | 'LOSS' | '';
  summary: string;
}

const INITIAL_FORM: MatchForm = {
  opponent: '',
  matchDate: '',
  location: '',
  matchType: 'LEAGUE',
  homeScore: '',
  awayScore: '',
  result: '',
  summary: '',
};

export default function MatchesPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<Filter>('ALL');

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMatch, setEditingMatch] = useState<Match | null>(null);
  const [form, setForm] = useState<MatchForm>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);

  // Match players
  const [allPlayers, setAllPlayers] = useState<Player[]>([]);
  const [matchPlayers, setMatchPlayers] = useState<MatchPlayer[]>([]);
  const [showPlayerSection, setShowPlayerSection] = useState(false);

  // Delete
  const [deleteTarget, setDeleteTarget] = useState<Match | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchMatches = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res: PageResponse<Match> = await getMatches(filter === 'ALL' ? undefined : filter);
      setMatches(res.content);
    } catch {
      setError('경기 목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  // Fetch all players for the match-player selector
  useEffect(() => {
    getPlayers().then((r) => setAllPlayers(r.content)).catch(() => {});
  }, []);

  const openCreateModal = () => {
    setEditingMatch(null);
    setForm(INITIAL_FORM);
    setMatchPlayers([]);
    setShowPlayerSection(false);
    setModalOpen(true);
  };

  const openEditModal = async (match: Match) => {
    setEditingMatch(match);
    setForm({
      opponent: match.opponent,
      matchDate: match.matchDate ? match.matchDate.slice(0, 16) : '',
      location: match.location ?? '',
      matchType: match.matchType,
      homeScore: match.homeScore != null ? String(match.homeScore) : '',
      awayScore: match.awayScore != null ? String(match.awayScore) : '',
      result: match.result ?? '',
      summary: match.summary ?? '',
    });
    // Load match players
    try {
      const detail: MatchDetail = await getMatchDetail(match.id);
      setMatchPlayers(detail.matchPlayers ?? []);
    } catch {
      setMatchPlayers([]);
    }
    setShowPlayerSection(false);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingMatch(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload: Partial<Match> = {
        opponent: form.opponent,
        matchDate: form.matchDate,
        location: form.location,
        matchType: form.matchType,
        homeScore: form.homeScore ? Number(form.homeScore) : null,
        awayScore: form.awayScore ? Number(form.awayScore) : null,
        result: form.result ? (form.result as Match['result']) : null,
        summary: form.summary,
      };

      let matchId: number;
      if (editingMatch) {
        await updateMatch(editingMatch.id, payload);
        matchId = editingMatch.id;
      } else {
        const created = await createMatch(payload);
        matchId = created.id;
      }

      // Save match players if any
      if (matchPlayers.length > 0) {
        await saveMatchPlayers(matchId, matchPlayers);
      }

      closeModal();
      fetchMatches();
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
      await deleteMatch(deleteTarget.id);
      setDeleteTarget(null);
      fetchMatches();
    } catch {
      alert('삭제에 실패했습니다.');
    } finally {
      setDeleting(false);
    }
  };

  // ── Match player helpers ──

  const addPlayer = (playerId: number) => {
    if (matchPlayers.some((mp) => mp.playerId === playerId)) return;
    const player = allPlayers.find((p) => p.id === playerId);
    setMatchPlayers((prev) => [
      ...prev,
      { playerId, playerName: player?.name, goals: 0, assists: 0, isStarter: true },
    ]);
  };

  const removePlayer = (playerId: number) => {
    setMatchPlayers((prev) => prev.filter((mp) => mp.playerId !== playerId));
  };

  const updateMatchPlayer = (playerId: number, field: keyof MatchPlayer, value: number | boolean) => {
    setMatchPlayers((prev) =>
      prev.map((mp) => (mp.playerId === playerId ? { ...mp, [field]: value } : mp)),
    );
  };

  const resultColor = (result: string | null) => {
    if (result === 'WIN') return '#16a34a';
    if (result === 'LOSS') return '#dc2626';
    if (result === 'DRAW') return '#6b7280';
    return '#8a8a8a';
  };

  const resultBg = (result: string | null) => {
    if (result === 'WIN') return '#dcfce7';
    if (result === 'LOSS') return '#fee2e2';
    if (result === 'DRAW') return '#f3f4f6';
    return '#f9f9f9';
  };

  return (
    <Container>
      <Header>
        <PageTitle>경기 관리</PageTitle>
        <PrimaryButton onClick={openCreateModal}>경기 등록</PrimaryButton>
      </Header>

      <Tabs>
        {FILTER_TABS.map((t) => (
          <Tab key={t.value} $active={filter === t.value} onClick={() => setFilter(t.value)}>
            {t.label}
          </Tab>
        ))}
      </Tabs>

      {error && <ErrorMsg>{error}</ErrorMsg>}

      <Card>
        {loading ? (
          <CenterMsg>불러오는 중...</CenterMsg>
        ) : matches.length === 0 ? (
          <CenterMsg>등록된 경기가 없습니다.</CenterMsg>
        ) : (
          <TableWrap>
            <Table>
              <thead>
                <tr>
                  <Th>날짜</Th>
                  <Th>상대팀</Th>
                  <Th>유형</Th>
                  <Th>장소</Th>
                  <Th>결과</Th>
                  <Th>관리</Th>
                </tr>
              </thead>
              <tbody>
                {matches.map((m) => (
                  <tr key={m.id}>
                    <Td>{m.matchDate ? new Date(m.matchDate).toLocaleDateString('ko-KR') : '-'}</Td>
                    <Td><strong>{m.opponent}</strong></Td>
                    <Td>{MATCH_TYPE_LABEL[m.matchType] || m.matchType}</Td>
                    <Td>{m.location || '-'}</Td>
                    <Td>
                      {m.result ? (
                        <ResultBadge $color={resultColor(m.result)} $bg={resultBg(m.result)}>
                          {m.homeScore} : {m.awayScore} ({m.result})
                        </ResultBadge>
                      ) : (
                        <ResultBadge $color="#8a8a8a" $bg="#f9f9f9">예정</ResultBadge>
                      )}
                    </Td>
                    <Td>
                      <ActionRow>
                        <GhostButton onClick={() => openEditModal(m)}>수정</GhostButton>
                        <DangerButton onClick={() => setDeleteTarget(m)}>삭제</DangerButton>
                      </ActionRow>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableWrap>
        )}
      </Card>

      {/* ── Create / Edit Modal ── */}
      {modalOpen && (
        <Overlay onClick={closeModal}>
          <Modal onClick={(e) => e.stopPropagation()}>
            <ModalTitle>{editingMatch ? '경기 수정' : '경기 등록'}</ModalTitle>
            <Form onSubmit={handleSubmit}>
              <FormGrid>
                <FieldGroup>
                  <Label>상대팀 *</Label>
                  <Input value={form.opponent} onChange={(e) => setForm((p) => ({ ...p, opponent: e.target.value }))} required />
                </FieldGroup>
                <FieldGroup>
                  <Label>일시 *</Label>
                  <Input type="datetime-local" value={form.matchDate} onChange={(e) => setForm((p) => ({ ...p, matchDate: e.target.value }))} required />
                </FieldGroup>
                <FieldGroup>
                  <Label>장소</Label>
                  <Input value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} />
                </FieldGroup>
                <FieldGroup>
                  <Label>유형</Label>
                  <Select value={form.matchType} onChange={(e) => setForm((p) => ({ ...p, matchType: e.target.value as MatchForm['matchType'] }))}>
                    <option value="LEAGUE">리그</option>
                    <option value="FRIENDLY">친선</option>
                    <option value="TOURNAMENT">대회</option>
                  </Select>
                </FieldGroup>
                <FieldGroup>
                  <Label>홈 스코어</Label>
                  <Input type="number" min={0} value={form.homeScore} onChange={(e) => setForm((p) => ({ ...p, homeScore: e.target.value }))} />
                </FieldGroup>
                <FieldGroup>
                  <Label>어웨이 스코어</Label>
                  <Input type="number" min={0} value={form.awayScore} onChange={(e) => setForm((p) => ({ ...p, awayScore: e.target.value }))} />
                </FieldGroup>
                <FieldGroup>
                  <Label>결과</Label>
                  <Select value={form.result} onChange={(e) => setForm((p) => ({ ...p, result: e.target.value as MatchForm['result'] }))}>
                    <option value="">미정</option>
                    <option value="WIN">승리</option>
                    <option value="DRAW">무승부</option>
                    <option value="LOSS">패배</option>
                  </Select>
                </FieldGroup>
              </FormGrid>

              <FieldGroup style={{ marginTop: 14 }}>
                <Label>경기 요약</Label>
                <Textarea value={form.summary} onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))} rows={3} />
              </FieldGroup>

              {/* ── Match Players Sub-section ── */}
              <SubSectionToggle type="button" onClick={() => setShowPlayerSection((v) => !v)}>
                {showPlayerSection ? '▾' : '▸'} 출전 선수 관리 ({matchPlayers.length}명)
              </SubSectionToggle>

              {showPlayerSection && (
                <PlayersSection>
                  <FieldGroup>
                    <Label>선수 추가</Label>
                    <Select onChange={(e) => { if (e.target.value) { addPlayer(Number(e.target.value)); e.target.value = ''; } }}>
                      <option value="">선수를 선택하세요</option>
                      {allPlayers.filter((p) => !matchPlayers.some((mp) => mp.playerId === p.id)).map((p) => (
                        <option key={p.id} value={p.id}>{p.name} (#{p.backNumber})</option>
                      ))}
                    </Select>
                  </FieldGroup>

                  {matchPlayers.length > 0 && (
                    <PlayerList>
                      {matchPlayers.map((mp) => {
                        const pInfo = allPlayers.find((p) => p.id === mp.playerId);
                        return (
                          <PlayerRow key={mp.playerId}>
                            <PlayerName>{mp.playerName || pInfo?.name || `#${mp.playerId}`}</PlayerName>
                            <MiniToggle $on={mp.isStarter} onClick={() => updateMatchPlayer(mp.playerId, 'isStarter', !mp.isStarter)}>
                              {mp.isStarter ? '선발' : '교체'}
                            </MiniToggle>
                            <MiniField>
                              <MiniLabel>골</MiniLabel>
                              <MiniInput type="number" min={0} value={mp.goals} onChange={(e) => updateMatchPlayer(mp.playerId, 'goals', Number(e.target.value))} />
                            </MiniField>
                            <MiniField>
                              <MiniLabel>어시</MiniLabel>
                              <MiniInput type="number" min={0} value={mp.assists} onChange={(e) => updateMatchPlayer(mp.playerId, 'assists', Number(e.target.value))} />
                            </MiniField>
                            <RemoveBtn type="button" onClick={() => removePlayer(mp.playerId)}>X</RemoveBtn>
                          </PlayerRow>
                        );
                      })}
                    </PlayerList>
                  )}
                </PlayersSection>
              )}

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
            <ModalTitle>경기 삭제</ModalTitle>
            <p style={{ color: '#555', margin: '12px 0 24px' }}>
              <strong>vs {deleteTarget.opponent}</strong> 경기를 삭제하시겠습니까?<br />이 작업은 되돌릴 수 없습니다.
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

const PageTitle = styled.h2`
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
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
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

const ResultBadge = styled.span<{ $color: string; $bg: string }>`
  display: inline-block;
  padding: 3px 12px;
  border-radius: 12px;
  font-size: 0.78rem;
  font-weight: 600;
  color: ${({ $color }) => $color};
  background: ${({ $bg }) => $bg};
  white-space: nowrap;
`;

const ActionRow = styled.div`
  display: flex;
  gap: 6px;
`;

const CenterMsg = styled.div`
  padding: 48px;
  text-align: center;
  color: #8a8a8a;
`;

const ErrorMsg = styled.div`
  color: #dc2626;
  margin-bottom: 12px;
  font-size: 0.9rem;
`;

// ── Modal ──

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

// ── Match Players sub-section ──

const SubSectionToggle = styled.button`
  background: none;
  border: none;
  font-size: 0.95rem;
  font-weight: 600;
  color: #1a1a1a;
  cursor: pointer;
  padding: 14px 0 0;
  display: block;
`;

const PlayersSection = styled.div`
  margin-top: 12px;
  padding: 16px;
  background: #f9f9f9;
  border-radius: 10px;
`;

const PlayerList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
`;

const PlayerRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 8px 12px;
  flex-wrap: wrap;
`;

const PlayerName = styled.span`
  font-weight: 600;
  font-size: 0.85rem;
  color: #333;
  min-width: 80px;
`;

const MiniToggle = styled.button<{ $on: boolean }>`
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  border: none;
  cursor: pointer;
  background: ${({ $on }) => ($on ? '#dcfce7' : '#f3f4f6')};
  color: ${({ $on }) => ($on ? '#16a34a' : '#6b7280')};
`;

const MiniField = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

const MiniLabel = styled.span`
  font-size: 0.75rem;
  color: #8a8a8a;
`;

const MiniInput = styled.input`
  width: 48px;
  border: 1px solid #d0d0d0;
  border-radius: 6px;
  padding: 4px 6px;
  font-size: 0.82rem;
  text-align: center;
  outline: none;
  &:focus { border-color: #e63946; }
`;

const RemoveBtn = styled.button`
  background: none;
  border: none;
  color: #dc2626;
  font-weight: 700;
  font-size: 0.85rem;
  cursor: pointer;
  margin-left: auto;
  &:hover { opacity: 0.7; }
`;
