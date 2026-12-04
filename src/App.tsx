import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";
import DoctorPage from "./pages/public/DoctorPage";
import DemoTourPage from "./pages/DemoTourPage";
import ForDoctorsPage from "./pages/ForDoctorsPage";
import LoginPage from "./pages/LoginPage";
import QueuePage from "./pages/public/QueuePage";
import BookingPage from "./pages/public/BookingPage";
import AssistantSessionsPage from "./pages/assistant/AssistantSessionsPage";
import AssistantPage from "./pages/assistant/AssistantPage";
import SmsOutboxPage from "./pages/assistant/SmsOutboxPage";
import DemoStudioPage from "./pages/DemoStudioPage";
import PrescriptionPage from "./pages/doctor/PrescriptionPage";
import RequireAuth from "./components/RequireAuth";
import PageShell from "./components/ui/PageShell";
import ScrollToTop from "./components/layout/ScrollToTop";

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* Doctor public page */}
        <Route path="/" element={<DoctorPage />} />

        {/* Chamberly product landing page */}
        <Route path="/for-doctors" element={<ForDoctorsPage />} />

        {/* /about redirects to the about section on the home page */}
        <Route path="/about" element={<Navigate to="/#about" replace />} />

        {/* Judge tour / demo hub */}
        <Route path="/demo" element={<DemoTourPage />} />

        {/* Demo studio (optional sessionId) */}
        <Route
          path="/demo/studio/:sessionId"
          element={<DemoStudioPage />}
        />
        <Route
          path="/demo/studio"
          element={<DemoStudioPage />}
        />

        {/* Staff sign-in */}
        <Route path="/login" element={<LoginPage />} />

        {/* Public live queue */}
        <Route path="/q/:sessionId" element={<QueuePage />} />

        {/* Booking */}
        <Route path="/book/:chamberId" element={<BookingPage />} />

        {/* Assistant: sessions list (requires auth) */}
        <Route
          path="/assistant"
          element={
            <RequireAuth>
              <AssistantSessionsPage />
            </RequireAuth>
          }
        />

        {/* Assistant: queue management for a session (requires auth) */}
        <Route
          path="/assistant/:sessionId"
          element={
            <RequireAuth>
              <AssistantPage />
            </RequireAuth>
          }
        />

        {/* Prescription writing (requires auth) */}
        <Route
          path="/assistant/:sessionId/rx/:appointmentId"
          element={
            <RequireAuth>
              <PrescriptionPage />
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

        {/* Demo SMS outbox without sessionId — redirect to sessions */}
        <Route
          path="/demo/sms"
          element={
            <RequireAuth>
              <AssistantSessionsPage />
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
