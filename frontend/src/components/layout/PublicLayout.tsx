import { Outlet } from 'react-router-dom';
import styled from 'styled-components';
import Navigation from './Navigation';
import Footer from './Footer';
import ThemeSettings from '@/components/ThemeSettings';

export default function PublicLayout() {
  return (
    <Wrapper>
      <Navigation />
      <Main>
        <Outlet />
      </Main>
      <Footer />
      <ThemeSettings />
    </Wrapper>
  );
}

const Wrapper = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
`;

const Main = styled.main`
  flex: 1;
`;
