import { useState, useEffect, useCallback } from 'react';
import styled from 'styled-components';
import { getStandings, saveStandings } from '@/api/admin';
import type { Standing } from '@/api/admin';

interface StandingRow {
  key: string; // client-side key for React
  id?: number;
  rank: number;
  teamName: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
  isOurTeam: boolean;
}

let keyCounter = 0;
function nextKey() {
  return `row-${++keyCounter}`;
}

function standingToRow(s: Standing): StandingRow {
  return {
    key: nextKey(),
    id: s.id,
    rank: s.rank,
    teamName: s.teamName,
    played: s.played,
    won: s.won,
    drawn: s.drawn,
    lost: s.lost,
    goalsFor: s.goalsFor,
    goalsAgainst: s.goalsAgainst,
    points: s.points,
    isOurTeam: s.isOurTeam,
  };
}

function emptyRow(rank: number): StandingRow {
  return {
    key: nextKey(),
    rank,
    teamName: '',
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    points: 0,
    isOurTeam: false,
  };
}

export default function StandingsPage() {
  const currentYear = new Date().getFullYear().toString();
  const [season, setSeason] = useState(currentYear);
  const [leagueName, setLeagueName] = useState('');
  const [rows, setRows] = useState<StandingRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchData = useCallback(async () => {
    if (!season) return;
    try {
      setLoading(true);
      setError('');
      const data = await getStandings(season);
      if (data.length > 0) {
        setLeagueName(data[0].leagueName || '');
        setRows(data.sort((a, b) => a.rank - b.rank).map(standingToRow));
      } else {
        setRows([]);
      }
    } catch {
      setError('순위 데이터를 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, [season]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const updateRow = (key: string, field: keyof StandingRow, value: string | number | boolean) => {
    setRows((prev) =>
      prev.map((r) => (r.key === key ? { ...r, [field]: value } : r))
    );
  };

  const addRow = () => {
    setRows((prev) => [...prev, emptyRow(prev.length + 1)]);
  };

  const removeRow = (key: string) => {
    setRows((prev) => {
      const filtered = prev.filter((r) => r.key !== key);
      return filtered.map((r, i) => ({ ...r, rank: i + 1 }));
    });
  };

  const handleSave = async () => {
    if (!season || !leagueName.trim()) {
      setError('시즌과 리그명을 입력해주세요.');
      return;
    }
    if (rows.length === 0) {
      setError('순위 데이터가 없습니다.');
      return;
    }
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const payload = rows.map((r) => ({
        id: r.id,
        season,
        leagueName,
        teamName: r.teamName,
        played: r.played,
        won: r.won,
        drawn: r.drawn,
        lost: r.lost,
        goalsFor: r.goalsFor,
        goalsAgainst: r.goalsAgainst,
        points: r.points,
        rank: r.rank,
        isOurTeam: r.isOurTeam,
      }));
      await saveStandings(payload);
      setSuccess('저장되었습니다.');
      setTimeout(() => setSuccess(''), 3000);
      await fetchData();
    } catch {
      setError('저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Header>
        <Title>순위 관리</Title>
      </Header>

      {error && <ErrorBanner>{error}<CloseBtn onClick={() => setError('')}>x</CloseBtn></ErrorBanner>}
      {success && <SuccessBanner>{success}</SuccessBanner>}

      <FilterRow>
        <FilterGroup>
          <FilterLabel>시즌</FilterLabel>
          <FilterInput
            value={season}
            onChange={(e) => setSeason(e.target.value)}
            placeholder="2026"
            style={{ width: 100 }}
          />
        </FilterGroup>
        <FilterGroup>
          <FilterLabel>리그명</FilterLabel>
          <FilterInput
            value={leagueName}
            onChange={(e) => setLeagueName(e.target.value)}
            placeholder="리그명을 입력하세요"
            style={{ width: 240 }}
          />
        </FilterGroup>
      </FilterRow>

      {loading ? (
        <LoadingText>불러오는 중...</LoadingText>
      ) : (
        <TableCard>
          <TableWrapper>
            <Table>
              <thead>
                <tr>
                  <Th style={{ width: 50 }}>순위</Th>
                  <Th style={{ width: 160 }}>팀명</Th>
                  <Th style={{ width: 50 }}>경기</Th>
                  <Th style={{ width: 50 }}>승</Th>
                  <Th style={{ width: 50 }}>무</Th>
                  <Th style={{ width: 50 }}>패</Th>
                  <Th style={{ width: 55 }}>득점</Th>
                  <Th style={{ width: 55 }}>실점</Th>
                  <Th style={{ width: 55 }}>승점</Th>
                  <Th style={{ width: 70 }}>우리팀</Th>
                  <Th style={{ width: 40 }} />
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <EmptyTd colSpan={11}>데이터가 없습니다. 행을 추가하세요.</EmptyTd>
                  </tr>
                ) : (
                  rows.map((row) => (
                    <Tr key={row.key} $highlight={row.isOurTeam}>
                      <Td>
                        <SmallInput
                          type="number"
                          value={row.rank}
                          onChange={(e) => updateRow(row.key, 'rank', Number(e.target.value))}
                          min={1}
                        />
                      </Td>
                      <Td>
                        <TextInput
                          value={row.teamName}
                          onChange={(e) => updateRow(row.key, 'teamName', e.target.value)}
                          placeholder="팀명"
                        />
                      </Td>
                      <Td>
                        <SmallInput
                          type="number"
                          value={row.played}
                          onChange={(e) => updateRow(row.key, 'played', Number(e.target.value))}
                          min={0}
                        />
                      </Td>
                      <Td>
                        <SmallInput
                          type="number"
                          value={row.won}
                          onChange={(e) => updateRow(row.key, 'won', Number(e.target.value))}
                          min={0}
                        />
                      </Td>
                      <Td>
                        <SmallInput
                          type="number"
                          value={row.drawn}
                          onChange={(e) => updateRow(row.key, 'drawn', Number(e.target.value))}
                          min={0}
                        />
                      </Td>
                      <Td>
                        <SmallInput
                          type="number"
                          value={row.lost}
                          onChange={(e) => updateRow(row.key, 'lost', Number(e.target.value))}
                          min={0}
                        />
                      </Td>
                      <Td>
                        <SmallInput
                          type="number"
                          value={row.goalsFor}
                          onChange={(e) => updateRow(row.key, 'goalsFor', Number(e.target.value))}
                          min={0}
                        />
                      </Td>
                      <Td>
                        <SmallInput
                          type="number"
                          value={row.goalsAgainst}
                          onChange={(e) => updateRow(row.key, 'goalsAgainst', Number(e.target.value))}
                          min={0}
                        />
                      </Td>
                      <Td>
                        <SmallInput
                          type="number"
                          value={row.points}
                          onChange={(e) => updateRow(row.key, 'points', Number(e.target.value))}
                          min={0}
                        />
                      </Td>
                      <Td style={{ textAlign: 'center' }}>
                        <Checkbox
                          type="checkbox"
                          checked={row.isOurTeam}
                          onChange={(e) => updateRow(row.key, 'isOurTeam', e.target.checked)}
                        />
                      </Td>
                      <Td style={{ textAlign: 'center' }}>
                        <RemoveBtn onClick={() => removeRow(row.key)}>X</RemoveBtn>
                      </Td>
                    </Tr>
                  ))
                )}
              </tbody>
            </Table>
          </TableWrapper>

          <TableFooter>
            <GhostButton onClick={addRow}>행 추가</GhostButton>
            <PrimaryButton onClick={handleSave} disabled={saving}>
              {saving ? '저장 중...' : '저장'}
            </PrimaryButton>
          </TableFooter>
        </TableCard>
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

const SuccessBanner = styled.div`
  background: #f0fdf4;
  color: #16a34a;
  border: 1px solid #bbf7d0;
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 16px;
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

const FilterRow = styled.div`
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  flex-wrap: wrap;
`;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const FilterLabel = styled.label`
  font-size: 0.85rem;
  font-weight: 600;
  color: #333;
`;

const FilterInput = styled.input`
  border: 1px solid #d0d0d0;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 0.9rem;
  outline: none;
  transition: border-color 0.2s;

  &:focus { border-color: #e63946; }
`;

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
  min-width: 800px;
`;

const Th = styled.th`
  background: #f9f9f9;
  padding: 12px 8px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #666;
  text-align: center;
  border-bottom: 1px solid #e0e0e0;
  white-space: nowrap;
`;

const Tr = styled.tr<{ $highlight?: boolean }>`
  background: ${({ $highlight }) => ($highlight ? '#fef2f2' : 'transparent')};
  border-bottom: 1px solid #f0f0f0;

  &:last-child { border-bottom: none; }
`;

const Td = styled.td`
  padding: 6px 4px;
  vertical-align: middle;
`;

const EmptyTd = styled.td`
  padding: 40px;
  text-align: center;
  color: #b0b0b0;
  font-size: 0.9rem;
`;

const SmallInput = styled.input`
  width: 100%;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  padding: 6px 8px;
  font-size: 0.85rem;
  text-align: center;
  outline: none;

  &:focus { border-color: #e63946; }

  /* hide number spinners */
  -moz-appearance: textfield;
  &::-webkit-outer-spin-button,
  &::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
`;

const TextInput = styled.input`
  width: 100%;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  padding: 6px 8px;
  font-size: 0.85rem;
  outline: none;

  &:focus { border-color: #e63946; }
`;

const Checkbox = styled.input`
  width: 18px;
  height: 18px;
  cursor: pointer;
  accent-color: #e63946;
`;

const RemoveBtn = styled.button`
  background: none;
  border: none;
  color: #dc2626;
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;

  &:hover { background: #fef2f2; }
`;

const TableFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-top: 1px solid #e0e0e0;
`;
