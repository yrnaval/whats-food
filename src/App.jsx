import { BrowserRouter, Route, Routes } from "react-router-dom";
import ImagesPage from "./pages/ImagesPage";
import MenuPage from "./pages/MenuPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MenuPage />} />
        <Route path="/images" element={<ImagesPage />} />
        <Route path="*" element={<MenuPage />} />
      </Routes>
    </BrowserRouter>
  );
}
