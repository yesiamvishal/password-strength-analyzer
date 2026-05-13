/**
 * analyzer.js
 * Core password analysis engine.
 * Evaluates strength across multiple dimensions and returns a comprehensive report.
 */

const Analyzer = (() => {

  // Common patterns that weaken passwords
  const COMMON_PATTERNS = [
    /^(.)\1+$/,           // all same character: aaaaaa
    /^(..)\1+$/,          // repeating pair: ababab
    /012|123|234|345|456|567|678|789|890/,   // sequential numbers
    /abc|bcd|cde|def|efg|fgh|ghi|hij|ijk/i, // sequential letters
    /qwerty|asdf|zxcv|qazwsx|1qaz|2wsx/i,   // keyboard patterns
  ];

  // Common weak passwords list (subset for demo)
  const BLACKLIST = new Set([
    'password','password1','password123','123456','12345678','qwerty',
    'abc123','letmein','monkey','1234567','dragon','master','sunshine',
    'princess','welcome','shadow','superman','michael','football','baseball',
    'iloveyou','trustno1','654321','login','admin','hello','pass','test',
    'passw0rd','p@ssword','p@ssw0rd','password!','Password1','Password123',
  ]);

  /**
   * Main analysis function.
   * @param {string} password
   * @param {string[]} history - hashed previously used passwords
   * @returns {object} analysis result
   */
  async function analyze(password, history = []) {
    if (!password) return null;

    const len = password.length;
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumbers = /[0-9]/.test(password);
    const hasSpecial = /[^a-zA-Z0-9]/.test(password);

    // Count unique characters
    const uniqueChars = new Set(password).size;
    const uniqueRatio = uniqueChars / len;

    // Character pool and entropy
    const charPool = CryptoUtils.getCharPoolSize(password);
    const theoreticalEntropy = len * Math.log2(charPool || 1);
    const actualEntropy = CryptoUtils.shannonEntropy(password);

    // Use theoretical entropy for crack time (conservative)
    const crackSecs = CryptoUtils.estimateCrackTime(theoreticalEntropy);
    const crackTimeStr = CryptoUtils.formatCrackTime(crackSecs);

    // Pattern checks
    const hasCommonPattern = COMMON_PATTERNS.some(p => p.test(password));
    const isBlacklisted = BLACKLIST.has(password.toLowerCase());

    // Hash for reuse check
    const hash = await CryptoUtils.sha256(password);
    const isReused = history.includes(hash);

    // --- SCORING ---
    let score = 0;
    const penalties = [];
    const suggestions = [];

    // Length (max 30 pts)
    if (len >= 20) { score += 30; }
    else if (len >= 16) { score += 24; }
    else if (len >= 12) { score += 18; }
    else if (len >= 8)  { score += 10; }
    else if (len >= 6)  { score += 4;  }
    if (len < 12) suggestions.push(`Increase length to at least 12 characters (currently ${len}).`);
    if (len < 8)  suggestions.push('Extremely short passwords can be cracked instantly.');

    // Complexity (max 40 pts — 10 each)
    if (hasUpper) score += 10; else suggestions.push('Add uppercase letters (A–Z).');
    if (hasLower) score += 10; else suggestions.push('Add lowercase letters (a–z).');
    if (hasNumbers) score += 10; else suggestions.push('Add numbers (0–9).');
    if (hasSpecial) score += 10; else suggestions.push('Add special characters (!@#$%^&*).');

    // Entropy (max 20 pts)
    if (theoreticalEntropy >= 80)      score += 20;
    else if (theoreticalEntropy >= 60) score += 15;
    else if (theoreticalEntropy >= 40) score += 10;
    else if (theoreticalEntropy >= 25) score += 5;
    if (theoreticalEntropy < 40) suggestions.push('Increase password complexity to improve entropy.');

    // Uniqueness / history (max 10 pts)
    if (!isReused) score += 10;
    else { suggestions.push('This password has been used before. Choose a unique one.'); }

    // Penalties
    if (hasCommonPattern) {
      score = Math.max(0, score - 20);
      penalties.push('Contains common patterns (sequential/repeating characters).');
      suggestions.push('Avoid sequential or repeating patterns (e.g., "abc", "111").');
    }
    if (isBlacklisted) {
      score = Math.max(0, score - 30);
      penalties.push('This is a commonly known weak password.');
      suggestions.push('Do NOT use this password — it appears on breach lists.');
    }
    if (uniqueRatio < 0.6) {
      score = Math.max(0, score - 10);
      penalties.push('Too many repeated characters.');
      suggestions.push('Use more varied characters with fewer repeats.');
    }

    score = Math.min(100, Math.max(0, Math.round(score)));

    // Strength label
    let strength, strengthLevel;
    if (score >= 80)      { strength = 'Strong 💪';     strengthLevel = 'strong'; }
    else if (score >= 60) { strength = 'Good 👍';       strengthLevel = 'good'; }
    else if (score >= 40) { strength = 'Fair ⚠️';       strengthLevel = 'fair'; }
    else                  { strength = 'Weak ❌';        strengthLevel = 'weak'; }

    return {
      score,
      strength,
      strengthLevel,
      hash,
      metrics: {
        length: { value: len, pass: len >= 12, label: len >= 20 ? 'Excellent' : len >= 12 ? 'Good' : len >= 8 ? 'Weak' : 'Too Short' },
        upper:   { value: hasUpper ? '✓ Present' : '✗ Missing', pass: hasUpper, label: hasUpper ? 'Good' : 'Missing' },
        lower:   { value: hasLower ? '✓ Present' : '✗ Missing', pass: hasLower, label: hasLower ? 'Good' : 'Missing' },
        numbers: { value: hasNumbers ? '✓ Present' : '✗ Missing', pass: hasNumbers, label: hasNumbers ? 'Good' : 'Missing' },
        special: { value: hasSpecial ? '✓ Present' : '✗ Missing', pass: hasSpecial, label: hasSpecial ? 'Good' : 'Missing' },
        entropy: {
          value: `${theoreticalEntropy.toFixed(1)} bits`,
          pass: theoreticalEntropy >= 60,
          warn: theoreticalEntropy >= 40 && theoreticalEntropy < 60,
          label: theoreticalEntropy >= 80 ? 'Excellent' : theoreticalEntropy >= 60 ? 'Good' : theoreticalEntropy >= 40 ? 'Fair' : 'Low',
        },
        crack: {
          value: crackTimeStr,
          pass: crackSecs > 31536000 * 100,   // 100+ years
          warn: crackSecs > 86400 && crackSecs <= 31536000 * 100,
          label: crackSecs > 31536000 * 100 ? 'Very Hard' : crackSecs > 86400 ? 'Moderate' : crackSecs > 3600 ? 'Easy' : 'Instant',
        },
        reuse: {
          value: isReused ? '⚠ Reused' : '✓ Unique',
          pass: !isReused,
          label: isReused ? 'Reused!' : 'Unique',
        },
      },
      suggestions,
      penalties,
      isBlacklisted,
      hasCommonPattern,
      theoreticalEntropy,
      crackSecs,
    };
  }

  return { analyze };
})();
