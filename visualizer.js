/* ============================================================
   VISUALIZER MODULE
   ============================================================ */

const Visualizer = (() => {
  const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  // ---- Caesar ------------------------------------------------
  function renderCaesar(container, steps, shift, mode) {
    const effectiveShift = mode === 'decrypt' ? (26 - shift) % 26 : shift;
    container.innerHTML = '';

    const wrap = el('div', 'caesar-viz');

    // Big shift display
    const shiftRow = el('div', 'shift-display');
    shiftRow.innerHTML = `
      <span class="shift-label">${mode === 'decrypt' ? 'REVERSE SHIFT' : 'SHIFT'}</span>
      <span class="shift-arrow">${mode === 'decrypt' ? '←' : '→'}</span>
      <span class="shift-val">${effectiveShift}</span>
      <span class="shift-label">POSITIONS</span>`;
    wrap.appendChild(shiftRow);

    // Alphabet rows (plain + shifted)
    const usedPlain  = new Set(steps.map(s => s.fromIdx));
    const usedCipher = new Set(steps.map(s => s.toIdx));

    const rowA = el('div');
    const lA = el('div', 'row-label'); lA.textContent = 'PLAIN ALPHABET'; rowA.appendChild(lA);
    const alphaRow = el('div', 'alphabet-row');
    for (let i = 0; i < 26; i++) {
      const c = el('div', 'alpha-cell' + (usedPlain.has(i) ? ' highlighted' : ''));
      c.textContent = ALPHA[i];
      alphaRow.appendChild(c);
    }
    rowA.appendChild(alphaRow);
    wrap.appendChild(rowA);

    const rowB = el('div');
    const lB = el('div', 'row-label'); lB.textContent = 'CIPHER ALPHABET'; rowB.appendChild(lB);
    const shiftRow2 = el('div', 'alphabet-row');
    for (let i = 0; i < 26; i++) {
      const shifted = (i + effectiveShift) % 26;
      const c = el('div', 'alpha-cell' + (usedCipher.has(i) ? ' shifted' : ''));
      c.textContent = ALPHA[shifted];
      shiftRow2.appendChild(c);
    }
    rowB.appendChild(shiftRow2);
    wrap.appendChild(rowB);

    // Character pairs
    if (steps.length > 0) {
      const pairsLabel = el('div', 'row-label');
      pairsLabel.textContent = 'CHARACTER SUBSTITUTIONS';
      wrap.appendChild(pairsLabel);

      const pairs = el('div', 'cipher-pairs');
      steps.forEach((s, i) => {
        setTimeout(() => {
          const row = el('div', 'pair-row');
          const cls = mode === 'decrypt' ? ' decrypting' : '';
          row.innerHTML = `
            <span class="pair-plain">${s.plain}</span>
            <span class="pair-arrow">${mode === 'decrypt' ? '←' : '→'} +${effectiveShift}</span>
            <span class="pair-cipher${cls}">${s.cipher}</span>`;
          pairs.appendChild(row);
        }, i * 60);
      });
      wrap.appendChild(pairs);
    }

    container.appendChild(wrap);
  }

  // ---- Vigenère ----------------------------------------------
  function renderVigenere(container, steps, key, mode) {
    container.innerHTML = '';
    if (!steps.length) { showPlaceholder(container, 'Enter text and a key to visualize the cipher.'); return; }

    const wrap = el('div', 'vig-viz');
    const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, '');

    // Key cycling display
    const keyLabel = el('div', 'row-label'); keyLabel.textContent = 'KEY CYCLING';
    wrap.appendChild(keyLabel);

    const keyCycle = el('div', 'key-cycle');
    steps.forEach((s, i) => {
      const chip = el('div', `key-chip${s.keyChar === s.keyChar ? '' : ''}`);
      chip.innerHTML = `<strong>${s.keyChar}</strong> <small style="opacity:.5">+${s.keyShift}</small>`;
      keyCycle.appendChild(chip);
    });
    wrap.appendChild(keyCycle);

    // Step details
    const stepLabel = el('div', 'row-label'); stepLabel.textContent = 'SUBSTITUTION STEPS';
    wrap.appendChild(stepLabel);

    const stepsDiv = el('div', 'vig-steps');
    steps.forEach((s, i) => {
      setTimeout(() => {
        const row = el('div', 'vig-step');
        row.innerHTML = `
          <span class="vs-plain" title="Plain">${s.plain}</span>
          <span class="vs-key"   title="Key char">${s.keyChar}</span>
          <span class="vs-formula">${s.formula}</span>
          <span class="vs-result" title="Result">${s.result}</span>`;
        stepsDiv.appendChild(row);
      }, i * 70);
    });
    wrap.appendChild(stepsDiv);

    // Mini Vigenère square for first step
    const tableLabel = el('div', 'row-label'); tableLabel.textContent = `TABULA RECTA — First Pair: ${steps[0].plain} + ${steps[0].keyChar}`;
    wrap.appendChild(tableLabel);
    wrap.appendChild(buildVigTable(steps[0]));

    container.appendChild(wrap);
  }

  function buildVigTable(step) {
    const plainIdx = step.plain.charCodeAt(0) - 65;
    const keyIdx   = step.keyChar.charCodeAt(0) - 65;
    const resultIdx = step.result.charCodeAt(0) - 65;

    const wrapper = el('div', 'vig-table-wrapper');
    const table   = el('table', 'vig-table');

    // Header row
    const thead = el('tr');
    const corner = el('th'); corner.textContent = ''; thead.appendChild(corner);
    // Show a range of 7 columns around the key column
    const colRange = range7(keyIdx);
    colRange.forEach(ci => {
      const th = el('th');
      th.textContent = ALPHA[ci];
      if (ci === keyIdx) th.style.color = 'var(--purple)';
      thead.appendChild(th);
    });
    table.appendChild(thead);

    // Show rows around the plain row
    const rowRange = range7(plainIdx);
    rowRange.forEach(ri => {
      const tr = el('tr');
      const rh = el('td', 'row-head'); rh.textContent = ALPHA[ri];
      if (ri === plainIdx) rh.style.color = 'var(--cyan)';
      tr.appendChild(rh);

      colRange.forEach(ci => {
        const td = el('td');
        const val = (ri + ci) % 26;
        td.textContent = ALPHA[val];
        if (ri === plainIdx && ci === keyIdx) {
          td.className = 'highlight-result';
        } else if (ri === plainIdx) {
          td.className = 'highlight-plain';
        } else if (ci === keyIdx) {
          td.className = 'highlight-key';
        }
        tr.appendChild(td);
      });
      table.appendChild(tr);
    });

    wrapper.appendChild(table);
    return wrapper;
  }

  function range7(center) {
    const start = Math.max(0, Math.min(center - 3, 19));
    return Array.from({length: 7}, (_, i) => start + i);
  }

  // ---- Monoalphabetic ----------------------------------------
  function renderMono(container, steps, key) {
    container.innerHTML = '';
    const wrap = el('div', 'mono-viz');
    const key26 = Ciphers.normalizeMono(key);

    // Used letters
    const usedLetters = new Set(steps.map(s => s.plain));

    // Substitution alphabet table
    const tLabel = el('div', 'row-label'); tLabel.textContent = 'SUBSTITUTION ALPHABET';
    wrap.appendChild(tLabel);

    // First 13 letters
    const half1 = buildSubTable(key26, usedLetters, 0, 13);
    const half2 = buildSubTable(key26, usedLetters, 13, 26);
    wrap.appendChild(half1);
    wrap.appendChild(half2);

    // Pairs
    if (steps.length > 0) {
      const pLabel = el('div', 'row-label'); pLabel.textContent = 'CHARACTER MAPPING';
      wrap.appendChild(pLabel);
      const pairs = el('div', 'cipher-pairs');
      steps.forEach((s, i) => {
        setTimeout(() => {
          const row = el('div', 'pair-row');
          row.innerHTML = `
            <span class="pair-plain">${s.plain}</span>
            <span class="pair-arrow">→</span>
            <span class="pair-cipher">${s.cipher}</span>`;
          pairs.appendChild(row);
        }, i * 55);
      });
      wrap.appendChild(pairs);
    }

    container.appendChild(wrap);
  }

  function buildSubTable(key26, usedLetters, from, to) {
    const table = el('div', 'sub-table');
    for (let i = from; i < to; i++) {
      const pair = el('div', `sub-pair${usedLetters.has(ALPHA[i]) ? ' used' : ''}`);
      const plain = el('div', 'sub-plain'); plain.textContent = ALPHA[i];
      const arr   = el('div', 'sub-arrow-col'); arr.textContent = '↓';
      const cipher = el('div', 'sub-cipher-out'); cipher.textContent = key26[i];
      pair.appendChild(plain);
      pair.appendChild(arr);
      pair.appendChild(cipher);
      table.appendChild(pair);
    }
    return table;
  }

  // ---- Helpers -----------------------------------------------
  function el(tag, cls) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    return e;
  }

  function showPlaceholder(container, msg) {
    container.innerHTML = `
      <div class="viz-placeholder">
        <div class="placeholder-icon">◈</div>
        <p>${msg}</p>
      </div>`;
  }

  return { renderCaesar, renderVigenere, renderMono, showPlaceholder };
})();
