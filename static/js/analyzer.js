// ============================================================
// Household Water Usage Analyzer — analyzer.js
// ============================================================

async function analyzeUsage() {
  const members = parseInt(document.getElementById('members').value);
  const bath    = document.getElementById('bathType').value;
  const laundry = parseInt(document.getElementById('laundry').value) || 0;
  const kitchen = parseInt(document.getElementById('kitchen').value) || 0;
  const garden  = parseInt(document.getElementById('garden').value)  || 0;
  const errEl   = document.getElementById('anaError');

  errEl.style.display = 'none';
  if (!members || members < 1) {
    errEl.textContent = 'Please enter a valid number of family members.';
    errEl.style.display = 'block';
    return;
  }

  try {
    const res  = await fetch('/api/analyze-usage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ members, bath_type: bath, laundry_per_week: laundry, kitchen_usage: kitchen, garden_usage: garden })
    });
    const data = await res.json();

    document.getElementById('statTotal').textContent       = data.total_daily;
    document.getElementById('statRecommended').textContent = data.recommended;
    document.getElementById('statSavings').textContent     = data.savings;

    const maxVal = Math.max(data.total_daily, data.recommended) * 1.1 || 1;
    document.getElementById('vsMax').textContent         = Math.ceil(maxVal) + ' L';
    document.getElementById('usageBar').style.width      = (data.total_daily / maxVal * 100).toFixed(1) + '%';
    document.getElementById('recBar').style.width        = (data.recommended  / maxVal * 100).toFixed(1) + '%';

    const bd    = data.breakdown;
    const total = data.total_daily || 1;

    const items = [
      { label: '🚿 Bathing',    val: bd.bathing    },
      { label: '🚽 Sanitation', val: bd.sanitation },
      { label: '🥤 Drinking',   val: bd.drinking   },
      { label: '👕 Laundry',    val: bd.laundry    },
      { label: '🍳 Kitchen',    val: bd.kitchen    },
      { label: '🌿 Garden',     val: bd.garden     },
    ];

    document.getElementById('breakdownBars').innerHTML = items.map((item, i) => `
      <div style="margin-bottom:${i === items.length - 1 ? '0' : '8px'};">
        <div style="display:flex; justify-content:space-between; font-size:.68rem; color:#777777; margin-bottom:3px;">
          <span>${item.label}</span><span>${item.val} L</span>
        </div>
        <div style="background:#2e2e2e; border-radius:999px; height:4px; overflow:hidden;">
          <div style="height:100%; border-radius:999px; background:#3b82f6; width:${(item.val / total * 100).toFixed(1)}%; transition:width .6s ease;"></div>
        </div>
      </div>
    `).join('');

    document.getElementById('tipsList').innerHTML = data.tips.map(tip => `
      <div style="border-top:1px solid #2e2e2e; padding:7px 0; font-size:.82rem; color:#777777; display:flex; gap:8px;">
        <span style="color:#3b82f6; flex-shrink:0;">–</span>${tip}
      </div>
    `).join('');

    document.getElementById('anaPlaceholder').style.display = 'none';
    document.getElementById('anaResult').style.display      = 'block';

  } catch (err) {
    errEl.textContent = 'Could not connect to the server. Please ensure Flask is running.';
    errEl.style.display = 'block';
  }
}
