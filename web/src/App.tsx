import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { ModelsPage } from './pages/ModelsPage';
import { SpeciesCatalogPage } from './pages/SpeciesCatalogPage';
import { AboutPage } from './pages/AboutPage';
import { RaspiPage } from './pages/RaspiPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/models" element={<ModelsPage />} />
        <Route path="/species" element={<SpeciesCatalogPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/raspi" element={<RaspiPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
