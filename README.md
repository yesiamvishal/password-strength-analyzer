# 🔐 PassGuard — Password Strength Analyzer

A sleek, privacy-first password strength analyzer that runs entirely in your browser. No data is ever sent to a server.

![PassGuard Screenshot](assets/preview.png)

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Web Crypto API](https://img.shields.io/badge/Web%20Crypto%20API-Built--in-blueviolet)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔍 **Real-time Analysis** | Instant feedback as you type with debounced input |
| 📊 **Strength Score** | 0–100 score based on multiple weighted criteria |
| 📏 **Length Check** | Evaluates password length with clear recommendations |
| 🔠 **Complexity Check** | Detects uppercase, lowercase, numbers, and special characters |
| 🎲 **Entropy Calculation** | Computes both theoretical and Shannon entropy in bits |
| ⏱️ **Crack Time Estimate** | Realistic GPU-based crack time estimate (10B guesses/sec) |
| 🚫 **Common Password Blacklist** | Checks against known weak/breached passwords |
| 🔁 **Pattern Detection** | Identifies sequential, repeating, and keyboard patterns |
| ♻️ **Reuse Detection** | SHA-256-based history check to prevent password reuse |
| 💡 **Smart Suggestions** | Targeted improvement tips based on weaknesses found |
| 🔑 **Password Generator** | Generates 3 alternatives: random strong, alphanumeric, and passphrase |
| 📜 **Local History** | Masked password history stored in browser localStorage |
| 🔒 **100% Private** | All processing in-browser; no network requests for analysis |

---

## 🚀 Live Demo

> Open `index.html` directly in your browser — no server required!

---

## 📁 Project Structure

```
password-strength-analyzer/
├── index.html              # Main HTML entry point
├── src/
│   ├── style.css           # Full CSS styling (dark theme, animations)
│   ├── crypto-utils.js     # Web Crypto API utilities (hashing, entropy, generator)
│   ├── analyzer.js         # Core password analysis engine
│   ├── db.js               # localStorage-based password history "database"
│   ├── ui.js               # DOM manipulation and rendering functions
│   └── app.js              # Main application controller (event wiring)
├── assets/                 # Screenshots, icons
├── LICENSE                 # MIT License
└── README.md               # This file
```

---

## 🧠 How Scoring Works

The total score is out of **100 points** across four dimensions:

### 1. Length — 30 points
| Length | Points |
|---|---|
| 20+ characters | 30 |
| 16–19 characters | 24 |
| 12–15 characters | 18 |
| 8–11 characters | 10 |
| 6–7 characters | 4 |
| < 6 characters | 0 |

### 2. Complexity — 40 points (10 each)
- Uppercase letters (A–Z)
- Lowercase letters (a–z)
- Digits (0–9)
- Special characters (!@#$%^&* etc.)

### 3. Entropy — 20 points
Theoretical entropy is calculated as:
```
entropy = length × log₂(charPoolSize)
```
| Entropy | Points |
|---|---|
| ≥ 80 bits | 20 |
| 60–79 bits | 15 |
| 40–59 bits | 10 |
| 25–39 bits | 5 |
| < 25 bits | 0 |

### 4. Uniqueness — 10 points
- Password not found in local history: **+10 pts**
- Reused password: **+0 pts** + warning shown

### Penalties
| Issue | Penalty |
|---|---|
| Common patterns (abc, 111, qwerty) | −20 pts |
| On known breached password blacklist | −30 pts |
| Too many repeated characters (< 60% unique) | −10 pts |

### Strength Levels
| Score | Level |
|---|---|
| 80–100 | 💪 Strong |
| 60–79 | 👍 Good |
| 40–59 | ⚠️ Fair |
| 0–39 | ❌ Weak |

---

## 🔐 Cryptography Concepts Used

### SHA-256 Hashing (Web Crypto API)
Passwords are never stored in plaintext. Only their SHA-256 hashes are saved to localStorage for reuse detection:

```javascript
const hashBuffer = await crypto.subtle.digest('SHA-256', data);
```

This is a one-way function — the original password cannot be recovered from the hash.

### Shannon Entropy
Measures the actual randomness/unpredictability of a string:

```
H = -Σ p(x) × log₂(p(x))
```

Where `p(x)` is the probability of each character appearing.

### Theoretical Entropy
Measures the strength of the character pool used:

```
E = length × log₂(pool_size)
```

Where `pool_size` depends on which character sets are used (26 lowercase + 26 uppercase + 10 digits + 32 special = 94 max).

### Crack Time Estimation
Based on a modern GPU cluster performing **10 billion guesses per second**:

```
crack_time = 2^entropy / (2 × 10^10) seconds
```

---

## 🛡️ Password Security Best Practices

1. **Length beats complexity** — a 20-character lowercase passphrase beats a complex 8-character password.
2. **Use a passphrase** — `correct-horse-battery-staple` is both strong and memorable.
3. **Never reuse passwords** — a breach on one site exposes all accounts sharing that password.
4. **Use a password manager** — Bitwarden (free), 1Password, or KeePass.
5. **Enable 2FA** — even a compromised password can't access an account with 2FA enabled.
6. **Avoid personal info** — names, birthdays, pet names are guessed quickly.

---

## 💻 Getting Started

### Option 1: Open Directly
```bash
# Just open index.html in any modern browser
open index.html         # macOS
start index.html        # Windows
xdg-open index.html     # Linux
```

### Option 2: Local Dev Server
```bash
# Python 3
python -m http.server 8080

# Node.js (npx)
npx serve .

# Then open http://localhost:8080
```

### Option 3: GitHub Pages
After uploading to GitHub, enable Pages in **Settings → Pages → Deploy from branch (main)**. Your live URL will be:
```
https://<your-username>.github.io/password-strength-analyzer/
```

---

## 🌐 Browser Compatibility

| Browser | Support |
|---|---|
| Chrome 80+ | ✅ Full |
| Firefox 75+ | ✅ Full |
| Safari 14+ | ✅ Full |
| Edge 80+ | ✅ Full |

**Requires:** Web Crypto API (`crypto.subtle`) and localStorage — both available in all modern browsers.

---

## 🛠️ Extending the Project

### Add a Backend (Node.js + SQLite)
Replace `db.js` localStorage calls with API requests to a backend:
```js
// Example: POST /api/save-hash
await fetch('/api/save-hash', {
  method: 'POST',
  body: JSON.stringify({ hash }),
});
```

### Add HaveIBeenPwned API Integration
Check if a password hash prefix appears in breach databases:
```js
const prefix = hash.substring(0, 5).toUpperCase();
const res = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);
```
*(Uses k-anonymity — only the first 5 chars of the hash are sent.)*

### Add More Common Passwords
Expand the `BLACKLIST` Set in `analyzer.js` with data from:
- [SecLists](https://github.com/danielmiessler/SecLists/tree/master/Passwords)
- [Have I Been Pwned top passwords](https://haveibeenpwned.com/Passwords)

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for full details.

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'Add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📚 Learning Resources

- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [NIST Password Guidelines (SP 800-63B)](https://pages.nist.gov/800-63-3/sp800-63b.html)
- [Web Crypto API — MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)
- [Have I Been Pwned](https://haveibeenpwned.com/)
- [How Passwords Are Cracked — Computerphile](https://www.youtube.com/watch?v=7U-RbOKanYs)

---

*Built for learning password security concepts and basic cryptography. Open source and privacy-first.*
