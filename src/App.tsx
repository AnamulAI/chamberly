import { BrowserRouter, Route, Routes } from "react-router-dom";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Routes will be added per feature spec */}
        <Route path="*" element={<div>Chamberly — coming soon</div>} />
      </Routes>
    </BrowserRouter>
  );
}
