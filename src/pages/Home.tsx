import { ArrowRight, Compass, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import { GameArt, MapArt } from '../components/common/Artwork'
import { CountryName } from '../components/common/Country'
import { Globe } from '../components/map/Globe'

export function Home() {
  return (
    <main className="home">
      <div className="hero-backdrop">
        <svg
          className="contours"
          viewBox="0 0 1500 650"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          {Array.from({ length: 26 }, (_, i) => (
            <g key={i} transform={'translate(' + i * 13 + ' ' + -i * 6 + ')'}>
              <path d="M850 -104C1100 -90 963 116 1216 129S1318 261 1446 302S1460 525 1640 523" />
              <path
                transform="translate(-360 201)"
                d="M-150 23C-60 281 106 92 185 304S410 365 537 555"
              />
            </g>
          ))}
        </svg>
        <section className="shell hero">
          <div className="hero-copy">
            <h1>
              How well do you
              <br />
              know the{' '}
              <span>
                world?
                <svg viewBox="0 0 256 24" preserveAspectRatio="none" aria-hidden="true">
                  <path
                    d="M3 18C68-3 181-5 253 13Q258 16 251 16C161 8 83 10 6 23Q-1 23 3 18"
                    fill="#f9bd43"
                  />
                </svg>
              </span>
            </h1>
            <p>Travel across borders and find the shortest path between countries.</p>
            <div className="hero-actions">
              <Link to="/play" className="btn primary">
                <Play fill="currentColor" size={19} strokeWidth={2.5} />
                Play Now
              </Link>
              <Link to="/explore" className="btn outline">
                <Compass size={22} />
                Explore the World
              </Link>
            </div>
          </div>
          <div className="hero-art">
            <Globe />
          </div>
        </section>
      </div>
      <div className="shell">
        <div className="modes">
          <Link className="mode play" to="/play">
            <GameArt />
            <div>
              <h2>Play</h2>
              <p>Challenge yourself to connect two random countries.</p>
            </div>
            <span>
              <ArrowRight size={22} />
            </span>
          </Link>
          <Link className="mode explore" to="/explore">
            <MapArt />
            <div>
              <h2>Explore</h2>
              <p>Discover the shortest routes between any two countries.</p>
            </div>
            <span>
              <ArrowRight size={22} />
            </span>
          </Link>
        </div>
        <section className="example">
          <h2>How it works</h2>
          <div className="example-route">
            <CountryName code="VNM" />
            <ArrowRight />
            <CountryName code="CHN" />
            <ArrowRight />
            <CountryName code="MNG" />
          </div>
          <p>
            3 countries <b>·</b> 2 border crossings <b>·</b> 1 intermediate country
          </p>
        </section>
      </div>
    </main>
  )
}
