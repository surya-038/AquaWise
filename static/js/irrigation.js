// ============================================================
// Smart Irrigation Optimizer — irrigation.js
// ============================================================

async function analyzeIrrigation() {
  const crop        = document.getElementById('cropType').value;
  const soil        = document.getElementById('soilType').value;
  const temperature = parseFloat(document.getElementById('temperature').value);
  const rainfall    = parseFloat(document.getElementById('rainfall').value);
  const landArea    = parseFloat(document.getElementById('landArea').value);
  const errEl       = document.getElementById('irrError');

  errEl.style.display = 'none';
  if (!landArea || landArea <= 0) {
    errEl.textContent = 'Please enter a valid land area greater than 0.';
    errEl.style.display = 'block';
    return;
  }

  try {
    const response = await fetch('/api/irrigation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ crop_type: crop, soil_type: soil, temperature, rainfall, land_area: landArea })
    });
    const data = await response.json();

    document.getElementById('resWaterPerSqm').textContent = data.water_per_sqm;
    document.getElementById('resDailyWater').textContent  = data.daily_water;
    document.getElementById('resMethod').textContent      = data.irrigation_method;
    document.getElementById('resCrop').textContent        = data.crop;
    document.getElementById('resMethod2').textContent     = data.irrigation_method;
    document.getElementById('resTip').textContent         = '– ' + data.saving_tip;
    document.getElementById('barLabel').textContent       = data.daily_water + ' litres / day';

    const maxBar = Math.ceil(data.daily_water * 1.5);
    document.getElementById('barMax').textContent       = maxBar + ' L';
    document.getElementById('waterBar').style.width     = Math.min((data.daily_water / maxBar) * 100, 100) + '%';

    document.getElementById('irrPlaceholder').style.display = 'none';
    document.getElementById('irrResult').style.display      = 'block';

  } catch (err) {
    errEl.textContent = 'Could not connect to the server. Please ensure Flask is running.';
    errEl.style.display = 'block';
  }
}
