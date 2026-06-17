# Classical Cipher Visualizer

A sleek, cyberpunk-themed single-page web application for visualizing classical ciphers — Caesar, Vigenère, and Monoalphabetic Substitution.

## Features

- **Caesar Cipher** — Shift-based encryption with live alphabet visualization
- **Vigenère Cipher** — Keyword-based cipher with Tabula Recta grid
- **Monoalphabetic Cipher** — Full alphabet substitution with randomizer
- Step-by-step visual breakdown for every operation
- Encrypt, Decrypt, Copy, Swap, and Reset actions
- Cyberpunk dark theme with neon cyan & purple accents
- Fully responsive (desktop + mobile)

## How to Run

### Option 1 — Open directly (no server needed)
```bash
# Just double-click index.html, or:
open index.html          # macOS
start index.html         # Windows
xdg-open index.html      # Linux
```

### Option 2 — Local HTTP server (recommended for best performance)

**Using Python (built-in, no install needed):**
```bash
cd classical-cipher-visualizer
python3 -m http.server 8080
# Then open: http://localhost:8080
```

**Using Node.js (npx):**
```bash
cd classical-cipher-visualizer
npx serve .
# Then open the URL shown in terminal
```

**Using VS Code:**
Install the "Live Server" extension, right-click `index.html` → Open with Live Server.

## File Structure

```
classical-cipher-visualizer/
├── index.html      — App shell & layout
├── styles.css      — Cyberpunk theme & all styles
├── ciphers.js      — Cipher algorithms (Caesar, Vigenère, Mono)
├── visualizer.js   — Step-by-step visual renderers
├── app.js          — UI controller & event wiring
└── README.md       — This file
```

## Usage Tips

- Press **Ctrl+Enter** in the plaintext box to quickly encrypt
- Use **"Use as Input"** to chain cipher operations
- **Randomize** the Monoalphabetic key for a fresh substitution alphabet
- The Vigenère visualizer shows the Tabula Recta for the first character pair
