/* Giả lập các dịch vụ Google Apps Script trong trình duyệt (chỉ dùng cho bản demo / kiểm thử). */
(function (G) {
  const KEY = G.__MOCK_KEY || 'nhatro_demo_v1';
  const LAT = G.__MOCK_LAT == null ? 120 : G.__MOCK_LAT;
  let DB = null;
  try { DB = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (!DB) DB = { sheets: {}, order: [], props: {}, files: {}, folders: {} };
  G.__mockDB = () => DB;
  G.__mockPersist = function () { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) {} };
  /* kiểm thử: tắt bảng “Có gì mới” tự bật sau đăng nhập (giaodien_test bật lại để kiểm tra riêng) */
  G.__mockReset = function () { try { localStorage.removeItem(KEY); localStorage.setItem('nt_test_khong_bao', '1'); } catch (e) {} };

  /* ---- SHA-256 đồng bộ ---- */
  function sha256(bytes) {
    const K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
    let H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const l = bytes.length, withPad = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(withPad);
    m.set(bytes); m[l] = 0x80;
    const bits = l * 8; for (let i = 0; i < 4; i++) m[withPad - 1 - i] = (bits >>> (8 * i)) & 255;
    const w = new Uint32Array(64), ror = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < withPad; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = (m[o + 4 * i] << 24) | (m[o + 4 * i + 1] << 16) | (m[o + 4 * i + 2] << 8) | m[o + 4 * i + 3];
      for (let i = 16; i < 64; i++) { const s0 = ror(w[i - 15], 7) ^ ror(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = ror(w[i - 2], 17) ^ ror(w[i - 2], 19) ^ (w[i - 2] >>> 10); w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0; }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = ror(e, 6) ^ ror(e, 11) ^ ror(e, 25), ch = (e & f) ^ (~e & g), t1 = (h + S1 + ch + K[i] + w[i]) | 0;
        const S0 = ror(a, 2) ^ ror(a, 13) ^ ror(a, 22), mj = (a & b) ^ (a & c) ^ (b & c), t2 = (S0 + mj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H = H.map((x, i) => (x + [a, b, c, d, e, f, g, h][i]) | 0);
    }
    const out = [];
    H.forEach(x => { for (let i = 3; i >= 0; i--) { const v = (x >>> (8 * i)) & 255; out.push(v > 127 ? v - 256 : v); } });
    return out;
  }

  /* ---- Bảng tính ---- */
  class Range {
    constructor(sh, r, c, nr, nc) { this.sh = sh; this.r = r; this.c = c; this.nr = nr || 1; this.nc = nc || 1; }
    getValues() {
      const out = [];
      for (let i = 0; i < this.nr; i++) { const row = this.sh.d.rows[this.r - 1 + i] || []; const o = []; for (let j = 0; j < this.nc; j++) { const v = row[this.c - 1 + j]; o.push(v === undefined || v === null ? '' : v); } out.push(o); }
      return out;
    }
    setValues(v) {
      if (this.r - 1 + v.length > this.sh.d.maxRows) throw new Error('The coordinates of the range are outside the dimensions of the sheet.');
      v.forEach((row, i) => { const R = this.sh.d.rows[this.r - 1 + i] = this.sh.d.rows[this.r - 1 + i] || []; row.forEach((x, j) => R[this.c - 1 + j] = x); });
      return this;
    }
    setValue(x) { return this.setValues([[x]]); }
    clearContent() { for (let i = 0; i < this.nr; i++) { const R = this.sh.d.rows[this.r - 1 + i]; if (R) for (let j = 0; j < this.nc; j++) R[this.c - 1 + j] = ''; } return this; }
    setNumberFormat() { return this; } setNumberFormats() { return this; } setFontWeight() { return this; } setBackground() { return this; }
  }
  class Sheet {
    constructor(ss, name) { this.ss = ss; this.name = name; this.d = ss.store.sheets[name]; }
    getName() { return this.name; }
    getLastRow() { const r = this.d.rows; let n = r.length; while (n > 0 && !(r[n - 1] || []).some(v => v !== '' && v != null)) n--; return n; }
    getLastColumn() { return this.d.rows.reduce((a, r) => Math.max(a, (r || []).reduce((m, v, i) => v !== '' && v != null ? i + 1 : m, 0)), 0); }
    getMaxRows() { return this.d.maxRows; }
    insertRowsAfter(a, n) { this.d.maxRows += n; return this; }
    getRange(r, c, nr, nc) { return new Range(this, r, c, nr, nc); }
    appendRow(row) { const n = this.getLastRow(); if (n + 1 > this.d.maxRows) this.d.maxRows = n + 1; this.d.rows[n] = row.slice(); return this; }
    deleteRow(r) { this.d.rows.splice(r - 1, 1); return this; }
    setFrozenRows() { return this; } autoResizeColumns() { return this; }
    setName(n) { const s = this.ss.store.sheets; s[n] = s[this.name]; delete s[this.name]; const o = this.ss.store.order; o[o.indexOf(this.name)] = n; this.name = n; return this; }
  }
  class Spreadsheet {
    constructor(store, id) { this.store = store; this.id = id; }
    getId() { return this.id; }
    getName() { return this.name || 'Dữ liệu nhà trọ'; }
    getUrl() { return 'https://docs.google.com/spreadsheets/d/' + this.id + '/edit'; }
    getSheetByName(n) { return this.store.sheets[n] ? new Sheet(this, n) : null; }
    insertSheet(n) { this.store.sheets[n] = { rows: [], maxRows: 1000 }; this.store.order.push(n); return new Sheet(this, n); }
    getSheets() { return this.store.order.map(n => new Sheet(this, n)); }
    deleteSheet(s) { delete this.store.sheets[s.name]; this.store.order = this.store.order.filter(x => x !== s.name); }
  }
  const MAIN_ID = 'DEMO_SPREADSHEET_ID_1234567890';
  const temps = {};
  G.SpreadsheetApp = {
    getActiveSpreadsheet: () => new Spreadsheet(DB, MAIN_ID),
    openById: id => { if (id === MAIN_ID) return new Spreadsheet(DB, MAIN_ID); if (temps[id]) return temps[id]; throw new Error('not found'); },
    create: name => { const id = 'tmp' + Math.random().toString(36).slice(2) + 'xxxxxxxxxxxxxxxx'; const st = { sheets: {}, order: [] }; const ss = new Spreadsheet(st, id); ss.insertSheet('Sheet1'); ss.name = name; temps[id] = ss; return ss; },
    flush: () => {},
    getUi: () => { throw new Error('no ui'); }
  };
  G.PropertiesService = { getScriptProperties: () => ({
    getProperty: k => DB.props[k] == null ? null : DB.props[k], setProperty(k, v) { DB.props[k] = String(v); return this; },
    deleteProperty(k) { delete DB.props[k]; return this; }, getProperties: () => Object.assign({}, DB.props) }) };
  const cache = {};
  G.CacheService = { getScriptCache: () => ({ get: k => cache[k] == null ? null : cache[k], put: (k, v) => { cache[k] = String(v); }, remove: k => { delete cache[k]; } }) };
  G.LockService = { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) };
  G.Logger = { log: (...a) => console.log('[Logger]', ...a) };
  G.ScriptApp = { getOAuthToken: () => 'mock-token', getService: () => ({ getUrl: () => 'https://script.google.com/macros/s/DEMO/exec' }) };

  /* ---- Utilities ---- */
  const b64e = bytes => { let s = ''; bytes.forEach(b => s += String.fromCharCode(b & 255)); return btoa(s); };
  const b64d = str => Array.from(atob(str), ch => { const v = ch.charCodeAt(0); return v > 127 ? v - 256 : v; });
  function Blob_(bytes, mime, name) { this.b = bytes; this.m = mime; this.n = name; }
  Blob_.prototype = { getBytes() { return this.b; }, getContentType() { return this.m; }, getName() { return this.n; } };
  G.Utilities = {
    DigestAlgorithm: { SHA_256: 'SHA_256' }, Charset: { UTF_8: 'UTF_8' },
    computeDigest: (alg, s) => sha256(new TextEncoder().encode(s)),
    getUuid: () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => (Math.random() * 16 | 0).toString(16))),
    base64Encode: b64e, base64Decode: b64d,
    newBlob: (bytes, mime, name) => new Blob_(bytes, mime, name),
    formatDate: (d, tz, fmt) => {
      const x = new Date(d.getTime() + 7 * 3600e3), p = n => String(n).padStart(2, '0');
      return fmt.replace('yyyy', x.getUTCFullYear()).replace('MM', p(x.getUTCMonth() + 1)).replace('dd', p(x.getUTCDate())).replace('HH', p(x.getUTCHours())).replace('mm', p(x.getUTCMinutes()));
    }
  };

  /* ---- Drive ---- */
  const it = arr => { let i = 0; return { hasNext: () => i < arr.length, next: () => arr[i++] }; };
  const nid = () => 'f' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2) + 'drv';
  function Folder(id) { this.id = id; }
  Folder.prototype = {
    getId() { return this.id; }, getName() { return DB.folders[this.id].name; }, isTrashed() { return !!DB.folders[this.id].trashed; },
    setTrashed(v) { DB.folders[this.id].trashed = v; return this; },
    createFolder(name) { const id = nid(); DB.folders[id] = { name, parent: this.id }; return new Folder(id); },
    getFoldersByName(n) { return it(Object.keys(DB.folders).filter(k => DB.folders[k].parent === this.id && DB.folders[k].name === n && !DB.folders[k].trashed).map(k => new Folder(k))); },
    createFile(blob) { const id = nid(); DB.files[id] = { name: blob.getName(), mime: blob.getContentType(), data: b64e(blob.getBytes()), parent: this.id }; return new File_(id); }
  };
  function File_(id) { this.id = id; }
  File_.prototype = {
    getId() { return this.id; }, getName() { return DB.files[this.id].name; }, getMimeType() { return DB.files[this.id].mime; },
    getSize() { return Math.round(DB.files[this.id].data.length * 0.75); }, getUrl() { return 'https://drive.google.com/file/d/' + this.id + '/view'; },
    getBlob() { const f = DB.files[this.id]; return new Blob_(b64d(f.data), f.mime, f.name); },
    setTrashed(v) { DB.files[this.id].trashed = v; return this; }, getParents() { return it([new Folder(DB.files[this.id].parent)]); }
  };
  G.DriveApp = {
    createFolder: name => { const id = nid(); DB.folders[id] = { name, parent: null }; return new Folder(id); },
    getFolderById: id => { if (!DB.folders[id]) throw new Error('No folder'); return new Folder(id); },
    getFileById: id => { if (DB.files[id]) return new File_(id); if (temps[id]) return { setTrashed() {} }; throw new Error('No file'); }
  };
  /* ---- Xuất Excel: trả về SpreadsheetML 2003 (Excel mở được) ---- */
  G.UrlFetchApp = { fetch: url => {
    const id = (url.match(/\/d\/([^/]+)/) || [])[1], ss = temps[id];
    if (!ss) return { getResponseCode: () => 404, getContentText: () => 'Bản demo không kết nối mạng', getBlob: () => null };
    const x = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    let xml = '<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">';
    ss.getSheets().forEach(sh => {
      xml += `<Worksheet ss:Name="${x(sh.getName())}"><Table>`;
      sh.d.rows.forEach(r => { xml += '<Row>' + (r || []).map(v => `<Cell><Data ss:Type="${typeof v === 'number' ? 'Number' : 'String'}">${x(v == null ? '' : v)}</Data></Cell>`).join('') + '</Row>'; });
      xml += '</Table></Worksheet>';
    });
    xml += '</Workbook>';
    const bytes = Array.from(new TextEncoder().encode(xml), v => v > 127 ? v - 256 : v);
    return { getBlob: () => new Blob_(bytes, 'application/vnd.ms-excel', 'x.xls') };
  } };
  G.HtmlService = {};

  /* ---- google.script.run ---- */
  function runner(ok, fail) {
    return new Proxy({}, { get(_, name) {
      if (name === 'withSuccessHandler') return f => runner(f, fail);
      if (name === 'withFailureHandler') return f => runner(ok, f);
      return (...args) => { (G.__goi = G.__goi || []).push(name); return setTimeout(() => {
        let res, err;
        try {
          if (typeof GAS[name] !== 'function' || /_$/.test(name)) throw new Error('Script function not found: ' + name);
          res = GAS[name](...JSON.parse(JSON.stringify(args)));
          res = res === undefined ? null : JSON.parse(JSON.stringify(res));
          if (name === 'xuatExcel' && res) { res.ten = res.ten.replace(/\.xlsx$/, '.xls'); res.mime = 'application/vnd.ms-excel'; }
          G.__mockPersist();
        } catch (e) { err = e; }
        setTimeout(() => err ? fail && fail(err) : ok && ok(res), LAT);
      }, 0); };
    } });
  }
  G.google = { script: { run: runner() } };
})(window);
