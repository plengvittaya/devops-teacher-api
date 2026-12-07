export function renderDashboardHtml(): string {
  return `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>227302 DevOps — Live Student Leaderboard</title>
  <style>
    :root {
      --bg: #0b1120;
      --surface: #1e293b;
      --surface-alt: #0f172a;
      --border: #334155;
      --text: #f8fafc;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --green: #10b981;
      --gold: #fbbf24;
      --silver: #cbd5e1;
      --bronze: #d97706;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      background: radial-gradient(circle at top, #172554 0%, var(--bg) 55%);
      color: var(--text);
      min-height: 100vh;
      padding: 2rem 2.5rem;
    }
    .container { max-width: 1200px; margin: 0 auto; }
    header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 1.5rem;
      margin-bottom: 2rem;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid var(--border);
    }
    .title-group h1 {
      margin: 0;
      font-size: 2.2rem;
      letter-spacing: -0.02em;
      background: linear-gradient(90deg, #38bdf8, #818cf8);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .title-group p { margin: 0.4rem 0 0; color: var(--muted); font-size: 1.1rem; }
    .stats-bar { display: flex; gap: 1rem; align-items: center; }
    .stat-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 0.9rem 1.5rem;
      text-align: center;
      min-width: 150px;
    }
    .stat-card .num { font-size: 2rem; font-weight: 800; color: var(--accent); line-height: 1.1; }
    .stat-card .lbl { font-size: 0.85rem; color: var(--muted); margin-top: 0.25rem; }
    .live-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.4);
      color: #6ee7b7;
      padding: 0.45rem 1rem;
      border-radius: 999px;
      font-weight: 600;
      font-size: 0.95rem;
    }
    .dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--green);
      animation: pulse 1.6s infinite;
    }
    @keyframes pulse {
      0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
      70% { transform: scale(1); box-shadow: 0 0 0 8px rgba(16, 185, 129, 0); }
      100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
    }
    .board {
      background: rgba(30, 41, 59, 0.85);
      backdrop-filter: blur(10px);
      border: 1px solid var(--border);
      border-radius: 18px;
      overflow: hidden;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
    }
    table { width: 100%; border-collapse: collapse; text-align: left; }
    th {
      background: var(--surface-alt);
      color: var(--muted);
      font-size: 0.95rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding: 1.15rem 1.5rem;
      border-bottom: 1px solid var(--border);
    }
    td {
      padding: 1.15rem 1.5rem;
      font-size: 1.25rem;
      border-bottom: 1px solid rgba(51, 65, 85, 0.6);
    }
    tr:last-child td { border-bottom: none; }
    tr.row-new { animation: flashRow 1.5s ease-out; }
    @keyframes flashRow {
      0% { background-color: rgba(56, 189, 248, 0.35); }
      100% { background-color: transparent; }
    }
    .rank { font-weight: 800; width: 90px; }
    .rank-1 { color: var(--gold); font-size: 1.5rem; }
    .rank-2 { color: var(--silver); font-size: 1.4rem; }
    .rank-3 { color: var(--bronze); font-size: 1.35rem; }
    .student-id { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: var(--accent); font-weight: 600; }
    .visits-badge {
      display: inline-block;
      background: rgba(56, 189, 248, 0.15);
      border: 1px solid rgba(56, 189, 248, 0.35);
      color: #7dd3fc;
      font-weight: 700;
      padding: 0.3rem 0.9rem;
      border-radius: 999px;
      font-size: 1.15rem;
    }
    .time { color: var(--muted); font-size: 1rem; }
    .empty {
      text-align: center;
      padding: 4rem 2rem;
      color: var(--muted);
      font-size: 1.25rem;
    }
    .controls {
      margin-top: 1.2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: var(--muted);
      font-size: 0.9rem;
    }
    button {
      background: var(--surface);
      color: var(--text);
      border: 1px solid var(--border);
      padding: 0.5rem 1rem;
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.9rem;
    }
    button:hover { border-color: var(--accent); color: var(--accent); }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div class="title-group">
        <h1>227302 DevOps — Live CI/CD Check-in Board</h1>
        <p>GitHub Actions → GitHub Pages → Centralized TypeScript API</p>
      </div>
      <div class="stats-bar">
        <div class="live-pill"><span class="dot"></span> Auto-refresh 3s</div>
        <div class="stat-card">
          <div class="num" id="totalStudents">0</div>
          <div class="lbl">นิสิตที่ส่งงานสำเร็จ</div>
        </div>
        <div class="stat-card">
          <div class="num" id="totalRequests">0</div>
          <div class="lbl">จำนวน Request รวม</div>
        </div>
      </div>
    </header>

    <div class="board">
      <table>
        <thead>
          <tr>
            <th>อันดับ</th>
            <th>รหัสนิสิต</th>
            <th>ชื่อ - นามสกุล</th>
            <th>จำนวนเช็กอิน (Visits)</th>
            <th>อัปเดตล่าสุด</th>
          </tr>
        </thead>
        <tbody id="tbody">
          <tr><td colspan="5" class="empty">กำลังรอข้อมูลการเชื่อมต่อจาก GitHub Pages ของนิสิต...</td></tr>
        </tbody>
      </table>
    </div>

    <div class="controls">
      <span id="lastUpdated">อัปเดตล่าสุด: -</span>
      <div>
        <button onclick="fetchLeaderboard()">รีเฟรชทันที</button>
      </div>
    </div>
  </div>

  <script>
    let previousCounts = {};

    function formatRank(idx) {
      if (idx === 0) return '<span class="rank-1">🥇 #1</span>';
      if (idx === 1) return '<span class="rank-2">🥈 #2</span>';
      if (idx === 2) return '<span class="rank-3">🥉 #3</span>';
      return '#' + (idx + 1);
    }

    function formatTime(iso) {
      if (!iso) return '-';
      try {
        return new Date(iso).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      } catch {
        return iso;
      }
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    async function fetchLeaderboard() {
      try {
        const res = await fetch('/leaderboard');
        const data = await res.json();
        const students = data.students || [];

        document.getElementById('totalStudents').textContent = students.length;
        const totalReq = students.reduce((sum, s) => sum + (s.visits || 0), 0);
        document.getElementById('totalRequests').textContent = totalReq;

        const tbody = document.getElementById('tbody');
        if (students.length === 0) {
          tbody.innerHTML = '<tr><td colspan="5" class="empty">ยังไม่มีนิสิตเช็กอิน — รอการยิง API จาก GitHub Pages...</td></tr>';
        } else {
          tbody.innerHTML = students.map((s, idx) => {
            const prev = previousCounts[s.studentId];
            const isUpdated = prev === undefined || s.visits > prev;
            return '<tr class="' + (isUpdated ? 'row-new' : '') + '">' +
              '<td class="rank">' + formatRank(idx) + '</td>' +
              '<td class="student-id">' + escapeHtml(s.studentId) + '</td>' +
              '<td><strong>' + escapeHtml(s.name) + '</strong></td>' +
              '<td><span class="visits-badge">' + s.visits + ' ครั้ง</span></td>' +
              '<td class="time">' + formatTime(s.lastSeen) + '</td>' +
            '</tr>';
          }).join('');
        }

        const nextCounts = {};
        students.forEach(s => { nextCounts[s.studentId] = s.visits; });
        previousCounts = nextCounts;

        document.getElementById('lastUpdated').textContent =
          'อัปเดตล่าสุด: ' + new Date().toLocaleTimeString('th-TH');
      } catch (err) {
        console.error('Failed to fetch leaderboard:', err);
      }
    }

    fetchLeaderboard();
    setInterval(fetchLeaderboard, 3000);
  </script>
</body>
</html>`;
}
