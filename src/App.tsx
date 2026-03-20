import { BrowserRouter, Routes, Route } from 'react-router-dom'
import CanvasPage from './pages/CanvasPage'
import BoardPage from './pages/BoardPage'
import SettingsPage from './pages/SettingsPage'
import GlobalSidebar from './components/ambient/GlobalSidebar'
import GlobalBackground from './components/ambient/GlobalBackground'

export default function App() {
  return (
    <BrowserRouter>
      <GlobalBackground />
      <GlobalSidebar />
      <Routes>
        <Route path="/" element={<CanvasPage />} />
        <Route path="/board/:projectId" element={<BoardPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </BrowserRouter>
  )
}
