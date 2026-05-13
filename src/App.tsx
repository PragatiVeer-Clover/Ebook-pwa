import { useState, useEffect, useRef } from 'react'
import './App.css'
import {
  loginWithEmail, registerWithEmail, loginWithGoogle,
  logout, onAuthChange, requestNotificationPermission, onForegroundMessage
} from './firebase'
import type { User } from 'firebase/auth'

const stats = [
  { label: 'Total Books', value: '1,240', icon: '📚', trend: '+12%' },
  { label: 'Orders Today', value: '38', icon: '🛒', trend: '+5%' },
  { label: 'Revenue', value: '$4,820', icon: '💰', trend: '+8%' },
  { label: 'Members', value: '892', icon: '👥', trend: '+3%' },
]

const recentOrders = [
  { id: '#1041', customer: 'Sarah M.', book: 'The Midnight Library', status: 'Delivered', amount: '$14.99' },
  { id: '#1040', customer: 'James K.', book: 'Atomic Habits', status: 'Shipped', amount: '$12.99' },
  { id: '#1039', customer: 'Priya S.', book: 'Dune', status: 'Processing', amount: '$18.50' },
  { id: '#1038', customer: 'Tom W.', book: '1984', status: 'Delivered', amount: '$9.99' },
  { id: '#1037', customer: 'Lena R.', book: 'The Alchemist', status: 'Shipped', amount: '$11.00' },
]

const navItems = [
  { label: 'Dashboard', icon: '🏠' },
  { label: 'Books',     icon: '📖' },
  { label: 'Orders',    icon: '🛒' },
  { label: 'Customers', icon: '👥' },
  { label: 'Settings',  icon: '⚙️' },
]

function AuthPage({ onAuth }: { onAuth: (user: User) => void }) {
  const [tab, setTab]           = useState<'login' | 'register'>('login')
  const [name, setName]         = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  const cleanError = (msg: string) =>
    msg.replace('Firebase: ', '').replace(/ \(auth\/.*\)\.?/, '')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email || !password || (tab === 'register' && !name)) {
      setError('Please fill in all fields.')
      return
    }
    setLoading(true)
    try {
      const cred = tab === 'login'
        ? await loginWithEmail(email, password)
        : await registerWithEmail(name, email, password)
      onAuth(cred.user)
    } catch (err: unknown) {
      setError(cleanError((err as { message?: string })?.message ?? 'Something went wrong.'))
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    setError('')
    setLoading(true)
    try {
      const cred = await loginWithGoogle()
      onAuth(cred.user)
    } catch (err: unknown) {
      setError(cleanError((err as { message?: string })?.message ?? 'Google sign-in failed.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div className="brand">
          <span className="book-icon">📚</span>
          <h1>PageTurner</h1>
          <p>Your favourite online bookshop</p>
        </div>

        <div className="auth-tabs">
          <button className={`auth-tab ${tab === 'login' ? 'active' : ''}`}
            onClick={() => { setTab('login'); setError('') }}>Sign In</button>
          <button className={`auth-tab ${tab === 'register' ? 'active' : ''}`}
            onClick={() => { setTab('register'); setError('') }}>Register</button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {error && <div className="error-msg" role="alert">{error}</div>}

          {tab === 'register' && (
            <div className="field">
              <label htmlFor="name">Full Name</label>
              <input id="name" type="text" placeholder="John Doe"
                value={name} onChange={e => setName(e.target.value)}
                autoComplete="name" />
            </div>
          )}

          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" placeholder="you@example.com"
              value={email} onChange={e => setEmail(e.target.value)}
              autoComplete="email" />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" placeholder="••••••••"
              value={password} onChange={e => setPassword(e.target.value)}
              autoComplete={tab === 'login' ? 'current-password' : 'new-password'} />
          </div>

          {tab === 'login' && (
            <div className="form-footer">
              <span />
              <a href="#" className="forgot-link">Forgot password?</a>
            </div>
          )}

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Please wait…' : tab === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="divider"><span>or</span></div>

        <button className="google-btn" onClick={handleGoogle} disabled={loading}>
          <svg width="18" height="18" viewBox="0 0 48 48">
            <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 33.1 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 19.7-8 19.7-20 0-1.3-.1-2.7-.1-4z"/>
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.5 15.1 18.9 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.5 29.3 4 24 4c-7.7 0-14.4 4.4-17.7 10.7z"/>
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5l-6.2-5.2C29.4 35.6 26.8 36 24 36c-5.2 0-9.6-2.9-11.3-7.1l-6.6 5.1C9.7 39.7 16.4 44 24 44z"/>
            <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.9 2.4-2.5 4.4-4.6 5.8l6.2 5.2C40.8 35.5 44 30.2 44 24c0-1.3-.1-2.7-.4-4z"/>
          </svg>
          Continue with Google
        </button>
      </div>
    </div>
  )
}

type Notif = { id: number; title: string; body: string; time: string; read: boolean }

function timeNow() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function NotifPanel({
  notifs, status, unread, fcmToken, onEnable, onMarkAll, onClose
}: {
  notifs: Notif[]
  status: 'idle' | 'granted' | 'denied'
  unread: number
  fcmToken: string | null
  onEnable: () => void
  onMarkAll: () => void
  onClose: () => void
}) {
  const [copied, setCopied] = useState(false)

  const copyToken = () => {
    if (!fcmToken) return
    if (navigator.clipboard) {
      navigator.clipboard.writeText(fcmToken).then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      })
    } else {
      const el = document.createElement('textarea')
      el.value = fcmToken
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="notif-panel" role="dialog" aria-label="Notifications">
      <div className="notif-panel-header">
        <span className="notif-panel-title">🔔 Notifications {unread > 0 && <span className="notif-count-label">{unread} new</span>}</span>
        <div className="notif-panel-actions">
          {notifs.length > 0 && <button className="mark-all-btn" onClick={onMarkAll}>Mark all read</button>}
          <button className="notif-close-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>
      </div>

      {status === 'idle' && (
        <div className="notif-permission-banner">
          <span>📣 Enable notifications to stay updated!</span>
          <button className="enable-btn" onClick={onEnable}>Enable</button>
        </div>
      )}

      {status === 'granted' && (
        <div className="notif-token-section">
          <div className="notif-token-header">
            <span>📱 FCM Token for this device</span>
            <button className="notif-token-copy-btn" onClick={copyToken} aria-label="Copy FCM token">
              {copied ? '✅ Copied' : '📋 Copy'}
            </button>
          </div>
          {fcmToken
            ? <code className="notif-token-value">{fcmToken}</code>
            : <span className="notif-token-loading">⏳ Fetching token…</span>
          }
        </div>
      )}

      <div className="notif-list">
        {notifs.length === 0 ? (
          <div className="notif-empty">
            <span className="notif-empty-icon">📭</span>
            <p>No notifications yet</p>
          </div>
        ) : (
          notifs.map(n => (
            <div key={n.id} className={`notif-item ${n.read ? 'read' : 'unread'}`}>
              <div className="notif-dot" />
              <div className="notif-item-body">
                <div className="notif-item-title">{n.title}</div>
                <div className="notif-item-text">{n.body}</div>
                <div className="notif-item-time">{n.time}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}


function SettingsPage({
  user, notifStatus, fcmToken, onEnableNotif, onTestNotif
}: {
  user: User
  notifStatus: 'idle' | 'granted' | 'denied'
  fcmToken: string | null
  onEnableNotif: () => void
  onTestNotif: () => void
}) {
  const [copied, setCopied] = useState(false)
  const [enabling, setEnabling] = useState(false)

  const copyToken = () => {
    if (!fcmToken) return
    if (navigator.clipboard) {
      navigator.clipboard.writeText(fcmToken).then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      })
    } else {
      const el = document.createElement('textarea')
      el.value = fcmToken
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleEnable = async () => {
    setEnabling(true)
    await onEnableNotif()
    setEnabling(false)
  }

  return (
    <div className="settings-page">

      {/* Profile */}
      <div className="settings-card">
        <div className="settings-card-title">👤 Profile</div>
        <div className="settings-row">
          <span className="settings-label">Name</span>
          <span className="settings-value">{user.displayName ?? '—'}</span>
        </div>
        <div className="settings-row">
          <span className="settings-label">Email</span>
          <span className="settings-value">{user.email}</span>
        </div>
        <div className="settings-row">
          <span className="settings-label">Account</span>
          <span className="settings-value">
            {user.providerData[0]?.providerId === 'google.com' ? '🔵 Google' : '📧 Email'}
          </span>
        </div>
      </div>

      {/* Notifications */}
      <div className="settings-card">
        <div className="settings-card-title">🔔 Push Notifications</div>

        <div className="settings-row">
          <span className="settings-label">Status</span>
          <span className={`notif-status-badge ${
            notifStatus === 'granted' ? 'status-granted' :
            notifStatus === 'denied'  ? 'status-denied'  : 'status-idle'
          }`}>
            {notifStatus === 'granted' ? '✅ Enabled' :
             notifStatus === 'denied'  ? '🔕 Blocked'  : '⏳ Not set'}
          </span>
        </div>

        {/* Enable button */}
        {notifStatus === 'idle' && (
          <button className="enable-notif-btn" onClick={handleEnable} disabled={enabling}>
            {enabling ? '⏳ Enabling…' : '🔔 Enable Notifications'}
          </button>
        )}

        {notifStatus === 'denied' && (
          <p className="settings-hint">
            Notifications blocked. Go to browser Settings → Site Settings → Notifications to allow.
          </p>
        )}

        {/* FCM Token — show after granted */}
        {notifStatus === 'granted' && (
          <div className="fcm-token-section">
            <div className="fcm-token-label">📱 FCM Device Token</div>
            {fcmToken ? (
              <>
                <div className="fcm-token-box">
                  <code className="fcm-token-text">{fcmToken}</code>
                </div>
                <button className="fcm-copy-btn" onClick={copyToken}>
                  {copied ? '✅ Copied!' : '📋 Copy Token'}
                </button>
                <p className="settings-hint">Use this token in Firebase Console to send test push notifications.</p>
              </>
            ) : (
              <p className="settings-hint">⏳ Fetching token… please wait.</p>
            )}
          </div>
        )}

        {/* Test Notification — visible once permission is granted */}
        {notifStatus === 'granted' && (
          <div className="test-notif-section">
            <button className="test-notif-btn" onClick={onTestNotif}>
              🧪 Send Test Notification
            </button>
            <p className="settings-hint">
              Fires a push via the service worker — works on Android, iOS (16.4+ installed PWA) &amp; desktop.
            </p>
          </div>
        )}
      </div>

      {/* App Info */}
      <div className="settings-card">
        <div className="settings-card-title">📱 App Info</div>
        <div className="settings-row">
          <span className="settings-label">App Name</span>
          <span className="settings-value">PageTurner</span>
        </div>
        <div className="settings-row">
          <span className="settings-label">Version</span>
          <span className="settings-value">{__APP_VERSION__}</span>
        </div>
        <div className="settings-row">
          <span className="settings-label">Project ID</span>
          <span className="settings-value">bookpwa-3300d</span>
        </div>
      </div>
    </div>
  )
}


function Dashboard({ user, onLogout }: { user: User; onLogout: () => void }) {
  const userName = user.displayName ?? user.email ?? 'User'
  const [activeNav, setActiveNav]     = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifStatus, setNotifStatus] = useState<'idle' | 'granted' | 'denied'>(() => {
    // Always check actual OS permission first — localStorage can be stale
    // (e.g. user revoked notifications in Android/iOS system settings)
    if (typeof Notification !== 'undefined') {
      if (Notification.permission === 'granted') return 'granted'
      if (Notification.permission === 'denied')  return 'denied'
      // permission is 'default' → treat as idle regardless of localStorage
      return 'idle'
    }
    // Notification API unavailable (older iOS Safari) — fall back to localStorage
    const saved = localStorage.getItem('notifStatus')
    if (saved === 'granted' || saved === 'denied') return saved
    return 'idle'
  })
  const [fcmToken, setFcmToken] = useState<string | null>(() => {
    // Only restore token when OS permission is actually granted
    if (typeof Notification !== 'undefined' && Notification.permission !== 'granted') {
      localStorage.removeItem('fcmToken')
      localStorage.removeItem('notifStatus')
      return null
    }
    return localStorage.getItem('fcmToken')
  })
  const [notifs, setNotifs]           = useState<Notif[]>([
    { id: 1, title: 'New Order Received 🛒', body: 'Order #1042 placed by Emma R.', time: '9:10 AM', read: false },
    { id: 2, title: 'Book Restocked 📚', body: '"Atomic Habits" is back in stock.', time: '8:45 AM', read: false },
    { id: 3, title: 'Payment Confirmed 💰', body: 'Order #1041 payment received.', time: 'Yesterday', read: true },
  ])
  const [panelOpen, setPanelOpen]     = useState(false)
  const [toast, setToast]             = useState<{ title: string; body: string } | null>(null)
  const panelRef                      = useRef<HTMLDivElement>(null)

  const saveToken = (token: string) => {
    setFcmToken(token)
    localStorage.setItem('fcmToken', token)
  }

  const unread = notifs.filter(n => !n.read).length

  const handleNav = (label: string) => {
    setActiveNav(label)
    setSidebarOpen(false)
  }

  const showToast = (title: string, body: string) => {
    setToast({ title, body })
    setTimeout(() => setToast(null), 4000)
  }

  const addNotif = (title: string, body: string) => {
    setNotifs(prev => [{ id: Date.now(), title, body, time: timeNow(), read: false }, ...prev])
    showToast(title, body)
  }

  // Close panel on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setPanelOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Auto-get FCM token silently if permission already granted
  useEffect(() => {
    if (typeof Notification === 'undefined') return
    if (Notification.permission === 'granted') {
      requestNotificationPermission().then(token => {
        if (token) {
          saveToken(token)
          setNotifStatus('granted')
          localStorage.setItem('notifStatus', 'granted')
        }
      })
    }
  }, [])

  // Listen for foreground messages — guard for iOS
  useEffect(() => {
    if (typeof Notification === 'undefined') return
    try {
      const unsub = onForegroundMessage((payload) => {
        const title = payload.notification?.title ?? 'PageTurner'
        const body  = payload.notification?.body  ?? 'New notification'
        addNotif(title, body)
      })
      return unsub
    } catch {
      // Messaging not supported on this browser
    }
  }, [])

  const handleEnableNotifications = async () => {
    if (typeof Notification === 'undefined') {
      addNotif('Not Supported', 'Push notifications are not supported on iOS Safari.')
      return
    }
    const token = await requestNotificationPermission()
    if (token) {
      setNotifStatus('granted')
      saveToken(token)
      localStorage.setItem('notifStatus', 'granted')
      addNotif('Notifications Enabled! 🔔', 'You will now receive updates from PageTurner.')
      // Panel stays open so user sees the FCM token appear immediately below
    } else {
      setNotifStatus('denied')
      localStorage.setItem('notifStatus', 'denied')
    }
  }

  const handleMarkAll = () => setNotifs(prev => prev.map(n => ({ ...n, read: true })))

  const handleTestNotification = async () => {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') {
      addNotif('Not Available', 'Enable notifications first before sending a test.')
      return
    }
    try {
      const reg = await navigator.serviceWorker.ready
      await reg.showNotification('PageTurner Test 🔔', {
        body: 'Push notifications are working on your device!',
        icon: '/icon-192.png',
        badge: '/icon-192.png',
        tag: 'test-notification',
      })
      addNotif('Test Sent ✅', 'Check your notification tray!')
    } catch {
      
      new Notification('PageTurner Test 🔔', {
        body: 'Push notifications are working on your device!',
        icon: '/icon-192.png',
      })
      addNotif('Test Sent ✅', 'Check your notification tray!')
    }
  }

  const handleLogout = async () => { await logout(); onLogout() }

  return (
    <div className="dash-layout">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ── Sidebar ── */}
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <span className="sidebar-logo">📚</span>
          <span className="brand-name">PageTurner</span>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {navItems.map(({ label, icon }) => (
            <button
              key={label}
              className={`nav-item ${activeNav === label ? 'active' : ''}`}
              onClick={() => handleNav(label)}
            >
              <span className="nav-icon" aria-hidden="true">{icon}</span>
              <span className="nav-label">{label}</span>
            </button>
          ))}
        </nav>

        <button className="logout-btn" onClick={handleLogout}>
          <span aria-hidden="true">⬅</span>
          <span className="nav-label">Logout</span>
        </button>
      </aside>

      {/* ── Main ── */}
      <main className="dash-main">

        {/* Top bar */}
        <header className="dash-header">
          <div className="header-left">
            <button
              className="hamburger"
              onClick={() => setSidebarOpen(o => !o)}
              aria-label="Toggle navigation menu"
              aria-expanded={sidebarOpen}
            >
              {sidebarOpen ? '✕' : '☰'}
            </button>
            <div className="header-text">
              <h2>Welcome back, {userName} 👋</h2>
              <p className="dash-subtitle">Here's what's happening in your store today.</p>
            </div>
          </div>
          <div className="header-right" ref={panelRef}>
            {/* Bell button with badge */}
            <div className="notif-wrapper">
              <button
                className={`notif-btn ${notifStatus === 'denied' ? 'notif-denied' : ''} ${panelOpen ? 'notif-btn-active' : ''}`}
                onClick={() => setPanelOpen(o => !o)}
                aria-label="Notifications"
                aria-expanded={panelOpen}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                </svg>
                {unread > 0 && <span className="notif-badge">{unread > 9 ? '9+' : unread}</span>}
              </button>

              {panelOpen && (
              <NotifPanel
                  notifs={notifs}
                  status={notifStatus}
                  unread={unread}
                  fcmToken={fcmToken}
                  onEnable={handleEnableNotifications}
                  onMarkAll={handleMarkAll}
                  onClose={() => setPanelOpen(false)}
                />
              )}
            </div>
            <div className="avatar" aria-label={`User: ${userName}`}>{userName[0]}</div>
          </div>
        </header>

        {/* Page Content */}
        {activeNav === 'Settings' ? (
          <SettingsPage
            user={user}
            notifStatus={notifStatus}
            fcmToken={fcmToken}
            onEnableNotif={handleEnableNotifications}
            onTestNotif={handleTestNotification}
          />
        ) : (
          <>
            {/* Stats */}
            <section className="stats-grid" aria-label="Store statistics">
          {stats.map(s => (
            <div className="stat-card" key={s.label}>
              <span className="stat-icon" aria-hidden="true">{s.icon}</span>
              <div className="stat-body">
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
              <span className="stat-trend">{s.trend}</span>
            </div>
          ))}
        </section>

            {/* Recent Orders */}
            <section className="table-card">
          <div className="table-card-header">
            <h3>Recent Orders</h3>
            <button className="view-all-btn">View all →</button>
          </div>

          {/* Desktop / Tablet table */}
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Book</th>
                  <th>Status</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(o => (
                  <tr key={o.id}>
                    <td className="order-id">{o.id}</td>
                    <td>{o.customer}</td>
                    <td className="book-title">{o.book}</td>
                    <td>
                      <span className={`badge badge-${o.status.toLowerCase()}`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="amount">{o.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="order-cards">
            {recentOrders.map(o => (
              <div className="order-card" key={o.id}>
                <div className="order-card-top">
                  <span className="order-id">{o.id}</span>
                  <span className={`badge badge-${o.status.toLowerCase()}`}>{o.status}</span>
                </div>
                <div className="order-card-book">{o.book}</div>
                <div className="order-card-bottom">
                  <span className="order-card-customer">{o.customer}</span>
                  <span className="amount">{o.amount}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
          </>
        )}

        {/* Toast */}
        {toast && (
          <div className="toast" role="alert">
            <div className="toast-icon">🔔</div>
            <div className="toast-content">
              <div className="toast-title">{toast.title}</div>
              <div className="toast-body">{toast.body}</div>
            </div>
            <button className="toast-close" onClick={() => setToast(null)} aria-label="Close">✕</button>
          </div>
        )}
      </main>
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const unsub = onAuthChange(u => { setUser(u); setChecking(false) })
    return unsub
  }, [])

  if (checking) return (
    <div className="auth-loading">
      <span className="auth-loading-icon">📚</span>
      <p>Loading…</p>
    </div>
  )

  return user
    ? <Dashboard user={user} onLogout={() => setUser(null)} />
    : <AuthPage onAuth={setUser} />
}
