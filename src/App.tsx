import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import DoctorPage from "./pages/public/DoctorPage";
import AboutPage from "./pages/public/AboutPage";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import QueuePage from "./pages/public/QueuePage";
import BookingPage from "./pages/public/BookingPage";
import AssistantPage from "./pages/assistant/AssistantPage";
import SmsOutboxPage from "./pages/assistant/SmsOutboxPage";
import RequireAuth from "./components/RequireAuth";
import PageShell from "./components/ui/PageShell";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Doctor public page */}
        <Route path="/" element={<DoctorPage />} />

        {/* About page */}
        <Route path="/about" element={<AboutPage />} />

        {/* Demo hub */}
        <Route path="/demo" element={<HomePage />} />

        {/* Staff sign-in */}
        <Route path="/login" element={<LoginPage />} />

        {/* Public live queue */}
        <Route path="/q/:sessionId" element={<QueuePage />} />

        {/* Booking */}
        <Route path="/book/:chamberId" element={<BookingPage />} />

        {/* Assistant: queue management (requires auth) */}
        <Route
          path="/assistant/:sessionId"
          element={
            <RequireAuth>
              <AssistantPage />
            </RequireAuth>
          }
        />

        {/* Demo SMS outbox panel (requires auth) */}
        <Route
          path="/demo/sms/:sessionId"
          element={
            <RequireAuth>
              <SmsOutboxPage />
            </RequireAuth>
          }
        />

        <Route
          path="*"
          element={
            <PageShell>
              <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 px-4 text-center animate-fade-in">
                <p className="text-h1 font-bold text-ink-700">Page not found</p>
                <Link
                  to="/"
                  className="text-brand-600 hover:text-brand-800 underline underline-offset-2 text-small font-medium"
                >
                  Go to home page
                </Link>
              </div>
            </PageShell>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
