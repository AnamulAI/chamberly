import { BrowserRouter, Route, Routes } from "react-router-dom";
import QueuePage from "./pages/public/QueuePage";
import BookingPage from "./pages/public/BookingPage";
import AssistantPage from "./pages/assistant/AssistantPage";
import SmsOutboxPage from "./pages/assistant/SmsOutboxPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public live queue — R4 */}
        <Route path="/q/:sessionId" element={<QueuePage />} />

        {/* Booking — R1 */}
        <Route path="/book/:chamberId" element={<BookingPage />} />

        {/* Assistant: queue management — R2, R3 */}
        <Route path="/assistant/:sessionId" element={<AssistantPage />} />

        {/* Demo SMS outbox panel — R5.5 */}
        <Route path="/demo/sms/:sessionId" element={<SmsOutboxPage />} />

        <Route path="*" element={<div className="flex items-center justify-center min-h-screen text-gray-400">Chamberly — coming soon</div>} />
      </Routes>
    </BrowserRouter>
  );
}
