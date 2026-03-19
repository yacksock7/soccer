import { useState, FormEvent } from 'react';
import styled, { css } from 'styled-components';
import { useFadeInUp } from '@/hooks/useScrollAnimation';
import { submitApplication, ApplicationRequest } from '@/api/public';

const POSITIONS = [
  { key: 'GK', label: '골키퍼 (GK)' },
  { key: 'DF', label: '수비수 (DF)' },
  { key: 'MF', label: '미드필더 (MF)' },
  { key: 'FW', label: '공격수 (FW)' },
] as const;

export default function JoinPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [position, setPosition] = useState<ApplicationRequest['position'] | ''>('');
  const [introduction, setIntroduction] = useState('');

  const infoRef = useFadeInUp();
  const formRef = useFadeInUp();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) { setError('이름을 입력하세요.'); return; }
    if (!phone.trim()) { setError('연락처를 입력하세요.'); return; }
    if (!position) { setError('희망 포지션을 선택하세요.'); return; }

    setLoading(true);
    try {
      await submitApplication({ name: name.trim(), phone: phone.trim(), position, introduction: introduction.trim() });
      setSubmitted(true);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.error;
      setError(msg || '제출에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <PageWrapper>
        <SuccessSection>
          <SuccessIcon>&#10003;</SuccessIcon>
          <SuccessTitle>지원서가 접수되었습니다!</SuccessTitle>
          <SuccessText>
            입부 지원해 주셔서 감사합니다.<br />
            검토 후 연락드리겠습니다.
          </SuccessText>
        </SuccessSection>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <PageHero>
        <PageLabel>JOIN US</PageLabel>
        <PageTitle>입부 신청</PageTitle>
      </PageHero>

      <Section>
        <ContentGrid>
          {/* Info */}
          <InfoCard ref={infoRef}>
            <InfoTitle>APOLLO FC와 함께하세요</InfoTitle>
            <InfoList>
              <InfoItem>
                <InfoIcon>&#9917;</InfoIcon>
                <div>
                  <InfoItemTitle>대상</InfoItemTitle>
                  <InfoItemText>축구를 사랑하는 모든 분 (연령/실력 무관)</InfoItemText>
                </div>
              </InfoItem>
              <InfoItem>
                <InfoIcon>&#128197;</InfoIcon>
                <div>
                  <InfoItemTitle>활동</InfoItemTitle>
                  <InfoItemText>주 1~2회 정기 훈련 및 리그 참가</InfoItemText>
                </div>
              </InfoItem>
              <InfoItem>
                <InfoIcon>&#128205;</InfoIcon>
                <div>
                  <InfoItemTitle>장소</InfoItemTitle>
                  <InfoItemText>서울/경기 지역 풋살장 및 축구장</InfoItemText>
                </div>
              </InfoItem>
              <InfoItem>
                <InfoIcon>&#128172;</InfoIcon>
                <div>
                  <InfoItemTitle>문의</InfoItemTitle>
                  <InfoItemText>폼 제출 후 개별 연락 드립니다</InfoItemText>
                </div>
              </InfoItem>
            </InfoList>
          </InfoCard>

          {/* Form */}
          <FormCard ref={formRef}>
            <FormTitle>지원서 작성</FormTitle>
            <Form onSubmit={handleSubmit}>
              <FormGroup>
                <Label>이름 *</Label>
                <Input
                  type="text"
                  placeholder="홍길동"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </FormGroup>
              <FormGroup>
                <Label>연락처 *</Label>
                <Input
                  type="tel"
                  placeholder="010-1234-5678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </FormGroup>
              <FormGroup>
                <Label>희망 포지션 *</Label>
                <PositionGrid>
                  {POSITIONS.map((p) => (
                    <PositionButton
                      key={p.key}
                      type="button"
                      $active={position === p.key}
                      onClick={() => setPosition(p.key)}
                    >
                      {p.label}
                    </PositionButton>
                  ))}
                </PositionGrid>
              </FormGroup>
              <FormGroup>
                <Label>자기소개</Label>
                <Textarea
                  rows={4}
                  placeholder="축구 경력, 하고 싶은 말 등을 자유롭게 적어주세요."
                  value={introduction}
                  onChange={(e) => setIntroduction(e.target.value)}
                />
              </FormGroup>
              {error && <ErrorMsg>{error}</ErrorMsg>}
              <SubmitButton type="submit" disabled={loading}>
                {loading ? '제출 중...' : '지원서 제출'}
              </SubmitButton>
            </Form>
          </FormCard>
        </ContentGrid>
      </Section>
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

const ContentGrid = styled.div`
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 24px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

// ── Info ──

const InfoCard = styled.div`
  padding: 40px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 16px;
  height: fit-content;
`;

const InfoTitle = styled.h2`
  font-size: 1.3rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 28px;
`;

const InfoList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const InfoItem = styled.div`
  display: flex;
  gap: 16px;
  align-items: flex-start;
`;

const InfoIcon = styled.span`
  font-size: 1.4rem;
  flex-shrink: 0;
  margin-top: 2px;
`;

const InfoItemTitle = styled.h4`
  font-size: 0.9rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 2px;
`;

const InfoItemText = styled.p`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textMuted};
  line-height: 1.5;
`;

// ── Form ──

const FormCard = styled.div`
  padding: 40px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 16px;
`;

const FormTitle = styled.h2`
  font-size: 1.3rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 28px;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const FormGroup = styled.div``;

const Label = styled.label`
  display: block;
  font-size: 0.85rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 6px;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 16px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  font-size: 0.95rem;
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
  transition: border-color 0.2s;
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.accent};
  }
`;

const Textarea = styled.textarea`
  width: 100%;
  padding: 12px 16px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  font-size: 0.95rem;
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
  resize: vertical;
  transition: border-color 0.2s;
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.accent};
  }
`;

const PositionGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
`;

const PositionButton = styled.button<{ $active: boolean }>`
  padding: 10px;
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.textMuted};
  background: transparent;
  transition: all 0.2s;

  ${({ $active, theme }) =>
    $active &&
    css`
      border-color: ${theme.colors.accent};
      color: ${theme.colors.accent};
      background: ${theme.colors.accent}0D;
    `}

  &:hover {
    border-color: ${({ theme }) => theme.colors.accent};
  }
`;

const ErrorMsg = styled.p`
  font-size: 0.85rem;
  color: #E63946;
`;

const SubmitButton = styled.button`
  padding: 14px;
  background: ${({ theme }) => theme.colors.accent};
  color: #fff;
  font-weight: 600;
  font-size: 1rem;
  border-radius: 8px;
  transition: all 0.2s;
  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 4px 20px ${({ theme }) => theme.colors.accent}66;
  }
  &:disabled { opacity: 0.7; cursor: not-allowed; }
`;

// ── Success ──

const SuccessSection = styled.div`
  min-height: 80vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 24px;
`;

const SuccessIcon = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: #16A34A;
  color: #fff;
  font-size: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
`;

const SuccessTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 12px;
`;

const SuccessText = styled.p`
  font-size: 1rem;
  color: ${({ theme }) => theme.colors.textMuted};
  line-height: 1.6;
`;
