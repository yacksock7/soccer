import { Routes, Route } from 'react-router-dom';
import PublicLayout from '@/components/layout/PublicLayout';
import AdminLayout from '@/components/layout/AdminLayout';
import RequireAuth from '@/components/admin/RequireAuth';
import HomePage from '@/pages/public/HomePage';
import AboutPage from '@/pages/public/AboutPage';
import SquadPage from '@/pages/public/SquadPage';
import SchedulePage from '@/pages/public/SchedulePage';
import GalleryPage from '@/pages/public/GalleryPage';
import NoticesPage, { NoticeDetailPage } from '@/pages/public/NoticesPage';
import JoinPage from '@/pages/public/JoinPage';
import LoginPage from '@/pages/admin/LoginPage';
import DashboardPage from '@/pages/admin/DashboardPage';
import PlayersPage from '@/pages/admin/PlayersPage';
import MatchesPage from '@/pages/admin/MatchesPage';
import AdminGalleryPage from '@/pages/admin/GalleryPage';
import StaffPage from '@/pages/admin/StaffPage';
import AchievementsPage from '@/pages/admin/AchievementsPage';
import StandingsPage from '@/pages/admin/StandingsPage';
import AdminNoticesPage from '@/pages/admin/NoticesPage';
import ApplicationsPage from '@/pages/admin/ApplicationsPage';
import SettingsPage from '@/pages/admin/SettingsPage';

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/squad" element={<SquadPage />} />
        <Route path="/schedule" element={<SchedulePage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/notices" element={<NoticesPage />} />
        <Route path="/notices/:id" element={<NoticeDetailPage />} />
        <Route path="/join" element={<JoinPage />} />
      </Route>

      {/* Admin routes */}
      <Route path="/admin/login" element={<LoginPage />} />
      <Route
        path="/admin"
        element={
          <RequireAuth>
            <AdminLayout />
          </RequireAuth>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="players" element={<PlayersPage />} />
        <Route path="matches" element={<MatchesPage />} />
        <Route path="gallery" element={<AdminGalleryPage />} />
        <Route path="staff" element={<StaffPage />} />
        <Route path="achievements" element={<AchievementsPage />} />
        <Route path="standings" element={<StandingsPage />} />
        <Route path="notices" element={<AdminNoticesPage />} />
        <Route path="applications" element={<ApplicationsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  );
}
