import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Header } from './components/layout/Header'
import { WorldMap } from './components/map/WorldMap'
import { Home } from './pages/Home'
import { Play } from './pages/Play'
import { Explore } from './pages/Explore'
import { Statistics } from './pages/Statistics'
import './styles/statistics.css'

function PageNavigation() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    const title = document.querySelector('main h1')?.textContent
    document.title =
      pathname === '/' || !title ? 'Dijkountry • The land border game' : title + ' • Dijkountry'
  }, [pathname])
  return null
}

export default function App() {
  return (
    <HashRouter>
      <PageNavigation />
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/play" element={<Play MapView={WorldMap} />} />
        <Route path="/explore" element={<Explore MapView={WorldMap} />} />
        <Route path="/statistics" element={<Statistics />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <footer className="shell">
        <span>Dijkountry</span>
        <span>
          Map by <a href="https://www.naturalearthdata.com/">Natural Earth</a> ·{' '}
          <a href="https://github.com/mledoze/countries">mledoze/countries</a> ·{' '}
          <a href={import.meta.env.BASE_URL + 'data/countries.json'} download>
            Country data
          </a>{' '}
          (<a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL</a>)
        </span>
      </footer>
    </HashRouter>
  )
}
