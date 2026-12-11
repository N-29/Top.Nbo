import { Link } from 'react-router-dom'

export default function About() {
  return (
    <section className="page">
      <div className="page-header">
        <h1>About Top.Nbo</h1>
        <p className="muted" style={{ maxWidth: '62ch' }}>
          Clear terrain and building safety knowledge for every Kenyan resident.
        </p>
      </div>

      <div className="quote-box">
        <p style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.4rem' }}>
          &ldquo;To embrace an idea, you must first be able to understand it.&rdquo;
        </p>
        <p className="muted small" style={{ marginBottom: 0 }}>
          Noela Weramundi, Trained Astrophysicist and Founder of Top.Nbo
        </p>
      </div>

      <div className="grid-2">
        <div className="card">
          <h2>My Journey from Astrophysics</h2>
          <p className="muted">
            During my training in astrophysics, I encountered many equations and principles that did
            not make sense immediately. Concepts like Schrödinger&apos;s equation{' '}
            <span className="equation-chip">i&#8463; &part;&Psi;/&part;t = &#292;&Psi;</span>{' '}
            took months of questioning before I truly understood them.
          </p>
          <p className="muted" style={{ marginBottom: 0 }}>
            That experience taught me something simple. People struggle to act on important truths
            when those truths are hidden behind heavy technical language.
          </p>
        </div>

        <div className="card">
          <h2>Built for the Common Mwananchi</h2>
          <p className="muted">
            Information about Nairobi terrain, elevation, and soil drainage already exists, yet it is
            often locked inside complex GIS and remote sensing tools.
          </p>
          <p className="muted" style={{ marginBottom: 0 }}>
            Top.Nbo translates that science into straightforward maps and simple guidance. Whether you
            notice a crack in a wall or want to inspect the land around your home, you can make informed
            decisions without any technical background.
          </p>
        </div>
      </div>

      <div className="section">
        <div className="grid-3">
          <div className="card-black">
            <h3>Accessible Maps</h3>
            <p className="muted small" style={{ marginBottom: 0 }}>
              OpenStreetMap paired with professionally processed simplified and detailed Nairobi relief layers.
            </p>
          </div>
          <div className="card-black">
            <h3>Early Reporting</h3>
            <p className="muted small" style={{ marginBottom: 0 }}>
              Upload photos of cracks or damp walls with location coordinates before damage worsens.
            </p>
          </div>
          <div className="card-black">
            <h3>Direct Routing</h3>
            <p className="muted small" style={{ marginBottom: 0 }}>
              Connect citizen concerns to Kenyan building and environmental oversight agencies.
            </p>
          </div>
        </div>
      </div>

      <div className="section" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
        <Link to="/nairobi" className="btn">Explore Nairobi Map</Link>
        <Link to="/report" className="btn btn-outline">File a Report</Link>
      </div>
    </section>
  )
}
