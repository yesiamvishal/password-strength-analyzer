/**
 * db.js
 * Simple localStorage-based "database" for password history.
 * Stores only SHA-256 hashes (never plaintext passwords).
 *
 * For the display/UI history, we store masked versions + score info.
 * Real implementation would use IndexedDB or a backend DB.
 */

const DB = (() => {
  const HASH_KEY = 'passguard_hashes';
  const HISTORY_KEY = 'passguard_history';
  const MAX_HISTORY = 50;

  /**
   * Load all stored hashes (for reuse detection).
   * @returns {string[]}
   */
  function getHashes() {
    try {
      return JSON.parse(localStorage.getItem(HASH_KEY) || '[]');
    } catch {
      return [];
    }
  }

  /**
   * Load display history (masked passwords + metadata).
   * @returns {object[]}
   */
  function getHistory() {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    } catch {
      return [];
    }
  }

  /**
   * Save a password's hash and display record.
   * @param {string} hash - SHA-256 hash
   * @param {string} password - original password (used to create masked version)
   * @param {object} result - analysis result
   */
  function save(hash, password, result) {
    // Store hash for reuse detection
    const hashes = getHashes();
    if (!hashes.includes(hash)) {
      hashes.unshift(hash);
      if (hashes.length > MAX_HISTORY) hashes.pop();
      localStorage.setItem(HASH_KEY, JSON.stringify(hashes));
    }

    // Store display record (masked password)
    const masked = maskPassword(password);
    const history = getHistory();
    // Avoid duplicate entries for same hash
    const exists = history.some(h => h.hash === hash);
    if (!exists) {
      history.unshift({
        hash,
        masked,
        score: result.score,
        strength: result.strengthLevel,
        timestamp: new Date().toISOString(),
      });
      if (history.length > MAX_HISTORY) history.pop();
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    }
  }

  /**
   * Create a partially masked version of a password for display.
   * Shows first 2 and last 2 chars, masks the rest.
   * @param {string} password
   * @returns {string}
   */
  function maskPassword(password) {
    if (password.length <= 4) return '*'.repeat(password.length);
    return password[0] + password[1] + '*'.repeat(Math.max(2, password.length - 4)) + password[password.length - 2] + password[password.length - 1];
  }

  /**
   * Clear all stored data.
   */
  function clearAll() {
    localStorage.removeItem(HASH_KEY);
    localStorage.removeItem(HISTORY_KEY);
  }

  return { getHashes, getHistory, save, clearAll };
})();
