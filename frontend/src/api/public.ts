import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// ── Types ──

export interface TeamInfo {
  id: number;
  teamName: string;
  slogan: string;
  foundedYear: number;
  description: string;
  logoUrl: string;
  homeGround: string;
  contactEmail: string;
  snsLinks: Record<string, string>;
}

export interface Staff {
  id: number;
  name: string;
  role: string;
  profileImage: string;
  bio: string;
  sortOrder: number;
}

export interface Achievement {
  id: number;
  title: string;
  description: string;
  achievedDate: string;
}

export interface Player {
  id: number;
  name: string;
  backNumber: number;
  position: 'GK' | 'DF' | 'MF' | 'FW';
  profileImage: string;
  birthDate: string;
  height: number;
  weight: number;
  bio: string;
  isActive: boolean;
  joinedAt: string;
}

export interface Match {
  id: number;
  opponent: string;
  matchDate: string;
  location: string;
  homeScore: number | null;
  awayScore: number | null;
  result: 'WIN' | 'DRAW' | 'LOSS' | null;
  matchType: 'LEAGUE' | 'FRIENDLY' | 'TOURNAMENT';
  summary: string;
  thumbnail: string;
}

export interface Notice {
  id: number;
  title: string;
  content: string;
  category: 'GENERAL' | 'RECRUIT' | 'EVENT' | 'SCHEDULE';
  isPinned: boolean;
  viewCount: number;
  createdAt: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}

export interface Standing {
  id: number;
  season: string;
  leagueName: string;
  teamName: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
  rank: number;
  isOurTeam: boolean;
}

export interface Gallery {
  id: number;
  title: string;
  description: string;
  category: 'MATCH' | 'TRAINING' | 'EVENT';
  thumbnailImageId: number | null;
  createdAt: string;
  images?: GalleryImage[];
}

export interface GalleryImage {
  id: number;
  galleryId: number;
  imageUrl: string;
  sortOrder: number;
}

export interface MatchDetail extends Match {
  matchPlayers?: {
    id: number;
    playerId: number;
    playerName: string;
    goals: number;
    assists: number;
    isStarter: boolean;
  }[];
}

export interface ApplicationRequest {
  name: string;
  phone: string;
  position: 'GK' | 'DF' | 'MF' | 'FW';
  introduction: string;
}

// ── API calls ──

export async function getTeamInfo(): Promise<TeamInfo> {
  const { data } = await api.get<TeamInfo>('/team');
  return data;
}

export async function getStaff(): Promise<Staff[]> {
  const { data } = await api.get<Staff[]>('/staff');
  return data;
}

export async function getAchievements(): Promise<Achievement[]> {
  const { data } = await api.get<Achievement[]>('/achievements');
  return data;
}

export async function getPlayers(position?: string): Promise<PageResponse<Player>> {
  const params: Record<string, string> = { size: '100' };
  if (position && position !== 'ALL') params.position = position;
  const { data } = await api.get<PageResponse<Player>>('/players', { params });
  return data;
}

export async function getPlayer(id: number): Promise<Player> {
  const { data } = await api.get<Player>(`/players/${id}`);
  return data;
}

export async function getMatches(filter?: 'upcoming' | 'past'): Promise<PageResponse<Match>> {
  const params: Record<string, string> = { size: '10' };
  if (filter) params.filter = filter;
  const { data } = await api.get<PageResponse<Match>>('/matches', { params });
  return data;
}

export async function getNotices(category?: string, page = 0, size = 10): Promise<PageResponse<Notice>> {
  const params: Record<string, string> = { size: String(size), page: String(page), sort: 'createdAt,desc' };
  if (category && category !== 'ALL') params.category = category;
  const { data } = await api.get<PageResponse<Notice>>('/notices', { params });
  return data;
}

export async function getNotice(id: number): Promise<Notice> {
  const { data } = await api.get<Notice>(`/notices/${id}`);
  return data;
}

export async function getMatchDetail(id: number): Promise<MatchDetail> {
  const { data } = await api.get<MatchDetail>(`/matches/${id}`);
  return data;
}

export async function getStandings(season?: string): Promise<Standing[]> {
  const params: Record<string, string> = {};
  if (season) params.season = season;
  const { data } = await api.get<Standing[]>('/standings', { params });
  return data;
}

export async function getGalleries(category?: string, page = 0): Promise<PageResponse<Gallery>> {
  const params: Record<string, string> = { size: '12', page: String(page) };
  if (category && category !== 'ALL') params.category = category;
  const { data } = await api.get<PageResponse<Gallery>>('/gallery', { params });
  return data;
}

export async function getGalleryDetail(id: number): Promise<Gallery> {
  const { data } = await api.get<Gallery>(`/gallery/${id}`);
  return data;
}

export async function submitApplication(req: ApplicationRequest): Promise<void> {
  await api.post('/applications', req);
}
