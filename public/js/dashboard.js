// ─── Dashboard Controller ────────────────
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user') || '{}');
let ws = null;

// ─── Load Dashboard Data ────────────────
async function loadDashboard() {
  try {
    // Load user profile
    const meRes = await fetch('/api/auth/me', { headers: { 'Authorization': 'Bearer ' + token } });
    const me = await meRes.json();
    document.getElementById('profileName').textContent = me.name || 'User';
    document.getElementById('profileEmail').textContent = me.email || '';
    document.getElementById('profileAvatar').textContent = (me.name || '?')[0].toUpperCase();
    document.getElementById('profilePreferred').textContent = `Prefers ${me.preferredTime || 'morning'} chats`;
    if (me.emergencyContact && me.emergencyContact.name) {
      document.getElementById('profileEmergency').textContent = `${me.emergencyContact.name} (${me.emergencyContact.phone || 'No phone'})`;
    }

    // Load metrics
    const metRes = await fetch('/api/dashboard/metrics', { headers: { 'Authorization': 'Bearer ' + token } });
    const metrics = await metRes.json();
    document.getElementById('profileInteractions').textContent = metrics.totalInteractions || 0;

    // Draw sentiment chart
    drawSentimentChart(metrics.recentSentiments || []);

    // Load timeline from sentiments
    renderTimeline(metrics.recentSentiments || []);

    // Load alerts
    loadAlerts();

    // Load reminders
    loadReminders();

    // Load last workflow output
    const lastWf = localStorage.getItem('lastWorkflow');
    if (lastWf) {
      document.getElementById('workflowOutput').textContent = JSON.stringify(JSON.parse(lastWf), null, 2);
    }

  } catch (err) {
    console.error('Dashboard load error:', err);
  }
}

// ─── Alerts ────────────────
async function loadAlerts() {
  const res = await fetch('/api/dashboard/alerts', { headers: { 'Authorization': 'Bearer ' + token } });
  const alerts = await res.json();
  const list = document.getElementById('alertList');
  const count = document.getElementById('alertCount');

  const active = alerts.filter(a => !a.resolved);
  count.textContent = active.length + ' active';
  count.className = 'badge ' + (active.length > 0 ? 'badge-critical' : 'badge-low');

  if (alerts.length === 0) {
    list.innerHTML = '<div class="no-alerts">✅ No active alerts — everything looks good!</div>';
    return;
  }

  list.innerHTML = alerts.map(a => `
    <div class="alert-item ${a.severity.toLowerCase()} ${a.resolved ? 'resolved' : ''}">
      <span class="alert-icon">${a.severity === 'CRITICAL' ? '🔴' : '🟡'}</span>
      <div class="alert-body">
        <div class="alert-reason">${a.reason}</div>
        <div class="alert-meta">
          <span class="badge badge-${a.severity.toLowerCase()}">${a.severity}</span>
          · ${a.userName} · ${new Date(a.timestamp).toLocaleString()}
          ${a.loneliness_score !== undefined ? ` · Loneliness: ${(a.loneliness_score * 100).toFixed(0)}%` : ''}
        </div>
      </div>
      ${!a.resolved ? `<button class="btn btn-ghost btn-sm" onclick="resolveAlert('${a.id}')">Resolve</button>` : '<span class="text-muted" style="font-size:0.8rem;">Resolved</span>'}
    </div>
  `).join('');
}

async function resolveAlert(id) {
  await fetch(`/api/dashboard/alerts/${id}/resolve`, {
    method: 'PUT',
    headers: { 'Authorization': 'Bearer ' + token }
  });
  loadAlerts();
}

// ─── Sentiment Chart ────────────────
function drawSentimentChart(data) {
  const canvas = document.getElementById('sentimentChart');
  if (!canvas || data.length === 0) return;

  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const w = rect.width;
  const h = rect.height;
  const padding = { top: 20, right: 20, bottom: 30, left: 40 };
  const chartW = w - padding.left - padding.right;
  const chartH = h - padding.top - padding.bottom;

  // Clear
  ctx.clearRect(0, 0, w, h);

  // Grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = padding.top + (chartH / 4) * i;
    ctx.beginPath(); ctx.moveTo(padding.left, y); ctx.lineTo(w - padding.right, y); ctx.stroke();
  }

  // Labels
  ctx.fillStyle = 'rgba(167,169,190,0.6)';
  ctx.font = '11px Inter, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('+1.0', padding.left - 5, padding.top + 4);
  ctx.fillText('0.0', padding.left - 5, padding.top + chartH / 2 + 4);
  ctx.fillText('-1.0', padding.left - 5, padding.top + chartH + 4);

  if (data.length < 2) return;

  // Map data to points
  const points = data.map((d, i) => ({
    x: padding.left + (i / (data.length - 1)) * chartW,
    y: padding.top + ((1 - d.sentiment) / 2) * chartH
  }));

  // Gradient fill
  const gradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartH);
  gradient.addColorStop(0, 'rgba(44,182,125,0.2)');
  gradient.addColorStop(0.5, 'rgba(78,205,196,0.05)');
  gradient.addColorStop(1, 'rgba(255,107,107,0.2)');

  ctx.beginPath();
  ctx.moveTo(points[0].x, padding.top + chartH);
  points.forEach(p => ctx.lineTo(p.x, p.y));
  ctx.lineTo(points[points.length - 1].x, padding.top + chartH);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  // Line
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    const xc = (points[i].x + points[i - 1].x) / 2;
    const yc = (points[i].y + points[i - 1].y) / 2;
    ctx.quadraticCurveTo(points[i - 1].x, points[i - 1].y, xc, yc);
  }
  ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y);
  ctx.strokeStyle = '#4ecdc4';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Dots
  points.forEach((p, i) => {
    const sentiment = data[i].sentiment;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = sentiment > 0.2 ? '#2cb67d' : sentiment < -0.2 ? '#ff6b6b' : '#4ecdc4';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  // Zero line
  const zeroY = padding.top + chartH / 2;
  ctx.beginPath();
  ctx.setLineDash([4, 4]);
  ctx.moveTo(padding.left, zeroY);
  ctx.lineTo(w - padding.right, zeroY);
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.setLineDash([]);
}

// ─── Timeline ────────────────
function renderTimeline(data) {
  const container = document.getElementById('timeline');
  if (data.length === 0) {
    container.innerHTML = '<div class="no-alerts">No conversations yet</div>';
    return;
  }

  container.innerHTML = data.slice().reverse().slice(0, 15).map(d => {
    const dotClass = d.sentiment > 0.2 ? 'positive' : d.sentiment < -0.2 ? 'negative' : '';
    return `
      <div class="timeline-item">
        <div class="timeline-dot ${dotClass}"></div>
        <div>
          <div>Sentiment: ${d.sentiment > 0 ? '+' : ''}${d.sentiment.toFixed(2)} · Response: ${d.responseLength || 0} chars</div>
          <div class="timeline-time">${new Date(d.timestamp).toLocaleString()}</div>
        </div>
      </div>
    `;
  }).join('');
}

// ─── Reminders ────────────────
async function loadReminders() {
  const res = await fetch('/api/reminders', { headers: { 'Authorization': 'Bearer ' + token } });
  const reminders = await res.json();
  const list = document.getElementById('reminderList');

  if (reminders.length === 0) {
    list.innerHTML = '<div class="no-alerts">No reminders set yet</div>';
    return;
  }

  list.innerHTML = reminders.map(r => `
    <div class="reminder-item">
      <div class="reminder-info">
        <div class="reminder-msg">💊 ${r.message}</div>
        <div class="reminder-time">${r.time || 'Not set'} · ${r.repeat} ${r.acknowledged ? '✅' : '⏳'}</div>
      </div>
      <div class="reminder-actions">
        <button class="btn btn-ghost btn-sm btn-icon" onclick="deleteReminder('${r.id}')" title="Delete">🗑</button>
      </div>
    </div>
  `).join('');
}

function showAddReminder() { document.getElementById('reminderModal').classList.add('show'); }
function hideAddReminder() { document.getElementById('reminderModal').classList.remove('show'); }

document.getElementById('reminderForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  await fetch('/api/reminders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
    body: JSON.stringify({
      message: document.getElementById('reminderMsg').value,
      time: document.getElementById('reminderTime').value,
      repeat: document.getElementById('reminderRepeat').value
    })
  });
  hideAddReminder();
  document.getElementById('reminderForm').reset();
  loadReminders();
});

async function deleteReminder(id) {
  await fetch(`/api/reminders/${id}`, {
    method: 'DELETE',
    headers: { 'Authorization': 'Bearer ' + token }
  });
  loadReminders();
}

// ─── WebSocket for Real-time Alerts ────────────────
function connectWS() {
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  ws = new WebSocket(`${protocol}//${location.host}`);

  ws.onopen = () => {
    ws.send(JSON.stringify({ type: 'auth', token }));
  };

  ws.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data);
      if (msg.type === 'escalation_alert') {
        loadAlerts();
        // Show browser notification
        if (Notification.permission === 'granted') {
          new Notification('🚨 Emergency Alert', { body: msg.data.reason || 'A user needs attention' });
        }
      }
    } catch (e) {}
  };

  ws.onclose = () => setTimeout(connectWS, 3000);
}

// Request notification permission
if ('Notification' in window && Notification.permission === 'default') {
  Notification.requestPermission();
}

// ─── Init ────────────────
loadDashboard();
connectWS();
