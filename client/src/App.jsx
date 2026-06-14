import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PlayerProvider } from './context/PlayerContext';
import AppShell from './components/layout/AppShell';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import ExplorePage from './pages/ExplorePage';
import LibraryPage from './pages/LibraryPage';
import UploadPage from './pages/UploadPage';
import RoomsPage from './pages/RoomsPage';
import CreateRoomPage from './pages/CreateRoomPage';
import RoomPage from './pages/RoomPage';
import ProfilePage from './pages/ProfilePage';
import AvatarEditorPage from './pages/AvatarEditorPage';

function RequireAuth({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login"    element={user ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/register" element={user ? <Navigate to="/" replace /> : <RegisterPage />} />

      <Route path="/" element={<RequireAuth><AppShell /></RequireAuth>}>
        <Route index        element={<HomePage />} />
        <Route path="explore"      element={<ExplorePage />} />
        <Route path="library"      element={<LibraryPage />} />
        <Route path="library/upload" element={<UploadPage />} />
        <Route path="rooms"        element={<RoomsPage />} />
        <Route path="rooms/new"    element={<CreateRoomPage />} />
        <Route path="rooms/:id"    element={<RoomPage />} />
        <Route path="profile"      element={<ProfilePage />} />
        <Route path="profile/:id"  element={<ProfilePage />} />
        <Route path="avatar/edit"  element={<AvatarEditorPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <PlayerProvider>
        <AppRoutes />
      </PlayerProvider>
    </AuthProvider>
  );
}
