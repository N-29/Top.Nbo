import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'

function Placeholder({ title }) {
  return (
    <section className="page">
      <h1>{title}</h1>
      <p className="muted">This page is built in a later step.</p>
    </section>
  )
}

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<Placeholder title="About Top.Nbo" />} />
          <Route path="/report" element={<Placeholder title="File a Report" />} />
          <Route path="/contact" element={<Placeholder title="Contact Us" />} />
          <Route path="/authorities" element={<Placeholder title="Authorities" />} />
          <Route path="/nairobi" element={<Placeholder title="Nairobi" />} />
          <Route path="/subscribe" element={<Placeholder title="Subscribe" />} />
          <Route path="/login" element={<Placeholder title="Log in" />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}