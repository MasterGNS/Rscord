import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "./stores/authStore";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import MainLayout from "./pages/MainLayout";
import DMPage from "./pages/DMPage";
import NewDMPage from "./pages/NewDMPage";
import SettingsPage from "./pages/SettingsPage";
import GuildInviteAccept from "./pages/GuildInviteAccept";
import "./styles/global.css";

function App() {
  const { isAuthenticated } = useAuthStore();

  return (
    <BrowserRouter>
      <Routes>
        {isAuthenticated ? (
          <>
            <Route path="/" element={<MainLayout />} />
            <Route
              path="/guilds/:guildId/:channelId?"
              element={<MainLayout />}
            />
            <Route path="/dms" element={<DMPage />} />
            <Route path="/dms/:dmId" element={<DMPage />} />
            <Route path="/dms/new" element={<NewDMPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/guild-invite/:code" element={<GuildInviteAccept />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        ) : (
          <>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/guild-invite/:code" element={<GuildInviteAccept />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </>
        )}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
