/**
 * ui.js
 * DOM manipulation and UI rendering functions.
 */

const UI = (() => {

  // Score ring circumference = 2π × 50 = 314.16
  const RING_CIRCUMFERENCE = 314;

  const STRENGTH_COLORS = {
    weak:   'var(--score-weak)',
    fair:   'var(--score-fair)',
    good:   'var(--accent2)',
    strong: 'var(--accent)',
  };

  const BADGE_CLASSES = {
    weak: 'badge-weak',
    fair: 'badge-fair',
    good: 'badge-good',
    strong: 'badge-strong',
  };

  /**
   * Update all UI elements based on analysis result.
   * @param {object} result
   */
  function updateAnalysis(result) {
    if (!result) {
      resetUI();
      return;
    }

    const { score, strength, strengthLevel, metrics, suggestions } = result;
    const color = STRENGTH_COLORS[strengthLevel] || STRENGTH_COLORS.weak;

    // Score ring
    const offset = RING_CIRCUMFERENCE - (score / 100) * RING_CIRCUMFERENCE;
    const ring = document.getElementById('ringFill');
    ring.style.strokeDashoffset = offset;
    ring.style.stroke = color;

    // Score number
    document.getElementById('scoreText').textContent = score;

    // Strength bar
    const bar = document.getElementById('strengthBar');
    bar.style.width = `${score}%`;
    bar.style.background = color;

    // Strength label
    document.getElementById('strengthLabel').textContent = strength;

    // Metric cards
    updateMetric('length',  metrics.length);
    updateMetric('upper',   metrics.upper);
    updateMetric('lower',   metrics.lower);
    updateMetric('numbers', metrics.numbers);
    updateMetric('special', metrics.special);
    updateMetric('entropy', metrics.entropy);
    updateMetric('crack',   metrics.crack);
    updateMetric('reuse',   metrics.reuse);

    // Suggestions
    const card = document.getElementById('suggestionsCard');
    const list = document.getElementById('suggestionsList');
    if (suggestions.length > 0) {
      card.style.display = 'block';
      list.innerHTML = suggestions.map(s => `<li>${s}</li>`).join('');
    } else {
      card.style.display = 'none';
    }
  }

  /**
   * Update a single metric card.
   * @param {string} key
   * @param {object} metric - { value, pass, warn, label }
   */
  function updateMetric(key, metric) {
    const card = document.getElementById(`m-${key}`);
    const valEl = document.getElementById(`val-${key}`);
    const stEl = document.getElementById(`st-${key}`);

    if (!card || !valEl || !stEl) return;

    valEl.textContent = metric.value;
    stEl.textContent = metric.label || '';

    card.classList.remove('pass', 'fail', 'warn');
    if (metric.warn) {
      card.classList.add('warn');
    } else if (metric.pass) {
      card.classList.add('pass');
    } else {
      card.classList.add('fail');
    }
  }

  /**
   * Render generated alternative passwords.
   * @param {string[]} passwords
   */
  function renderGeneratedPasswords(passwords) {
    const container = document.getElementById('generatedPasswords');
    container.innerHTML = passwords.map((p, i) => `
      <div class="gen-pass-item">
        <span>${p}</span>
        <button class="copy-btn" onclick="copyToClipboard('${escapeAttr(p)}', this)">Copy</button>
      </div>
    `).join('');
  }

  /**
   * Render password history list.
   * @param {object[]} history
   */
  function renderHistory(history) {
    const el = document.getElementById('historyList');
    if (!history || history.length === 0) {
      el.innerHTML = '<div class="history-empty">No passwords saved yet. Analyze a password and click "Save to History".</div>';
      return;
    }

    el.innerHTML = history.map(item => {
      const date = new Date(item.timestamp);
      const dateStr = date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return `
        <div class="history-item">
          <div>
            <div class="history-pass">${escapeHtml(item.masked)}</div>
            <div class="history-meta">Saved: ${dateStr}</div>
          </div>
          <div style="display:flex;align-items:center;gap:0.8rem">
            <span style="font-family:var(--font-mono);font-size:0.8rem;color:var(--muted)">${item.score}/100</span>
            <span class="history-badge ${BADGE_CLASSES[item.strength] || 'badge-weak'}">${item.strength}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  /**
   * Reset the UI to empty state.
   */
  function resetUI() {
    document.getElementById('ringFill').style.strokeDashoffset = RING_CIRCUMFERENCE;
    document.getElementById('ringFill').style.stroke = 'var(--score-weak)';
    document.getElementById('scoreText').textContent = '0';
    document.getElementById('strengthBar').style.width = '0%';
    document.getElementById('strengthLabel').textContent = 'Awaiting input...';
    document.getElementById('suggestionsCard').style.display = 'none';

    ['length','upper','lower','numbers','special','entropy','crack','reuse'].forEach(key => {
      const card = document.getElementById(`m-${key}`);
      const valEl = document.getElementById(`val-${key}`);
      const stEl = document.getElementById(`st-${key}`);
      if (card) card.classList.remove('pass','fail','warn');
      if (valEl) valEl.textContent = '—';
      if (stEl) stEl.textContent = '';
    });
  }

  /**
   * Show a toast notification.
   * @param {string} message
   */
  function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
  }

  // Helpers
  function escapeHtml(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }
  function escapeAttr(str) {
    return str.replace(/'/g, "\\'");
  }

  return {
    updateAnalysis,
    renderGeneratedPasswords,
    renderHistory,
    resetUI,
    showToast,
  };
})();
