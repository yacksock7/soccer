export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  gold: string;
  text: string;
  textMuted: string;
  background: string;
  surface: string;
  border: string;
  headerSolid: string;
}

export interface ThemeFonts {
  headline: string;
  body: string;
  numeric: string;
}

export interface ThemeType {
  name: string;
  label: string;
  description: string;
  colors: ThemeColors;
  fonts: ThemeFonts;
}

export const eliteBlack: ThemeType = {
  name: 'elite-black',
  label: 'Elite Black',
  description: '강렬하고 프리미엄한 다크 테마',
  colors: {
    primary: '#0D0D0D',
    secondary: '#1A1A2E',
    accent: '#E63946',
    gold: '#FFD700',
    text: '#F1F1F1',
    textMuted: '#8A8A8A',
    background: '#0D0D0D',
    surface: '#1A1A2E',
    border: '#2A2A3E',
    headerSolid: 'rgba(13, 13, 13, 0.95)',
  },
  fonts: {
    headline: "'Bebas Neue', sans-serif",
    body: "'Inter', 'Noto Sans KR', sans-serif",
    numeric: "'Oswald', sans-serif",
  },
};

export const pitchGreen: ThemeType = {
  name: 'pitch-green',
  label: 'Pitch Green',
  description: '축구장의 생동감 넘치는 그린 테마',
  colors: {
    primary: '#FFFFFF',
    secondary: '#1B5E20',
    accent: '#76FF03',
    gold: '#FFD700',
    text: '#212121',
    textMuted: '#616161',
    background: '#F5F5F5',
    surface: '#FFFFFF',
    border: '#E0E0E0',
    headerSolid: 'rgba(27, 94, 32, 0.95)',
  },
  fonts: {
    headline: "'Montserrat', sans-serif",
    body: "'Noto Sans KR', sans-serif",
    numeric: "'Rajdhani', sans-serif",
  },
};

export const modernMinimal: ThemeType = {
  name: 'modern-minimal',
  label: 'Modern Minimal',
  description: '깔끔하고 세련된 미니멀 테마',
  colors: {
    primary: '#FAFAFA',
    secondary: '#111827',
    accent: '#2563EB',
    gold: '#FBBF24',
    text: '#1A1A1A',
    textMuted: '#6B6B6B',
    background: '#FAFAFA',
    surface: '#FFFFFF',
    border: '#E5E7EB',
    headerSolid: 'rgba(17, 24, 39, 0.95)',
  },
  fonts: {
    headline: "'Plus Jakarta Sans', sans-serif",
    body: "'Pretendard', sans-serif",
    numeric: "'Space Grotesk', sans-serif",
  },
};

export const themes = { 'elite-black': eliteBlack, 'pitch-green': pitchGreen, 'modern-minimal': modernMinimal } as const;
export type ThemeName = keyof typeof themes;
export const DEFAULT_THEME: ThemeName = 'elite-black';
