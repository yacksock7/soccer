import { useState, FormEvent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '@/context/AuthContext';
import { changePassword } from '@/api/auth';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/admin';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Password change state
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwLoading, setPwLoading] = useState(false);

  if (isAuthenticated && !showPasswordChange) {
    navigate(from, { replace: true });
    return null;
  }

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('아이디와 비밀번호를 입력하세요.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const result = await login(username, password);
      if (result.mustChangePassword) {
        setCurrentPw(password);
        setShowPasswordChange(true);
      } else {
        navigate(from, { replace: true });
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.error;
      setError(msg || '로그인에 실패했습니다. 아이디와 비밀번호를 확인하세요.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setPwError('');

    if (newPw.length < 8) {
      setPwError('새 비밀번호는 8자 이상이어야 합니다.');
      return;
    }
    if (newPw !== confirmPw) {
      setPwError('새 비밀번호가 일치하지 않습니다.');
      return;
    }
    if (newPw === currentPw) {
      setPwError('현재 비밀번호와 다른 비밀번호를 입력하세요.');
      return;
    }

    setPwLoading(true);
    try {
      await changePassword(currentPw, newPw);
      navigate(from, { replace: true });
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.error;
      setPwError(msg || '비밀번호 변경에 실패했습니다.');
    } finally {
      setPwLoading(false);
    }
  };

  if (showPasswordChange) {
    return (
      <Wrapper>
        <Card>
          <Logo>APOLLO FC</Logo>
          <Subtitle>비밀번호 변경</Subtitle>
          <Notice>보안을 위해 초기 비밀번호를 변경해야 합니다.</Notice>
          <Form onSubmit={handlePasswordChange}>
            <Input
              type="password"
              placeholder="새 비밀번호 (8자 이상)"
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              autoFocus
            />
            <Input
              type="password"
              placeholder="새 비밀번호 확인"
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
            />
            {pwError && <ErrorMsg>{pwError}</ErrorMsg>}
            <SubmitButton type="submit" disabled={pwLoading}>
              {pwLoading ? '변경 중...' : '비밀번호 변경'}
            </SubmitButton>
          </Form>
        </Card>
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <Card>
        <Logo>APOLLO FC</Logo>
        <Subtitle>관리자 로그인</Subtitle>
        <Form onSubmit={handleLogin}>
          <Input
            type="text"
            placeholder="아이디"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoFocus
          />
          <Input
            type="password"
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <ErrorMsg>{error}</ErrorMsg>}
          <SubmitButton type="submit" disabled={loading}>
            {loading ? '로그인 중...' : '로그인'}
          </SubmitButton>
        </Form>
      </Card>
    </Wrapper>
  );
}

const Wrapper = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #F5F5F5;
  padding: 24px;
`;

const Card = styled.div`
  background: #fff;
  border-radius: 16px;
  padding: 48px 40px;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
  text-align: center;

  @media (max-width: 640px) {
    padding: 36px 24px;
  }
`;

const Logo = styled.h1`
  font-family: 'Bebas Neue', sans-serif;
  font-size: 2rem;
  color: #E63946;
  letter-spacing: 3px;
  margin-bottom: 4px;
`;

const Subtitle = styled.p`
  font-size: 0.9rem;
  color: #8A8A8A;
  margin-bottom: 32px;
`;

const Notice = styled.p`
  font-size: 0.85rem;
  color: #E63946;
  background: #FFF0F0;
  border: 1px solid #FFD0D0;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 24px;
  line-height: 1.5;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Input = styled.input`
  padding: 12px 16px;
  border: 1px solid #E0E0E0;
  border-radius: 8px;
  font-size: 0.95rem;
  background: #FAFAFA;
  transition: border-color 0.2s;

  &:focus {
    outline: none;
    border-color: #E63946;
  }
`;

const ErrorMsg = styled.p`
  font-size: 0.85rem;
  color: #E63946;
  text-align: left;
`;

const SubmitButton = styled.button`
  margin-top: 8px;
  padding: 14px;
  background: #E63946;
  color: #fff;
  font-weight: 600;
  font-size: 1rem;
  border-radius: 8px;
  transition: background 0.2s;

  &:hover:not(:disabled) {
    background: #d32f3f;
  }

  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
`;
