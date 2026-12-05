import { useCallback, useEffect, useMemo, useState } from 'react';
import { FiArrowUpRight, FiBarChart2, FiLogOut, FiRefreshCw, FiSearch, FiTrash2 } from 'react-icons/fi';
import './AdminPage.css';

const API_URL = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_URL || '');

function getErrorMessage(response, fallback) {
  if (response.status === 401) return 'That admin key is not valid.';
  if (response.status === 503) return 'Admin authentication is not configured on the server.';
  return fallback;
}

function PageViewsChart({ daily }) {
  const width = 720;
  const height = 220;
  const padding = { top: 16, right: 12, bottom: 38, left: 12 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const max = Math.max(1, ...daily.map(day => day.pageViews));
  const barGap = daily.length > 14 ? 3 : 7;
  const barWidth = Math.max(3, plotWidth / daily.length - barGap);
  const interval = daily.length > 14 ? 5 : 1;

  return (
    <div className="analytics-chart" role="img" aria-label={`Daily page views. ${daily.map(day => `${day.date}: ${day.pageViews}`).join('; ')}`}>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
        <line x1={padding.left} y1={padding.top + plotHeight} x2={width - padding.right} y2={padding.top + plotHeight} className="chart-axis" />
        <line x1={padding.left} y1={padding.top + plotHeight / 2} x2={width - padding.right} y2={padding.top + plotHeight / 2} className="chart-gridline" />
        {daily.map((day, index) => {
          const x = padding.left + index * (plotWidth / daily.length) + barGap / 2;
          const barHeight = (day.pageViews / max) * (plotHeight - 8);
          const labelDate = new Date(`${day.date}T00:00:00Z`);
          return (
            <g key={day.date}>
              <rect
                x={x}
                y={padding.top + plotHeight - barHeight}
                width={barWidth}
                height={Math.max(day.pageViews ? 2 : 0, barHeight)}
                className="chart-bar"
                rx="1"
              >
                <title>{`${day.date}: ${day.pageViews} page views`}</title>
              </rect>
              {index % interval === 0 && (
                <text x={x + barWidth / 2} y={height - 10} textAnchor="middle" className="chart-date">
                  {labelDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' })}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function AdminPage() {
  const [key, setKey] = useState('');
  const [authStatus, setAuthStatus] = useState(() => localStorage.getItem('adminKey') ? 'loading' : 'login');
  const [messages, setMessages] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [days, setDays] = useState(7);
  const [loginError, setLoginError] = useState('');
  const [analyticsError, setAnalyticsError] = useState('');
  const [inboxError, setInboxError] = useState('');
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [expanded, setExpanded] = useState(null);

  const loadMessages = useCallback(async adminKey => {
    setLoginError('');
    setAuthStatus('loading');
    setMessagesLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/contact`, { headers: { 'x-admin-key': adminKey } });
      if (!response.ok) {
        if (response.status === 401 || response.status === 503) {
          localStorage.removeItem('adminKey');
          setKey('');
          setAuthStatus('login');
          setLoginError(getErrorMessage(response, 'Could not load messages.'));
          return;
        }
        throw new Error(getErrorMessage(response, 'Could not load messages.'));
      }

      const data = await response.json();
      if (!Array.isArray(data)) throw new Error('The server returned an invalid inbox response.');
      setKey(adminKey);
      setMessages(data);
      localStorage.setItem('adminKey', adminKey);
      setAuthStatus('ready');
    } catch (error) {
      console.error('Could not load admin inbox:', error);
      setKey('');
      setLoginError(error.message || 'Could not reach the server.');
      setAuthStatus('login');
    } finally {
      setMessagesLoading(false);
    }
  }, []);

  const loadAnalytics = useCallback(async (adminKey, rangeDays) => {
    setAnalyticsLoading(true);
    setAnalyticsError('');
    try {
      const response = await fetch(`${API_URL}/api/analytics?days=${rangeDays}`, {
        headers: { 'x-admin-key': adminKey },
      });
      if (!response.ok) {
        if (response.status === 401 || response.status === 503) {
          localStorage.removeItem('adminKey');
          setKey('');
          setAuthStatus('login');
          setLoginError(getErrorMessage(response, 'Your session is no longer valid.'));
          return;
        }
        throw new Error(getErrorMessage(response, 'Could not load analytics.'));
      }

      const data = await response.json();
      if (!Array.isArray(data.daily) || !Array.isArray(data.sections) || !data.totals) {
        throw new Error('The server returned an invalid analytics response.');
      }
      setAnalytics(data);
    } catch (error) {
      console.error('Could not load aggregate analytics:', error);
      setAnalyticsError(error.message || 'Could not load analytics.');
    } finally {
      setAnalyticsLoading(false);
    }
  }, []);

  useEffect(() => {
    const savedKey = localStorage.getItem('adminKey');
    if (savedKey) Promise.resolve().then(() => loadMessages(savedKey));
  }, [loadMessages]);

  useEffect(() => {
    if (authStatus !== 'ready') return undefined;
    let active = true;
    Promise.resolve().then(() => {
      if (active) loadAnalytics(key, days);
    });
    return () => { active = false; };
  }, [authStatus, days, key, loadAnalytics]);

  async function markRead(message) {
    if (message.read) return;
    try {
      const response = await fetch(`${API_URL}/api/contact/${message._id}/read`, {
        method: 'PATCH',
        headers: { 'x-admin-key': key },
      });
      if (!response.ok) throw new Error(getErrorMessage(response, 'Could not mark message as read.'));
      setMessages(current => current.map(item => item._id === message._id ? { ...item, read: true } : item));
    } catch (error) {
      console.error('Could not mark message as read:', error);
      setInboxError(error.message || 'Could not update this message.');
    }
  }

  function openMessage(message) {
    setExpanded(current => current === message._id ? null : message._id);
    setInboxError('');
    markRead(message);
  }

  async function deleteMessage(id) {
    if (!window.confirm('Delete this message permanently?')) return;
    try {
      const response = await fetch(`${API_URL}/api/contact/${id}`, {
        method: 'DELETE',
        headers: { 'x-admin-key': key },
      });
      if (!response.ok) throw new Error(getErrorMessage(response, 'Could not delete message.'));
      setMessages(current => current.filter(message => message._id !== id));
      setExpanded(null);
      setInboxError('');
    } catch (error) {
      console.error('Could not delete contact message:', error);
      setInboxError(error.message || 'Could not delete this message.');
    }
  }

  function logout() {
    localStorage.removeItem('adminKey');
    setKey('');
    setMessages([]);
    setAnalytics(null);
    setAuthStatus('login');
    setLoginError('');
  }

  const unreadCount = messages.filter(message => !message.read).length;
  const todayCount = messages.filter(message => new Date(message.createdAt).toDateString() === new Date().toDateString()).length;
  const filteredMessages = useMemo(() => messages
    .filter(message => filter === 'all' || (filter === 'unread' && !message.read))
    .filter(message => `${message.name} ${message.email} ${message.message}`.toLowerCase().includes(search.toLowerCase())), [messages, filter, search]);

  if (authStatus !== 'ready') {
    if (authStatus === 'checking' || authStatus === 'loading') {
      return <main className="admin-login"><div className="admin-login-card" role="status">Opening your dashboard…</div></main>;
    }

    return (
      <main className="admin-login">
        <form className="admin-login-card" onSubmit={event => { event.preventDefault(); loadMessages(key); }}>
          <span className="admin-kicker">PRIVATE WORKSPACE / 01</span>
          <h1>Admin sign in</h1>
          <p>Enter your admin key to open the inbox and portfolio insights.</p>
          <label htmlFor="admin-key">Admin key</label>
          <input id="admin-key" type="password" autoComplete="off" placeholder="Enter admin key" value={key} onChange={event => setKey(event.target.value)} />
          <button type="submit" className="admin-button" disabled={!key.trim() || messagesLoading}>
            {messagesLoading ? 'Checking key…' : 'Open dashboard'} <FiArrowUpRight aria-hidden="true" />
          </button>
          {loginError && <p className="admin-error" role="alert">{loginError}</p>}
        </form>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <header className="admin-top">
        <a className="admin-brand" href="/" aria-label="Portfolio home">SM <span>/ ADMIN</span></a>
        <div className="admin-top-title">
          <p className="admin-kicker">PORTFOLIO CONTROL ROOM</p>
          <h1>Overview</h1>
        </div>
        <div className="admin-top-actions">
          <button className="admin-refresh" onClick={() => { loadMessages(key); loadAnalytics(key, days); }} disabled={messagesLoading || analyticsLoading}>
            <FiRefreshCw aria-hidden="true" /> Refresh
          </button>
          <button className="admin-logout" onClick={logout}><FiLogOut aria-hidden="true" /> Sign out</button>
        </div>
      </header>

      <section className="admin-content" aria-labelledby="insights-heading">
        <div className="admin-section-heading">
          <div>
            <p className="admin-kicker">AUDIENCE / AGGREGATE VIEWS</p>
            <h2 id="insights-heading">Portfolio insights</h2>
          </div>
          <div className="range-switch" role="group" aria-label="Analytics date range">
            {[7, 30].map(range => (
              <button key={range} type="button" className={days === range ? 'active' : ''} aria-pressed={days === range} onClick={() => setDays(range)}>
                {range} days
              </button>
            ))}
          </div>
        </div>

        <p className="privacy-note"><FiBarChart2 aria-hidden="true" /> Counts are page and section views, not identified people. No visitor identities are collected.</p>

        <div className="admin-metrics">
          <article className="admin-metric">
            <span>PAGE VIEWS</span>
            <strong>{analytics?.totals.pageViews ?? '—'}</strong>
            <small>Across {days} days</small>
          </article>
          <article className="admin-metric">
            <span>SECTION VIEWS</span>
            <strong>{analytics?.totals.sectionViews ?? '—'}</strong>
            <small>Visible section visits</small>
          </article>
          <article className="admin-metric">
            <span>INBOX / TOTAL</span>
            <strong>{messages.length}</strong>
            <small>{todayCount} received today</small>
          </article>
          <article className="admin-metric">
            <span>INBOX / UNREAD</span>
            <strong>{unreadCount}</strong>
            <small>Awaiting a reply</small>
          </article>
        </div>

        <div className="admin-insights-grid">
          <section className="admin-panel chart-panel" aria-labelledby="views-chart-heading">
            <div className="panel-heading">
              <div><h3 id="views-chart-heading">Page views</h3><p>Daily totals · {days} day window</p></div>
              {analyticsLoading && <span className="panel-loading">Updating…</span>}
            </div>
            {analyticsError
              ? <p className="admin-inline-error" role="alert">{analyticsError}</p>
              : analytics?.totals.pageViews
                ? <PageViewsChart daily={analytics.daily} />
                : analyticsLoading
                  ? <div className="panel-empty">Loading view data…</div>
                  : <div className="panel-empty">No page views recorded in this period yet.</div>}
          </section>

          <section className="admin-panel section-panel" aria-labelledby="section-ranking-heading">
            <div className="panel-heading">
              <div><h3 id="section-ranking-heading">Section views</h3><p>Most visited portions of the portfolio</p></div>
            </div>
            {analyticsError
              ? <p className="admin-inline-error" role="alert">{analyticsError}</p>
              : analytics?.sections.length
                ? <ol className="section-ranking">
                  {analytics.sections.map((item, index) => (
                    <li key={item.section}>
                      <span className="section-rank">{String(index + 1).padStart(2, '0')}</span>
                      <span className="section-name">{item.section}</span>
                      <span className="section-meter"><i style={{ width: `${(item.views / analytics.sections[0].views) * 100}%` }} /></span>
                      <strong>{item.views}</strong>
                    </li>
                  ))}
                </ol>
                : <div className="panel-empty">Section views will appear after visitors browse the portfolio.</div>}
          </section>
        </div>
      </section>

      <section className="admin-content inbox-section" aria-labelledby="inbox-heading">
        <div className="admin-section-heading">
          <div>
            <p className="admin-kicker">CONTACT / {unreadCount} UNREAD</p>
            <h2 id="inbox-heading">Inbox</h2>
          </div>
          <span className="inbox-total">{messages.length} messages</span>
        </div>

        <div className="admin-toolbar">
          <label className="admin-search">
            <FiSearch aria-hidden="true" />
            <input aria-label="Search messages" placeholder="Search name, email, or message" value={search} onChange={event => setSearch(event.target.value)} />
          </label>
          <div className="inbox-filters" role="group" aria-label="Filter inbox">
            {['all', 'unread'].map(value => (
              <button key={value} className={filter === value ? 'active' : ''} aria-pressed={filter === value} onClick={() => setFilter(value)}>
                {value === 'all' ? 'All messages' : `Unread${unreadCount ? ` (${unreadCount})` : ''}`}
              </button>
            ))}
          </div>
        </div>

        {inboxError && <p className="admin-inline-error" role="alert">{inboxError}</p>}
        <div className="admin-list">
          {messagesLoading && <div className="admin-empty">Refreshing inbox…</div>}
          {!messagesLoading && filteredMessages.length === 0 && <div className="admin-empty">{messages.length ? 'No messages match these filters.' : 'Your inbox is clear. New contact messages will appear here.'}</div>}
          {filteredMessages.map(message => (
            <article className={`msg-card ${!message.read ? 'unread' : ''}`} key={message._id}>
              <button className="msg-toggle" onClick={() => openMessage(message)} aria-expanded={expanded === message._id}>
                <span className="msg-status">{!message.read && <i aria-label="Unread" />}</span>
                <span className="msg-main">
                  <span className="msg-who"><strong>{message.name}</strong><span>{message.email}</span></span>
                  <span className="msg-preview">{message.message}</span>
                </span>
                <time className="msg-date" dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleString()}</time>
              </button>
              {expanded === message._id && (
                <div className="msg-expanded">
                  <p>{message.message}</p>
                  <div className="msg-actions">
                    <a className="admin-button compact" href={`mailto:${message.email}`}><FiArrowUpRight aria-hidden="true" /> Reply by email</a>
                    <button className="delete-message" onClick={() => deleteMessage(message._id)}><FiTrash2 aria-hidden="true" /> Delete</button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
