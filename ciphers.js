/* ============================================================
   CLASSICAL CIPHER IMPLEMENTATIONS
   ============================================================ */

const Ciphers = (() => {

  // ---- Caesar ------------------------------------------------
  const caesar = {
    encrypt(text, shift) {
      shift = ((parseInt(shift, 10) % 26) + 26) % 26;
      return text.split('').map(ch => shiftChar(ch, shift));
    },
    decrypt(text, shift) {
      shift = ((parseInt(shift, 10) % 26) + 26) % 26;
      return text.split('').map(ch => shiftChar(ch, 26 - shift));
    },
    steps(text, shift, mode) {
      shift = ((parseInt(shift, 10) % 26) + 26) % 26;
      const effectiveShift = mode === 'decrypt' ? (26 - shift) : shift;
      return text.split('').filter(ch => /[a-zA-Z]/.test(ch)).slice(0, 20).map(ch => {
        const upper  = ch.toUpperCase();
        const idx    = upper.charCodeAt(0) - 65;
        const newIdx = (idx + effectiveShift) % 26;
        return {
          plain:  upper,
          cipher: String.fromCharCode(65 + newIdx),
          fromIdx: idx,
          toIdx:   newIdx,
        };
      });
    }
  };

  function shiftChar(ch, shift) {
    if (/[a-z]/.test(ch)) return String.fromCharCode(((ch.charCodeAt(0) - 97 + shift) % 26) + 97);
    if (/[A-Z]/.test(ch)) return String.fromCharCode(((ch.charCodeAt(0) - 65 + shift) % 26) + 65);
    return ch;
  }

  // ---- Vigenère ----------------------------------------------
  const vigenere = {
    encrypt(text, key) {
      if (!key || !/[a-zA-Z]/.test(key)) return text;
      key = key.toUpperCase().replace(/[^A-Z]/g, '');
      let ki = 0;
      return text.split('').map(ch => {
        if (/[a-zA-Z]/.test(ch)) {
          const upper   = ch.toUpperCase();
          const plain   = upper.charCodeAt(0) - 65;
          const keyShift = key.charCodeAt(ki % key.length) - 65;
          ki++;
          const encChar = String.fromCharCode(((plain + keyShift) % 26) + 65);
          return /[a-z]/.test(ch) ? encChar.toLowerCase() : encChar;
        }
        return ch;
      }).join('');
    },
    decrypt(text, key) {
      if (!key || !/[a-zA-Z]/.test(key)) return text;
      key = key.toUpperCase().replace(/[^A-Z]/g, '');
      let ki = 0;
      return text.split('').map(ch => {
        if (/[a-zA-Z]/.test(ch)) {
          const upper   = ch.toUpperCase();
          const cipher  = upper.charCodeAt(0) - 65;
          const keyShift = key.charCodeAt(ki % key.length) - 65;
          ki++;
          const decChar = String.fromCharCode(((cipher - keyShift + 26) % 26) + 65);
          return /[a-z]/.test(ch) ? decChar.toLowerCase() : decChar;
        }
        return ch;
      }).join('');
    },
    steps(text, key, mode) {
      if (!key || !/[a-zA-Z]/.test(key)) return [];
      key = key.toUpperCase().replace(/[^A-Z]/g, '');
      let ki = 0;
      return text.split('').filter(ch => /[a-zA-Z]/.test(ch)).slice(0, 12).map(ch => {
        const upper    = ch.toUpperCase();
        const plain    = upper.charCodeAt(0) - 65;
        const keyChar  = key[ki % key.length];
        const keyShift = keyChar.charCodeAt(0) - 65;
        ki++;
        let result, formula;
        if (mode === 'decrypt') {
          result  = String.fromCharCode(((plain - keyShift + 26) % 26) + 65);
          formula = `(${plain} - ${keyShift} + 26) mod 26 = ${((plain - keyShift + 26) % 26)}`;
        } else {
          result  = String.fromCharCode(((plain + keyShift) % 26) + 65);
          formula = `(${plain} + ${keyShift}) mod 26 = ${(plain + keyShift) % 26}`;
        }
        return { plain: upper, keyChar, keyShift, result, formula };
      });
    }
  };

  // ---- Monoalphabetic ----------------------------------------
  function buildMonoMap(substitutionKey) {
    const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const enc   = {};
    const dec   = {};
    const key26 = normalizeMono(substitutionKey);
    for (let i = 0; i < 26; i++) {
      enc[alpha[i]]             = key26[i];
      enc[alpha[i].toLowerCase()] = key26[i].toLowerCase();
      dec[key26[i]]             = alpha[i];
      dec[key26[i].toLowerCase()] = alpha[i].toLowerCase();
    }
    return { enc, dec };
  }

  function normalizeMono(key) {
    // Fill any missing letters
    const alpha  = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const k      = key.toUpperCase().replace(/[^A-Z]/g, '');
    const seen   = new Set(k.split(''));
    const remain = alpha.split('').filter(c => !seen.has(c));
    const full   = (k + remain.join('')).slice(0, 26);
    return full.padEnd(26, alpha).slice(0, 26);
  }

  const mono = {
    encrypt(text, key) {
      const { enc } = buildMonoMap(key);
      return text.split('').map(ch => enc[ch] ?? ch).join('');
    },
    decrypt(text, key) {
      const { dec } = buildMonoMap(key);
      return text.split('').map(ch => dec[ch] ?? ch).join('');
    },
    getMap(key) {
      return normalizeMono(key);
    },
    steps(text, key, mode) {
      const { enc, dec } = buildMonoMap(key);
      const map = mode === 'decrypt' ? dec : enc;
      return text.split('').filter(ch => /[a-zA-Z]/.test(ch)).slice(0, 20).map(ch => ({
        plain:  ch.toUpperCase(),
        cipher: (map[ch] ?? ch).toUpperCase(),
      }));
    }
  };

  return { caesar, vigenere, mono, normalizeMono };
})();
