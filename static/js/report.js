// ============================================================
// Water Problem Reporting — report.js
// DOM manipulation + LocalStorage
// ============================================================

const STORAGE_KEY = 'aquawise_reports';

const SOLUTIONS = {
  'Pipe Leakage'      : 'Close the main valve immediately and report to your local municipal authority. Use a pipe clamp as a short-term fix.',
  'Borewell Dry'      : 'Arrange an emergency water tanker. Check local groundwater depth report and consider rainwater harvesting.',
  'No Water Supply'   : 'Store water in containers if supply is intermittent. Report to the water board and check for scheduled maintenance.',
  'Water Contamination': 'Boil all drinking water for at least 5 minutes. Use a certified water filter. Report to health authorities immediately.',
};

const SEV_COLOR = { 'Low': '#4ade80', 'Medium': '#fbbf24', 'High': '#f87171' };

document.addEventListener('DOMContentLoaded', renderReports);

async function submitReport() {
  const name     = document.getElementById('repName').value.trim();
  const location = document.getElementById('repLocation').value.trim();
  const problem  = document.getElementById('repProblem').value;
  const desc     = document.getElementById('repDesc').value.trim();
  const severity = document.getElementById('repSeverity').value;
  const errEl    = document.getElementById('repError');

  errEl.style.display = 'none';
  if (!name || !location) {
    errEl.textContent = 'Please enter your name and location.';
    errEl.style.display = 'block';
    return;
  }

  let solution = SOLUTIONS[problem] || 'Please report to your local municipal water authority.';

  try {
    const res = await fetch('/api/suggest-solution', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ problem_type: problem.toLowerCase() })
    });
    if (res.ok) {
      const data = await res.json();
      solution = data.solution || solution;
    }
  } catch (e) {
    console.warn('Using local solution map.');
  }

  const report = {
    id: Date.now(),
    name, location, problem, desc, severity, solution,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  const existing = getReports();
  existing.unshift(report);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));

  renderReports();

  document.getElementById('solutionText').textContent = solution;
  const sBox = document.getElementById('solutionBox');
  sBox.classList.add('show');

  document.getElementById('repName').value = '';
  document.getElementById('repLocation').value = '';
  document.getElementById('repDesc').value = '';
}

function getReports() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}

function renderReports() {
  const reports = getReports();
  const tbody   = document.getElementById('reportTableBody');
  const empty   = document.getElementById('emptyState');
  const counter = document.getElementById('reportCount');

  counter.textContent = reports.length;

  if (reports.length === 0) {
    tbody.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';

  tbody.innerHTML = reports.map(r => `
    <tr>
      <td>
        <div style="font-weight:500; font-size:.78rem; color:#eeeeee;">${escHtml(r.location)}</div>
        <div style="color:#777; font-size:.68rem;">${escHtml(r.name)} · ${r.time}</div>
      </td>
      <td style="font-size:.78rem; color:#eeeeee;">${escHtml(r.problem)}</td>
      <td style="font-size:.75rem; font-weight:500; color:${SEV_COLOR[r.severity] || '#eeeeee'};">${r.severity}</td>
      <td style="font-size:.75rem; color:#777777;">${escHtml(r.solution)}</td>
    </tr>
  `).join('');
}

function clearReports() {
  if (confirm('Clear all reports from this device?')) {
    localStorage.removeItem(STORAGE_KEY);
    renderReports();
    document.getElementById('solutionBox').classList.remove('show');
  }
}

function escHtml(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str || ''));
  return div.innerHTML;
}
