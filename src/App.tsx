import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import QueuePage from "./pages/public/QueuePage";
import BookingPage from "./pages/public/BookingPage";
import AssistantPage from "./pages/assistant/AssistantPage";
import SmsOutboxPage from "./pages/assistant/SmsOutboxPage";
import RequireAuth from "./components/RequireAuth";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Home — open sessions overview */}
        <Route path="/" element={<HomePage />} />

        {/* Staff sign-in */}
        <Route path="/login" element={<LoginPage />} />

        {/* Public live queue — R4 */}
        <Route path="/q/:sessionId" element={<QueuePage />} />

        {/* Booking — R1 */}
        <Route path="/book/:chamberId" element={<BookingPage />} />

        {/* Assistant: queue management — R2, R3 (requires auth) */}
        <Route
          path="/assistant/:sessionId"
          element={
            <RequireAuth>
              <AssistantPage />
            </RequireAuth>
          }
        />

        {/* Demo SMS outbox panel — R5.5 (requires auth) */}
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
            <div className="flex flex-col items-center justify-center min-h-screen gap-3 text-gray-500">
              <p className="text-xl font-semibold">Page not found</p>
              <Link to="/" className="text-green-600 underline text-sm">
                Go to home page
              </Link>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
