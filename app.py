# ============================================================
# AI Water Crisis Awareness and Management System
# Flask Backend - app.py
# ============================================================

from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

# ── Home Page ──────────────────────────────────────────────
@app.route('/')
def home():
    return render_template('home.html')

# ── Module 1 : Smart Irrigation Optimizer ─────────────────
@app.route('/irrigation')
def irrigation():
    return render_template('irrigation.html')

@app.route('/api/irrigation', methods=['POST'])
def irrigation_api():
    """
    Simple rule-based AI logic to estimate irrigation needs.
    Inputs : crop_type, soil_type, temperature, rainfall, land_area
    Returns: irrigation_method, water_per_sqm, daily_water, saving_tip
    """
    data = request.get_json()

    crop      = data.get('crop_type', '').lower()
    soil      = data.get('soil_type', '').lower()
    temp      = float(data.get('temperature', 25))
    rainfall  = float(data.get('rainfall', 0))
    area      = float(data.get('land_area', 1))

    # ── Base water requirement per sq-meter/day (liters) ──
    crop_base = {
        'rice'        : 6.0,
        'wheat'       : 3.5,
        'sugarcane'   : 5.5,
        'cotton'      : 4.0,
        'maize'       : 3.0,
        'vegetables'  : 4.5,
        'pulses'      : 2.5,
    }
    base_water = crop_base.get(crop, 4.0)

    # ── Soil adjustment ───────────────────────────────────
    soil_factor = {
        'sandy'  : 1.3,   # drains fast → more water
        'loamy'  : 1.0,
        'clay'   : 0.8,   # retains water
        'silt'   : 0.9,
    }
    factor = soil_factor.get(soil, 1.0)

    # ── Temperature adjustment ────────────────────────────
    if temp > 35:
        factor *= 1.2
    elif temp < 20:
        factor *= 0.85

    # ── Rainfall reduction ────────────────────────────────
    rain_reduction = min(rainfall * 0.05, base_water * 0.5)

    water_per_sqm = round(max(base_water * factor - rain_reduction, 0.5), 2)
    daily_water   = round(water_per_sqm * area, 1)

    # ── Recommended irrigation method ────────────────────
    if crop in ['rice', 'sugarcane']:
        method = 'Flood Irrigation'
    elif crop in ['vegetables', 'pulses']:
        method = 'Drip Irrigation'
    elif crop in ['wheat', 'maize']:
        method = 'Sprinkler Irrigation'
    else:
        method = 'Drip Irrigation'

    # ── Water-saving tip ──────────────────────────────────
    if water_per_sqm > 5:
        tip = 'Consider mulching to reduce evaporation and switch to drip irrigation.'
    elif rainfall > 10:
        tip = 'Good rainfall detected — reduce irrigation frequency this week.'
    else:
        tip = 'Irrigate early morning or late evening to minimise evaporation losses.'

    return jsonify({
        'crop'            : crop.capitalize(),
        'irrigation_method': method,
        'water_per_sqm'   : water_per_sqm,
        'daily_water'     : daily_water,
        'saving_tip'      : tip
    })

# ── Module 2 : Water Problem Reporting ────────────────────
@app.route('/report')
def report():
    return render_template('report.html')

@app.route('/api/suggest-solution', methods=['POST'])
def suggest_solution():
    """
    Rule-based AI: return a temporary solution for a problem type.
    """
    data         = request.get_json()
    problem_type = data.get('problem_type', '').lower()

    solutions = {
        'pipe leakage'       : 'Close the main valve immediately and report to your local municipal authority. Use a pipe clamp as a short-term fix.',
        'borewell dry'       : 'Arrange an emergency water tanker. Check local groundwater depth report and consider rainwater harvesting.',
        'no water supply'    : 'Store water in containers if supply is intermittent. Report to the water board and check for scheduled maintenance.',
        'water contamination': 'Boil all drinking water for at least 5 minutes. Use a certified water filter. Report to health authorities immediately.',
    }

    solution = solutions.get(problem_type, 'Please report to your local municipal water authority for immediate assistance.')
    return jsonify({'solution': solution})

# ── Module 3 : Household Water Usage Analyzer ─────────────
@app.route('/analyzer')
def analyzer():
    return render_template('analyzer.html')

@app.route('/api/analyze-usage', methods=['POST'])
def analyze_usage():
    """
    Calculate daily household water usage and savings potential.
    """
    data    = request.get_json()
    members = int(data.get('members', 1))
    bath    = data.get('bath_type', 'bucket').lower()    # bucket | shower
    laundry = int(data.get('laundry_per_week', 1))       # washes/week
    kitchen = int(data.get('kitchen_usage', 20))          # liters/day
    garden  = int(data.get('garden_usage', 0))            # liters/day

    # ── Per-person water constants (liters) ───────────────
    BATH_BUCKET  = 20
    BATH_SHOWER  = 50
    DRINKING     = 3       # per person
    SANITATION   = 15      # per person (toilet flushes etc.)
    LAUNDRY_WASH = 60      # per wash cycle

    bath_total    = (BATH_SHOWER if bath == 'shower' else BATH_BUCKET) * members
    drinking      = DRINKING * members
    sanitation    = SANITATION * members
    laundry_daily = round((laundry * LAUNDRY_WASH) / 7, 1)

    total_daily = bath_total + drinking + sanitation + laundry_daily + kitchen + garden

    # ── Recommended daily usage: 135 L/person (WHO guideline) ─
    recommended = 135 * members

    savings = max(round(total_daily - recommended, 1), 0)

    # ── Tips ──────────────────────────────────────────────
    tips = []
    if bath == 'shower':
        tips.append('Switch from shower to bucket bath to save ~30 L per person/day.')
    if laundry > 4:
        tips.append('Reduce laundry frequency — run full loads only (saves ~30–60 L/wash).')
    if garden > 20:
        tips.append('Use drip irrigation or a watering can instead of a hose for gardening.')
    if kitchen > 30:
        tips.append('Turn off the tap while washing dishes; use a basin instead.')
    tips.append('Fix any leaking taps — a dripping tap wastes up to 20 L/day.')
    tips.append('Reuse cooking/rinsing water to water plants.')

    return jsonify({
        'total_daily' : round(total_daily, 1),
        'recommended' : recommended,
        'savings'     : savings,
        'breakdown'   : {
            'bathing'   : bath_total,
            'drinking'  : drinking,
            'sanitation': sanitation,
            'laundry'   : laundry_daily,
            'kitchen'   : kitchen,
            'garden'    : garden,
        },
        'tips': tips
    })

# ── Run ───────────────────────────────────────────────────
if __name__ == '__main__':
    app.run(debug=True)
