import { useState, useEffect, useCallback } from 'react';
import styled from 'styled-components';
import {
  getApplications,
  getApplication,
  updateApplicationStatus,
  type Application,
} from '@/api/admin';

type StatusFilter = Application['status'] | '';

const STATUS_TABS: { label: string; value: StatusFilter }[] = [
  { label: '전체', value: '' },
  { label: '접수', value: 'RECEIVED' },
  { label: '검토중', value: 'REVIEWING' },
  { label: '합격', value: 'ACCEPTED' },
  { label: '불합격', value: 'REJECTED' },
];

const STATUS_COLOR: Record<Application['status'], string> = {
  RECEIVED: '#2563EB',
  REVIEWING: '#F59E0B',
  ACCEPTED: '#16A34A',
  REJECTED: '#DC2626',
};

const STATUS_LABEL: Record<Application['status'], string> = {
  RECEIVED: '접수',
  REVIEWING: '검토중',
  ACCEPTED: '합격',
  REJECTED: '불합격',
};

const POSITION_LABEL: Record<Application['position'], string> = {
  GK: 'GK',
  DF: 'DF',
  MF: 'MF',
  FW: 'FW',
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('');
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getApplications(filter || undefined);
      setApplications(res.content);
    } catch {
      setError('지원서 목록을 불러올 수 없습니다.');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const openDetail = async (id: number) => {
    setDetailLoading(true);
    try {
      const app = await getApplication(id);
      setSelectedApp(app);
    } catch {
      alert('지원서 상세 정보를 불러올 수 없습니다.');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleStatusChange = async (id: number, status: Application['status']) => {
    setUpdating(true);
    try {
      const updated = await updateApplicationStatus(id, status);
      setSelectedApp(updated);
      setApplications((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: updated.status, updatedAt: updated.updatedAt } : a)),
      );
    } catch {
      alert('상태 변경에 실패했습니다.');
    } finally {
      setUpdating(false);
    }
  };

  const getNextStatuses = (current: Application['status']): Application['status'][] => {
    switch (current) {
      case 'RECEIVED':
        return ['REVIEWING'];
      case 'REVIEWING':
        return ['ACCEPTED', 'REJECTED'];
      case 'ACCEPTED':
      case 'REJECTED':
        return [];
    }
  };

  return (
    <div>
      <Header>
        <Title>지원서 관리</Title>
      </Header>

      <FilterRow>
        {STATUS_TABS.map((tab) => (
          <FilterTab
            key={tab.value}
            $active={filter === tab.value}
            onClick={() => setFilter(tab.value)}
          >
            {tab.label}
          </FilterTab>
        ))}
      </FilterRow>

      <Card>
        {loading ? (
          <EmptyState>불러오는 중...</EmptyState>
        ) : error ? (
          <EmptyState>{error}</EmptyState>
        ) : applications.length === 0 ? (
          <EmptyState>지원서가 없습니다.</EmptyState>
        ) : (
          <TableWrapper>
            <Table>
              <thead>
                <tr>
                  <Th>이름</Th>
                  <Th>연락처</Th>
                  <Th>희망 포지션</Th>
                  <Th>상태</Th>
                  <Th>지원일</Th>
                  <Th>관리</Th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <Tr key={app.id} onClick={() => openDetail(app.id)}>
                    <Td>{app.name}</Td>
                    <Td>{app.phone}</Td>
                    <Td>
                      <PositionBadge>{POSITION_LABEL[app.position]}</PositionBadge>
                    </Td>
                    <Td>
                      <StatusBadge $color={STATUS_COLOR[app.status]}>
                        {STATUS_LABEL[app.status]}
                      </StatusBadge>
                    </Td>
                    <Td>{formatDate(app.createdAt)}</Td>
                    <Td>
                      <DetailButton
                        onClick={(e) => {
                          e.stopPropagation();
                          openDetail(app.id);
                        }}
                      >
                        상세
                      </DetailButton>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </TableWrapper>
        )}
      </Card>

      {/* Detail Modal */}
      {(selectedApp || detailLoading) && (
        <Overlay onClick={() => !detailLoading && setSelectedApp(null)}>
          <Modal onClick={(e) => e.stopPropagation()}>
            {detailLoading ? (
              <EmptyState>불러오는 중...</EmptyState>
            ) : selectedApp ? (
              <>
                <ModalHeader>
                  <ModalTitle>지원서 상세</ModalTitle>
                  <CloseButton onClick={() => setSelectedApp(null)}>&times;</CloseButton>
                </ModalHeader>

                <DetailGrid>
                  <DetailLabel>이름</DetailLabel>
                  <DetailValue>{selectedApp.name}</DetailValue>

                  <DetailLabel>연락처</DetailLabel>
                  <DetailValue>{selectedApp.phone}</DetailValue>

                  <DetailLabel>희망 포지션</DetailLabel>
                  <DetailValue>
                    <PositionBadge>{POSITION_LABEL[selectedApp.position]}</PositionBadge>
                  </DetailValue>

                  <DetailLabel>상태</DetailLabel>
                  <DetailValue>
                    <StatusBadge $color={STATUS_COLOR[selectedApp.status]}>
                      {STATUS_LABEL[selectedApp.status]}
                    </StatusBadge>
                  </DetailValue>

                  <DetailLabel>지원일</DetailLabel>
                  <DetailValue>{formatDate(selectedApp.createdAt)}</DetailValue>

                  <DetailLabel>최종 수정일</DetailLabel>
                  <DetailValue>{formatDate(selectedApp.updatedAt)}</DetailValue>
                </DetailGrid>

                <IntroSection>
                  <DetailLabel>자기소개</DetailLabel>
                  <IntroText>{selectedApp.introduction}</IntroText>
                </IntroSection>

                {getNextStatuses(selectedApp.status).length > 0 && (
                  <ActionRow>
                    <ActionLabel>상태 변경:</ActionLabel>
                    {getNextStatuses(selectedApp.status).map((next) => (
                      <StatusActionButton
                        key={next}
                        $color={STATUS_COLOR[next]}
                        disabled={updating}
                        onClick={() => handleStatusChange(selectedApp.id, next)}
                      >
                        {updating ? '처리중...' : STATUS_LABEL[next]}
                      </StatusActionButton>
                    ))}
                  </ActionRow>
                )}
              </>
            ) : null}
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

const FilterRow = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
  flex-wrap: wrap;
`;

const FilterTab = styled.button<{ $active: boolean }>`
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

const Tr = styled.tr`
  cursor: pointer;
  transition: background 0.15s;

  &:hover {
    background: #fafafa;
  }
`;

const Td = styled.td`
  padding: 14px;
  font-size: 0.88rem;
  color: #333;
  border-bottom: 1px solid #f0f0f0;
  white-space: nowrap;
`;

const PositionBadge = styled.span`
  display: inline-block;
  padding: 3px 10px;
  border-radius: 6px;
  font-size: 0.78rem;
  font-weight: 600;
  background: #f0f0f0;
  color: #333;
`;

const StatusBadge = styled.span<{ $color: string }>`
  display: inline-block;
  padding: 3px 10px;
  border-radius: 6px;
  font-size: 0.78rem;
  font-weight: 600;
  background: ${({ $color }) => `${$color}14`};
  color: ${({ $color }) => $color};
`;

const DetailButton = styled.button`
  padding: 5px 14px;
  border-radius: 6px;
  border: 1px solid #e0e0e0;
  background: #fff;
  color: #555;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    border-color: #e63946;
    color: #e63946;
  }
`;

const EmptyState = styled.p`
  text-align: center;
  color: #b0b0b0;
  font-size: 0.9rem;
  padding: 32px 0;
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

const DetailGrid = styled.div`
  display: grid;
  grid-template-columns: 100px 1fr;
  gap: 12px 16px;
  align-items: center;
  margin-bottom: 20px;
`;

const DetailLabel = styled.span`
  font-size: 0.82rem;
  font-weight: 600;
  color: #8a8a8a;
`;

const DetailValue = styled.span`
  font-size: 0.9rem;
  color: #333;
`;

const IntroSection = styled.div`
  margin-bottom: 24px;
`;

const IntroText = styled.div`
  margin-top: 8px;
  padding: 14px;
  background: #f9f9f9;
  border-radius: 8px;
  font-size: 0.88rem;
  color: #333;
  line-height: 1.6;
  white-space: pre-wrap;
`;

const ActionRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
`;

const ActionLabel = styled.span`
  font-size: 0.85rem;
  font-weight: 600;
  color: #555;
`;

const StatusActionButton = styled.button<{ $color: string }>`
  padding: 8px 20px;
  border-radius: 8px;
  border: none;
  background: ${({ $color }) => $color};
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
