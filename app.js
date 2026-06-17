/* ============================================================
   CLASSICAL CIPHER VISUALIZER — App Controller
   ============================================================ */

(() => {
  'use strict';

  // ---- State -------------------------------------------------
  let state = {
    cipher:   'caesar',
    monoMap:  'QWERTYUIOPASDFGHJKLZXCVBNM',
  };

  // ---- DOM refs ----------------------------------------------
  const $ = id => document.getElementById(id);
  const cipherTabs   = document.getElementById('cipherTabs');
  const keyConfig    = $('keyConfig');
  const plaintext    = $('plaintext');
  const ciphertext   = $('ciphertext');
  const encryptBtn   = $('encryptBtn');
  const decryptBtn   = $('decryptBtn');
  const resetBtn     = $('resetBtn');
  const copyBtn      = $('copyBtn');
  const swapBtn      = $('swapBtn');
  const vizContainer = $('vizContainer');
  const infoTitle    = $('infoTitle');
  const infoDesc     = $('infoDesc');
  const infoKeySpace = $('infoKeySpace');

  // ---- Cipher metadata ---------------------------------------
  const cipherMeta = {
    caesar: {
      title:    'Caesar Cipher',
      desc:     'Shifts each letter by a fixed number of positions in the alphabet. Named after Julius Caesar, who used it to protect military messages.',
      keySpace: '25 possible keys',
      security: 'Very Low — Brute Force',
      secClass: 'security-low',
    },
    vigenere: {
      title:    'Vigenère Cipher',
      desc:     'Uses a keyword to apply variable Caesar shifts across the message. Each letter of the key shifts the corresponding plaintext letter.',
      keySpace: '26^n for key length n',
      security: 'Low–Medium — Kasiski Attack',
      secClass: 'security-med',
    },
    mono: {
      title:    'Monoalphabetic Cipher',
      desc:     'Replaces each letter with a fixed substitute from a shuffled alphabet. Each plaintext letter always maps to the same ciphertext letter.',
      keySpace: '26! ≈ 4×10²⁶ permutations',
      security: 'Low — Frequency Analysis',
      secClass: 'security-low',
    },
  };

  // ---- Key config templates ----------------------------------
  function buildKeyConfig(cipher) {
    keyConfig.innerHTML = '';

    if (cipher === 'caesar') {
      keyConfig.innerHTML = `
        <label class="key-label">SHIFT VALUE (1–25)</label>
        <input id="caesarShift" type="number" class="cyber-input" min="1" max="25" value="3" />
        <div class="key-hint">Each letter shifts → by this many positions.</div>`;
    }

    else if (cipher === 'vigenere') {
      keyConfig.innerHTML = `
        <label class="key-label">KEYWORD</label>
        <input id="vigKey" type="text" class="cyber-input" placeholder="e.g. SECRET" value="CYBER" maxlength="20" />
        <div class="key-hint">Letters only. Key repeats to match message length.</div>`;
      $('vigKey').addEventListener('input', e => {
        e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
      });
    }

    else if (cipher === 'mono') {
      const defaultKey = state.monoMap;
      const alphabet   = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

      keyConfig.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <label class="key-label">SUBSTITUTION ALPHABET</label>
          <button class="random-btn" id="randomMono">⚄ RANDOMIZE</button>
        </div>
        <div class="mono-grid" id="monoGrid"></div>
        <div class="key-hint">Map each plain letter (top) to its cipher substitute (bottom).</div>`;

      const grid = $('monoGrid');
      for (let i = 0; i < 26; i++) {
        const cell  = document.createElement('div');
        cell.className = 'mono-cell';
        const span  = document.createElement('span');
        span.textContent = alphabet[i];
        const input = document.createElement('input');
        input.type  = 'text';
        input.maxLength = 1;
        input.value = defaultKey[i];
        input.dataset.index = i;
        input.addEventListener('input', handleMonoInput);
        cell.appendChild(input);
        cell.appendChild(span);
        grid.appendChild(cell);
      }

      $('randomMono').addEventListener('click', randomizeMono);
    }
  }

  function handleMonoInput(e) {
    const val = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
    e.target.value = val;
    // Update state
    const arr = getMonoKey().split('');
    arr[parseInt(e.target.dataset.index)] = val || 'A';
    state.monoMap = arr.join('');
  }

  function getMonoKey() {
    const inputs = document.querySelectorAll('#monoGrid input');
    return Array.from(inputs).map(i => i.value.toUpperCase() || 'A').join('');
  }

  function randomizeMono() {
    const alpha  = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const shuffled = [...alpha].sort(() => Math.random() - 0.5);
    const inputs = document.querySelectorAll('#monoGrid input');
    inputs.forEach((inp, i) => { inp.value = shuffled[i]; });
    state.monoMap = shuffled.join('');
  }

  // ---- Get current key values --------------------------------
  function getKey() {
    if (state.cipher === 'caesar') {
      const v = parseInt($('caesarShift')?.value ?? '3', 10);
      return isNaN(v) ? 3 : Math.max(1, Math.min(25, v));
    }
    if (state.cipher === 'vigenere') {
      return ($('vigKey')?.value ?? 'KEY').toUpperCase().replace(/[^A-Z]/g, '') || 'KEY';
    }
    if (state.cipher === 'mono') {
      return getMonoKey();
    }
  }

  // ---- Encrypt / Decrypt -------------------------------------
  function run(mode) {
    const text = plaintext.value.trim();
    if (!text) { showError('Enter some plaintext first.'); return; }

    const key = getKey();

    // Validation
    if (state.cipher === 'vigenere' && (!key || key.length < 1)) {
      showError('Please enter a valid keyword (letters only).'); return;
    }

    let result;
    try {
      if (state.cipher === 'caesar') {
        result = mode === 'encrypt' ? Ciphers.caesar.encrypt(text, key).join('') : Ciphers.caesar.decrypt(text, key).join('');
      } else if (state.cipher === 'vigenere') {
        result = mode === 'encrypt' ? Ciphers.vigenere.encrypt(text, key) : Ciphers.vigenere.decrypt(text, key);
      } else {
        result = mode === 'encrypt' ? Ciphers.mono.encrypt(text, key) : Ciphers.mono.decrypt(text, key);
      }
    } catch(e) {
      showError('Cipher error: ' + e.message);
      return;
    }

    ciphertext.value = result;

    // Visualize
    renderViz(text, key, mode);
  }

  // ---- Visualization dispatcher ------------------------------
  function renderViz(text, key, mode) {
    vizContainer.innerHTML = '';

    if (state.cipher === 'caesar') {
      const steps = Ciphers.caesar.steps(text, key, mode);
      Visualizer.renderCaesar(vizContainer, steps, parseInt(key), mode);
    } else if (state.cipher === 'vigenere') {
      const steps = Ciphers.vigenere.steps(text, key, mode);
      Visualizer.renderVigenere(vizContainer, steps, key, mode);
    } else {
      const steps = Ciphers.mono.steps(text, key, mode);
      Visualizer.renderMono(vizContainer, steps, key);
    }
  }

  // ---- Cipher tab switching ----------------------------------
  function switchCipher(cipher) {
    state.cipher = cipher;

    // Update tabs
    cipherTabs.querySelectorAll('.cipher-tab').forEach(t => {
      t.classList.toggle('active', t.dataset.cipher === cipher);
    });

    // Rebuild key config
    buildKeyConfig(cipher);

    // Update info card
    const meta = cipherMeta[cipher];
    infoTitle.textContent   = meta.title;
    infoDesc.textContent    = meta.desc;
    infoKeySpace.textContent = meta.keySpace;
    const secEl = document.querySelector('.stat-value:last-child');
    if (secEl) {
      secEl.textContent = meta.security;
      secEl.className   = `stat-value ${meta.secClass}`;
    }

    // Reset output & viz
    ciphertext.value = '';
    Visualizer.showPlaceholder(vizContainer, 'Enter a message and click Encrypt or Decrypt to see the cipher in action.');
  }

  // ---- Error display -----------------------------------------
  function showError(msg) {
    vizContainer.innerHTML = `<div class="error-msg">⚠ ${msg}</div>`;
  }

  // ---- Toast -------------------------------------------------
  function showToast(msg) {
    const t = document.createElement('div');
    t.className  = 'toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2400);
  }

  // ---- Event Listeners ---------------------------------------
  cipherTabs.addEventListener('click', e => {
    const tab = e.target.closest('.cipher-tab');
    if (tab) switchCipher(tab.dataset.cipher);
  });

  encryptBtn.addEventListener('click', () => run('encrypt'));
  decryptBtn.addEventListener('click', () => run('decrypt'));

  resetBtn.addEventListener('click', () => {
    plaintext.value   = '';
    ciphertext.value  = '';
    buildKeyConfig(state.cipher);
    Visualizer.showPlaceholder(vizContainer, 'Enter a message and click Encrypt or Decrypt to see the cipher in action.');
  });

  copyBtn.addEventListener('click', () => {
    if (!ciphertext.value) return;
    navigator.clipboard.writeText(ciphertext.value).then(() => showToast('✓ Copied to clipboard'));
  });

  swapBtn.addEventListener('click', () => {
    if (!ciphertext.value) return;
    plaintext.value  = ciphertext.value;
    ciphertext.value = '';
    showToast('Output moved to input');
  });

  // Ctrl+Enter to encrypt
  plaintext.addEventListener('keydown', e => {
    if (e.ctrlKey && e.key === 'Enter') run('encrypt');
  });

  // ---- Init --------------------------------------------------
  buildKeyConfig('caesar');

})();
