// MFN Fight Camp: keeps a copy of your progress in this Google Sheet.
// Paste it in Extensions > Apps Script, then Deploy > New deployment > Web app
// (Execute as: Me. Who has access: Anyone). Treat the web app address like a password.
const PATHS = /^(weeks\/w([1-9]|1\d)|camp\/(checks|settings|hub))$/;

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    if (e.postData.contents.length > 300000) throw new Error('too large');
    const body = JSON.parse(e.postData.contents);
    if (body.app !== 'mfn') throw new Error('not MFN');
    const sheet = tab('Data'), saved = {};
    if (sheet.getLastRow() > 1) sheet.getRange(2, 1, sheet.getLastRow() - 1, 3).getValues().forEach(r => { if (r[0]) saved[r[0]] = { t: Number(r[1]), data: JSON.parse(r[2]) }; });
    // The newest change of each item wins
    Object.keys(body.docs || {}).forEach(p => {
      const d = body.docs[p];
      if (PATHS.test(p) && d && typeof d.t === 'number' && d.data && typeof d.data === 'object' && d.t > (saved[p] ? saved[p].t : 0)) saved[p] = { t: d.t, data: d.data };
    });
    const rows = Object.keys(saved).sort().map(p => [p, saved[p].t, JSON.stringify(saved[p].data)]);
    write(sheet, ['Item', 'Changed', 'Saved data'], rows);
    progress(saved);
    return reply({ ok: true, docs: saved });
  } catch (err) {
    return reply({ ok: false, error: String(err.message || err) });
  } finally { lock.releaseLock(); }
}

function doGet() { return ContentService.createTextOutput('MFN sync is on.'); }

// A page that people can read, one row a week
function progress(saved) {
  const names = (saved['camp/settings'] || { data: {} }).data, rows = [], own = {};
  (names.own || []).forEach(e => { own[e.id] = e.n; });
  const kinds = ['box1', 'box2', 'strength', 'cardio', 'shadow', 'mobility', 'fight'];
  for (let w = 1; w <= 19; w++) {
    const d = (saved['weeks/w' + w] || { data: {} }).data, done = d.done || {}, v = k => d[k] === undefined || d[k] === null ? '' : d[k];
    rows.push([w].concat(kinds.map(k => done[k] || ''), [v('p1'), v('p2'), v('energy'), ['', 'Poor', 'Mixed', 'Good'][d.rest || 0] || '', (d.runs || []).reduce((a, r) => a + (r.km || 0), 0) || '', Object.keys(d.log || {}).map(k => (own[k] || k) + ' ' + [d.log[k].kg, d.log[k].reps, d.log[k].sets].join('/')).concat((d.extra || []).map(e => e.n + ' ' + [e.kg, e.reps, e.sets].join('/'))).join('; '), d.dry ? 'Yes' : '', v('notes')]));
  }
  write(tab('Progress'), ['Week', 'Tue boxing', 'Thu boxing', 'Strength', 'Cardio', 'Home', 'Mobility', 'Fight', (names.p1 || 'Sore spot 1') + ' pain', (names.p2 || 'Sore spot 2') + ' pain', 'Energy', 'Sleep', 'Cardio (km)', 'Lifts (kg/reps/sets)', 'Alcohol-free', 'Notes'], rows);
}

function tab(name) { const s = SpreadsheetApp.getActiveSpreadsheet(); return s.getSheetByName(name) || s.insertSheet(name); }
function write(sheet, head, rows) {
  const all = [head].concat(rows), range = sheet.getRange(1, 1, all.length, head.length);
  sheet.clearContents();
  range.setNumberFormat('@'); // plain text, so nothing typed can run as a formula
  range.setValues(all.map(r => r.map(String)));
  sheet.setFrozenRows(1);
}
function reply(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
