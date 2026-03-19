import { api } from './auth';
import type { TeamInfo, Staff, Achievement, Player, Match, Notice, PageResponse } from './public';

// ── Additional Types ──

export interface MatchPlayer {
  id?: number;
  playerId: number;
  playerName?: string;
  goals: number;
  assists: number;
  isStarter: boolean;
}

export interface MatchDetail extends Match {
  matchPlayers: MatchPlayer[];
}

export interface Gallery {
  id: number;
  title: string;
  description: string;
  category: 'MATCH' | 'TRAINING' | 'EVENT';
  matchId: number | null;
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

export interface Application {
  id: number;
  name: string;
  phone: string;
  position: 'GK' | 'DF' | 'MF' | 'FW';
  introduction: string;
  status: 'RECEIVED' | 'REVIEWING' | 'ACCEPTED' | 'REJECTED';
  createdAt: string;
  updatedAt: string;
}

export interface AdminUser {
  id: number;
  username: string;
  name: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'EDITOR';
  mustChangePassword: boolean;
  createdAt: string;
}

// ── Team ──

export async function updateTeam(data: Partial<TeamInfo>): Promise<TeamInfo> {
  const { data: result } = await api.put<TeamInfo>('/admin/team', data);
  return result;
}

// ── Players ──

export async function createPlayer(data: FormData): Promise<Player> {
  const { data: result } = await api.post<Player>('/admin/players', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return result;
}

export async function updatePlayer(id: number, data: FormData): Promise<Player> {
  const { data: result } = await api.put<Player>(`/admin/players/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return result;
}

export async function deletePlayer(id: number): Promise<void> {
  await api.delete(`/admin/players/${id}`);
}

// ── Staff ──

export async function createStaff(data: FormData): Promise<Staff> {
  const { data: result } = await api.post<Staff>('/admin/staff', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return result;
}

export async function updateStaff(id: number, data: FormData): Promise<Staff> {
  const { data: result } = await api.put<Staff>(`/admin/staff/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return result;
}

export async function deleteStaff(id: number): Promise<void> {
  await api.delete(`/admin/staff/${id}`);
}

// ── Achievements ──

export async function createAchievement(data: Omit<Achievement, 'id'>): Promise<Achievement> {
  const { data: result } = await api.post<Achievement>('/admin/achievements', data);
  return result;
}

export async function updateAchievement(id: number, data: Partial<Achievement>): Promise<Achievement> {
  const { data: result } = await api.put<Achievement>(`/admin/achievements/${id}`, data);
  return result;
}

export async function deleteAchievement(id: number): Promise<void> {
  await api.delete(`/admin/achievements/${id}`);
}

// ── Matches ──

export async function createMatch(data: Partial<Match>): Promise<Match> {
  const { data: result } = await api.post<Match>('/admin/matches', data);
  return result;
}

export async function updateMatch(id: number, data: Partial<Match>): Promise<Match> {
  const { data: result } = await api.put<Match>(`/admin/matches/${id}`, data);
  return result;
}

export async function deleteMatch(id: number): Promise<void> {
  await api.delete(`/admin/matches/${id}`);
}

export async function getMatchDetail(id: number): Promise<MatchDetail> {
  const { data } = await api.get<MatchDetail>(`/matches/${id}`);
  return data;
}

export async function saveMatchPlayers(matchId: number, players: MatchPlayer[]): Promise<void> {
  await api.post(`/admin/matches/${matchId}/players`, players);
}

// ── Standings ──

export async function getStandings(season?: string): Promise<Standing[]> {
  const params: Record<string, string> = {};
  if (season) params.season = season;
  const { data } = await api.get<Standing[]>('/standings', { params });
  return data;
}

export async function saveStandings(standings: Partial<Standing>[]): Promise<void> {
  await api.post('/admin/standings', standings);
}

// ── Notices ──

export async function createNotice(data: Partial<Notice>): Promise<Notice> {
  const { data: result } = await api.post<Notice>('/admin/notices', data);
  return result;
}

export async function updateNotice(id: number, data: Partial<Notice>): Promise<Notice> {
  const { data: result } = await api.put<Notice>(`/admin/notices/${id}`, data);
  return result;
}

export async function deleteNotice(id: number): Promise<void> {
  await api.delete(`/admin/notices/${id}`);
}

// ── Gallery ──

export async function getGalleries(category?: string): Promise<PageResponse<Gallery>> {
  const params: Record<string, string> = { size: '20' };
  if (category) params.category = category;
  const { data } = await api.get<PageResponse<Gallery>>('/gallery', { params });
  return data;
}

export async function getGalleryDetail(id: number): Promise<Gallery> {
  const { data } = await api.get<Gallery>(`/gallery/${id}`);
  return data;
}

export async function createGallery(data: Partial<Gallery>): Promise<Gallery> {
  const { data: result } = await api.post<Gallery>('/admin/gallery', data);
  return result;
}

export async function updateGallery(id: number, data: Partial<Gallery>): Promise<Gallery> {
  const { data: result } = await api.put<Gallery>(`/admin/gallery/${id}`, data);
  return result;
}

export async function deleteGallery(id: number): Promise<void> {
  await api.delete(`/admin/gallery/${id}`);
}

export async function uploadGalleryPhotos(galleryId: number, files: FormData): Promise<GalleryImage[]> {
  const { data } = await api.post<GalleryImage[]>(`/admin/gallery/${galleryId}/photos`, files, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function deleteGalleryPhoto(galleryId: number, photoId: number): Promise<void> {
  await api.delete(`/admin/gallery/${galleryId}/photos/${photoId}`);
}

// ── Applications ──

export async function getApplications(status?: string): Promise<PageResponse<Application>> {
  const params: Record<string, string> = { size: '20', sort: 'createdAt,desc' };
  if (status) params.status = status;
  const { data } = await api.get<PageResponse<Application>>('/admin/applications', { params });
  return data;
}

export async function getApplication(id: number): Promise<Application> {
  const { data } = await api.get<Application>(`/admin/applications/${id}`);
  return data;
}

export async function updateApplicationStatus(id: number, status: Application['status']): Promise<Application> {
  const { data } = await api.put<Application>(`/admin/applications/${id}`, { status });
  return data;
}

// ── File Upload ──

export async function uploadFile(file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post<{ url: string }>('/admin/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

// ── Admin Users (Settings) ──

export async function getAdminUsers(): Promise<AdminUser[]> {
  const { data } = await api.get<AdminUser[]>('/admin/users');
  return data;
}

export async function createAdminUser(data: { username: string; password: string; name: string; role: string }): Promise<AdminUser> {
  const { data: result } = await api.post<AdminUser>('/admin/users', data);
  return result;
}

export async function deleteAdminUser(id: number): Promise<void> {
  await api.delete(`/admin/users/${id}`);
}
