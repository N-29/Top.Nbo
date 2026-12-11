import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Statistics from './pages/Statistics.jsx'
import Report from './pages/Report.jsx'
import Authorities from './pages/Authorities.jsx'
import NairobiMap from './pages/NairobiMap.jsx'
import Subscribe from './pages/Subscribe.jsx'
import Contact from './pages/Contact.jsx'
import Login from './pages/Login.jsx'

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/statistics" element={<Statistics />} />
          <Route path="/report" element={<Report />} />
          <Route path="/authorities" element={<Authorities />} />
          <Route path="/nairobi" element={<NairobiMap />} />
          <Route path="/subscribe" element={<Subscribe />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
