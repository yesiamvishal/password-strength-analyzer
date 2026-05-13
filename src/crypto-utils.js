/**
 * crypto-utils.js
 * Cryptographic utility functions for password analysis.
 * Uses the Web Crypto API (built into modern browsers) — no external dependencies.
 */

const CryptoUtils = (() => {

  /**
   * SHA-256 hash a string using the Web Crypto API.
   * Returns a hex string.
   * @param {string} str
   * @returns {Promise<string>}
   */
  async function sha256(str) {
    const encoder = new TextEncoder();
    const data = encoder.encode(str);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Calculate Shannon entropy for a string.
   * Entropy = -Σ p(x) * log2(p(x))
   * Higher entropy = more randomness = harder to crack.
   * @param {string} str
   * @returns {number} bits of entropy
   */
  function shannonEntropy(str) {
    if (!str || str.length === 0) return 0;
    const freq = {};
    for (const ch of str) {
      freq[ch] = (freq[ch] || 0) + 1;
    }
    let entropy = 0;
    const len = str.length;
    for (const count of Object.values(freq)) {
      const p = count / len;
      entropy -= p * Math.log2(p);
    }
    return entropy * len; // total bits
  }

  /**
   * Calculate the theoretical character pool size.
   * @param {string} password
   * @returns {number}
   */
  function getCharPoolSize(password) {
    let pool = 0;
    if (/[a-z]/.test(password)) pool += 26;
    if (/[A-Z]/.test(password)) pool += 26;
    if (/[0-9]/.test(password)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(password)) pool += 32; // common special chars
    return pool;
  }

  /**
   * Estimate crack time in seconds given entropy bits.
   * Assumes 10 billion guesses/second (modern GPU cluster).
   * @param {number} entropyBits
   * @returns {number} seconds to crack
   */
  function estimateCrackTime(entropyBits) {
    // 10^10 guesses per second (GPU cluster)
    const guessesPerSecond = 1e10;
    // average case = half of total combinations
    const totalCombinations = Math.pow(2, entropyBits);
    return totalCombinations / (2 * guessesPerSecond);
  }

  /**
   * Format seconds into a human-readable time string.
   * @param {number} seconds
   * @returns {string}
   */
  function formatCrackTime(seconds) {
    if (seconds < 1) return 'Instantly';
    if (seconds < 60) return `${Math.round(seconds)} seconds`;
    if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
    if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
    if (seconds < 2592000) return `${Math.round(seconds / 86400)} days`;
    if (seconds < 31536000) return `${Math.round(seconds / 2592000)} months`;
    if (seconds < 31536000 * 1000) return `${Math.round(seconds / 31536000)} years`;
    if (seconds < 31536000 * 1e6) return `${(seconds / 31536000 / 1000).toFixed(1)}K years`;
    if (seconds < 31536000 * 1e9) return `${(seconds / 31536000 / 1e6).toFixed(1)}M years`;
    return 'Heat death of universe 🌌';
  }

  /**
   * Generate a cryptographically random password.
   * @param {number} length
   * @param {object} options
   * @returns {string}
   */
  function generateSecurePassword(length = 20, options = {}) {
    const {
      useUpper = true,
      useLower = true,
      useNumbers = true,
      useSpecial = true,
    } = options;

    let charset = '';
    if (useLower) charset += 'abcdefghijkmnopqrstuvwxyz'; // no l
    if (useUpper) charset += 'ABCDEFGHJKLMNPQRSTUVWXYZ';  // no I, O
    if (useNumbers) charset += '23456789';                  // no 0, 1
    if (useSpecial) charset += '!@#$%^&*-_+=?';

    if (!charset) charset = 'abcdefghijklmnopqrstuvwxyz';

    const values = new Uint32Array(length);
    crypto.getRandomValues(values);
    return Array.from(values, v => charset[v % charset.length]).join('');
  }

  /**
   * Generate a memorable passphrase (word-based).
   * @param {number} wordCount
   * @returns {string}
   */
  function generatePassphrase(wordCount = 4) {
    const words = [
      'amber','blaze','coral','delta','eagle','frost','globe','haven',
      'ivory','jade','kite','lunar','maple','noble','ocean','prism',
      'quartz','river','solar','tiger','ultra','vapor','whale','xenon',
      'yacht','zeal','arrow','brave','crown','drift','ember','flash',
      'grace','hive','icon','jewel','karma','lance','mango','nexus',
      'onyx','pixel','quest','raven','storm','torch','unity','vivid',
      'wrath','axiom','brick','cloak','dusk','forge','ghost','helix'
    ];
    const nums = new Uint32Array(wordCount);
    crypto.getRandomValues(nums);
    const selectedWords = Array.from(nums, v => words[v % words.length]);
    // Add a number and special char for extra strength
    const extra = new Uint32Array(2);
    crypto.getRandomValues(extra);
    const num = extra[0] % 100;
    const specials = '!@#$%';
    const sp = specials[extra[1] % specials.length];
    return `${selectedWords.join('-')}${num}${sp}`;
  }

  return {
    sha256,
    shannonEntropy,
    getCharPoolSize,
    estimateCrackTime,
    formatCrackTime,
    generateSecurePassword,
    generatePassphrase,
  };
})();
