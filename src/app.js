/**
 * app.js
 * Main application controller.
 * Wires together the analyzer, database, and UI modules.
 */

// ===== State =====
let currentResult = null;
let debounceTimer = null;
let isPasswordVisible = false;

// ===== Init =====
window.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('passwordInput');
  input.addEventListener('input', onPasswordInput);
  renderHistory();
});

// ===== Password Input Handler =====
function onPasswordInput() {
  const password = document.getElementById('passwordInput').value;

  clearTimeout(debounceTimer);

  if (!password) {
    currentResult = null;
    UI.resetUI();
    return;
  }

  // Debounce 200ms for snappy feel without hammering crypto ops
  debounceTimer = setTimeout(async () => {
    const history = DB.getHashes();
    currentResult = await Analyzer.analyze(password, history);
    UI.updateAnalysis(currentResult);

    // Auto-generate alternatives on first analysis or strength change
    if (currentResult) {
      generateAlternatives();
    }
  }, 200);
}

// ===== Toggle Password Visibility =====
function toggleVisibility() {
  const input = document.getElementById('passwordInput');
  isPasswordVisible = !isPasswordVisible;
  input.type = isPasswordVisible ? 'text' : 'password';

  // Update icon
  const icon = document.getElementById('eyeIcon');
  if (isPasswordVisible) {
    icon.innerHTML = `
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7
           a9.956 9.956 0 012.293-3.95m3.475-2.6A9.956 9.956 0 0112 5
           c4.478 0 8.268 2.943 9.542 7a9.98 9.98 0 01-1.69 3.232
           M3 3l18 18"/>
    `;
  } else {
    icon.innerHTML = `
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542
           7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
    `;
  }
}

// ===== Generate Alternative Passwords =====
function generateAlternatives() {
  const alternatives = [];

  // Option 1: Fully random strong password
  alternatives.push(CryptoUtils.generateSecurePassword(20, {
    useUpper: true, useLower: true, useNumbers: true, useSpecial: true,
  }));

  // Option 2: Random without special chars (some sites don't allow them)
  alternatives.push(CryptoUtils.generateSecurePassword(24, {
    useUpper: true, useLower: true, useNumbers: true, useSpecial: false,
  }));

  // Option 3: Memorable passphrase
  alternatives.push(CryptoUtils.generatePassphrase(4));

  UI.renderGeneratedPasswords(alternatives);
}

// ===== Copy to Clipboard =====
function copyToClipboard(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    const orig = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => btn.textContent = orig, 1500);
    UI.showToast('Copied to clipboard!');
  }).catch(() => {
    UI.showToast('Copy failed — please copy manually.');
  });
}

// ===== Save to History =====
async function saveToHistory() {
  const password = document.getElementById('passwordInput').value;
  if (!password) {
    UI.showToast('Enter a password first.');
    return;
  }
  if (!currentResult) {
    UI.showToast('Wait for analysis to complete.');
    return;
  }

  DB.save(currentResult.hash, password, currentResult);
  UI.showToast('Saved to history! ✓');
  renderHistory();
}

// ===== Clear Input =====
function clearInput() {
  document.getElementById('passwordInput').value = '';
  currentResult = null;
  UI.resetUI();
  document.getElementById('suggestionsCard').style.display = 'none';
}

// ===== History Render =====
function renderHistory() {
  const history = DB.getHistory();
  UI.renderHistory(history);
}

// ===== Clear History =====
function clearHistory() {
  if (confirm('Clear all password history? This cannot be undone.')) {
    DB.clearAll();
    UI.showToast('History cleared.');
    renderHistory();
  }
}

// ===== Navigation =====
function showSection(name) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

  document.getElementById(name).classList.add('active');

  const btns = document.querySelectorAll('.nav-btn');
  btns.forEach(b => {
    if (b.getAttribute('onclick') === `showSection('${name}')`) {
      b.classList.add('active');
    }
  });

  if (name === 'history') renderHistory();
}
