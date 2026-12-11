import { useState } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch, extractErrorMessage } from '../api.js'

export default function Contact() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSent(false)
    setSubmitting(true)
    try {
      const res = await apiFetch('/contact/', {
        method: 'POST',
        body: JSON.stringify({ name, email, subject, message }),
      })
      if (!res.ok) {
        throw new Error(await extractErrorMessage(res, 'Could not send message.'))
      }
      setSent(true)
      setName('')
      setEmail('')
      setSubject('')
      setMessage('')
    } catch (err) {
      setError(err.message || 'Submission failed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="page">
      <div className="page-header">
        <h1>Contact Us</h1>
        <p className="muted" style={{ maxWidth: '60ch' }}>
          Questions about Nairobi terrain maps or citizen reports? Send us a message.
        </p>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <h2>Send a Message</h2>
          {error && <p className="error">{error}</p>}
          {sent && <p className="success">Thank you. Your message has been received.</p>}
          <form onSubmit={handleSubmit}>
            <label htmlFor="contactName">Name</label>
            <input
              id="contactName"
              type="text"
              placeholder="Jordan Amani"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <label htmlFor="contactEmail">Email</label>
            <input
              id="contactEmail"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label htmlFor="contactSubject">Subject</label>
            <input
              id="contactSubject"
              type="text"
              placeholder="Map inquiry or feedback"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />

            <label htmlFor="contactMessage">Message</label>
            <textarea
              id="contactMessage"
              rows={4}
              placeholder="Write your message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />

            <button type="submit" className="btn" style={{ marginTop: '1rem', width: '100%' }} disabled={submitting}>
              {submitting ? 'Sending…' : 'Send Message'}
            </button>
          </form>
        </div>

        <div className="card">
          <h2>Desk Details</h2>
          <p className="muted">
            <strong>Founder:</strong> Noela Weramundi, Trained Astrophysicist
          </p>
          <p className="muted">
            <strong>Location:</strong> Nairobi, Kenya
          </p>
          <p className="muted">
            <strong>Email:</strong> desk@synthetic-demo.topnbo.ke
          </p>
          <div className="disclaimer-box">
            To report a structural crack or unsafe site, please use{' '}
            <Link to="/report" style={{ color: '#4f7be0', textDecoration: 'underline' }}>File a Report</Link>.
          </div>
        </div>
      </div>
    </section>
  )
}
