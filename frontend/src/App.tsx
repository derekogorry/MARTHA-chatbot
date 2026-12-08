import { useCallback, useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import ChatPage from "./pages/ChatPage";
import AtalantaPage from "./pages/AtalantaPage";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import SplashScreen from "./components/brand/SplashScreen";
import { useAuth } from "./context/AuthContext";

// Long enough for the liquid animation to finish (last shape ends at about 2.4s).
const MIN_SPLASH_MS = 2700;

export default function App() {
  const { loading } = useAuth(); // true while we ask the server "am I signed in?"
  const [minElapsed, setMinElapsed] = useState(false);
  const [splashGone, setSplashGone] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMinElapsed(true), MIN_SPLASH_MS);
    return () => clearTimeout(t);
  }, []);

  const handleDone = useCallback(() => setSplashGone(true), []);

  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/atalanta" element={<AtalantaPage />} />
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <ChatPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* covers everything until the minimum time has passed AND the login check is done */}
      {!splashGone && (
        <SplashScreen leaving={minElapsed && !loading} onDone={handleDone} />
      )}
    </>
  );
}
