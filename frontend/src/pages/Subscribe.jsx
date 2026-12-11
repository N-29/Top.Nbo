import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch, extractErrorMessage } from '../api.js'
import { useAuth } from '../auth.jsx'

export default function Subscribe() {
  const { user, refreshUser } = useAuth()
  const [config, setConfig] = useState(null)
  const [phone, setPhone] = useState('254708374149')
  const [pendingTx, setPendingTx] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadConfig = async () => {
    if (!user) return
    try {
      const res = await apiFetch('/mpesa/config/')
      if (res.ok) {
        setConfig(await res.json())
      }
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    loadConfig()
  }, [user])

  const handleStkPush = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)
    try {
      const res = await apiFetch('/mpesa/stk-push/', {
        method: 'POST',
        body: JSON.stringify({ phone_number: phone }),
      })
      if (!res.ok) {
        throw new Error(await extractErrorMessage(res, 'Could not initiate M-Pesa payment.'))
      }
      const data = await res.json()
      setPendingTx(data)
      setMessage(data.customer_message || 'Payment prompt sent.')
      loadConfig()
    } catch (err) {
      setError(err.message || 'Payment request failed.')
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmSandbox = async (outcome) => {
    if (!pendingTx) return
    setError('')
    setMessage('')
    setLoading(true)
    try {
      const res = await apiFetch('/mpesa/confirm-sandbox/', {
        method: 'POST',
        body: JSON.stringify({
          checkout_request_id: pendingTx.checkout_request_id,
          outcome,
        }),
      })
      if (!res.ok) {
        throw new Error(await extractErrorMessage(res, 'Could not confirm payment.'))
      }
      const data = await res.json()
      setPendingTx(data)
      if (data.status === 'completed') {
        setMessage(`Payment confirmed. Receipt ${data.mpesa_receipt_number}. Your Nairobi maps are now unlocked.`)
        await refreshUser()
      } else {
        setError(data.result_desc || 'Payment cancelled.')
      }
      loadConfig()
    } catch (err) {
      setError(err.message || 'Confirmation failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="page">
      <div className="page-header">
        <h1>Subscribe</h1>
        <p className="muted" style={{ maxWidth: '62ch' }}>
          Pay a small fee of KES 100 for 30 days of access to our professionally processed
          Simplified and Detailed Nairobi maps via M-Pesa Daraja Sandbox.
        </p>
      </div>

      {!user ? (
        <div className="card-highlight">
          <h2>Log in to Subscribe</h2>
          <p className="muted">Sign in so your subscription stays linked to your account.</p>
          <Link to="/login" className="btn">Log in</Link>
        </div>
      ) : (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
              <h2 style={{ margin: 0 }}>Lipa na M-Pesa</h2>
              <span className={`badge ${user.subscription_active ? 'badge-ok' : 'badge-navy'}`}>
                {user.subscription_active ? 'Active' : 'KES 100 / 30 days'}
              </span>
            </div>

            {user.subscription_active && user.expires_at && (
              <div className="success" style={{ marginBottom: '1rem' }}>
                Active until <strong>{new Date(user.expires_at).toLocaleDateString()}</strong>.{' '}
                <Link to="/nairobi" style={{ textDecoration: 'underline', fontWeight: 700 }}>
                  Open Nairobi Map
                </Link>
              </div>
            )}

            {error && <p className="error">{error}</p>}
            {message && <p className="success">{message}</p>}

            <form onSubmit={handleStkPush}>
              <label htmlFor="phone">M-Pesa Phone Number</label>
              <input
                id="phone"
                type="text"
                placeholder="254708374149 or 0712345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
              <p className="muted small" style={{ marginTop: '0.4rem' }}>
                Sandbox test number: <code>254708374149</code>. Shortcode:{' '}
                <code>{config?.shortcode || '174379'}</code>. Amount: <strong>KES {config?.fee_kes || 100}</strong>.
              </p>

              <button type="submit" className="btn" style={{ width: '100%', marginTop: '0.5rem' }} disabled={loading}>
                {loading ? 'Sending Prompt…' : 'Pay KES 100 via M-Pesa'}
              </button>
            </form>

            {pendingTx && pendingTx.status === 'pending' && (
              <div className="card-highlight" style={{ marginTop: '1.25rem' }}>
                <h3 style={{ marginBottom: '0.4rem' }}>Confirm Sandbox Prompt</h3>
                <p className="small muted">
                  Phone: {pendingTx.phone_number} | Amount: KES {pendingTx.amount}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                  <button
                    type="button"
                    className="btn btn-white btn-small"
                    onClick={() => handleConfirmSandbox('success')}
                    disabled={loading}
                  >
                    Confirm Payment
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-small"
                    onClick={() => handleConfirmSandbox('cancel')}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="card">
            <h2>Recent Payments</h2>
            {!config || config.transactions.length === 0 ? (
              <p className="muted">No transactions recorded yet.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Phone</th>
                      <th>KES</th>
                      <th>Status</th>
                      <th>Receipt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {config.transactions.map((tx) => (
                      <tr key={tx.id}>
                        <td>{tx.phone_number}</td>
                        <td>{tx.amount}</td>
                        <td>
                          <span className={`badge ${tx.status === 'completed' ? 'badge-ok' : tx.status === 'failed' ? 'badge-danger' : 'badge-warn'}`}>
                            {tx.status}
                          </span>
                        </td>
                        <td><code>{tx.mpesa_receipt_number || 'Pending'}</code></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
