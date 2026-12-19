import { useRef, useState } from 'react'
import { ChartNoAxesColumn, Menu, Moon, Sun, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { Route } from '../game/Route'

export function Header() {
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark')
  const [menu, setMenu] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  function toggle() {
    const theme = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = theme
    setDark(!dark)
    try {
      localStorage.setItem('dijkountry.theme', theme)
    } catch {
      /* In-memory theme still works. */
    }
  }
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === 'Escape') setMenu(false)
      }}
    >
      <div className="shell header-inner">
        <Link to="/" className="wordmark" onClick={() => setMenu(false)}>
          <img src={import.meta.env.BASE_URL + 'logo.svg'} width="40" height="40" alt="" />
          Dijkountry
        </Link>
        <nav
          aria-label="Main"
          id="site-nav"
          className={menu ? 'open' : ''}
          onClick={() => setMenu(false)}
        >
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/play">Play</NavLink>
          <NavLink to="/explore">Explore</NavLink>
          <button onClick={() => dialog.current?.showModal()}>How to Play</button>
        </nav>
        <div className="header-tools">
          <NavLink
            to="/statistics"
            className="icon-btn"
            aria-label="Statistics"
            title="Statistics"
            onClick={() => setMenu(false)}
          >
            <ChartNoAxesColumn strokeWidth={2.7} />
          </NavLink>
          <span className="divider" />
          <button
            className="icon-btn"
            onClick={toggle}
            aria-label={dark ? 'Light mode' : 'Dark mode'}
            title={dark ? 'Light mode' : 'Dark mode'}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <button
            className="menu-btn icon-btn"
            aria-label="Menu"
            aria-expanded={menu}
            aria-controls="site-nav"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="instructions-title"
        onClick={(e) => {
          if (e.currentTarget === e.target) dialog.current?.close()
        }}
      >
        <div className="instructions">
          <div className="flex items-center justify-between">
            <h2 id="instructions-title">How to Play</h2>
            <button className="icon-btn" aria-label="Close" onClick={() => dialog.current?.close()}>
              <X />
            </button>
          </div>
          <ol>
            <li>
              Connect the start country to the destination in as few land border crossings as possible.
            </li>
            <li>
              Search for your next country or select it on the map. In Hard mode, the map stays hidden
              until the game ends.
            </li>
            <li>
              Each border crossing costs one move. You can’t visit the same country twice. Use Undo to
              backtrack.
            </li>
          </ol>
          <div className="game-info">
            <Route route={['VNM', 'CHN', 'MNG']} />
            <p>3 countries, 2 moves and 1 intermediate country.</p>
          </div>
          <p>
            Any shortest route earns a perfect score. Use Explore to practice with a pair of your choice.
          </p>
          <button className="btn primary w-full" onClick={() => dialog.current?.close()}>
            Got it
          </button>
        </div>
      </dialog>
    </header>
  )
}
