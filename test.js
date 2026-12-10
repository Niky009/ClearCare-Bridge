'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

/** Minimal zero-dependency DOM + Browser environment for executing clearcare-bridge/app.js. */
function createAppRuntime() {
  class FakeStorage {
    constructor() { this._map = new Map(); }
    get length() { return this._map.size; }
    setItem(k, v) { this._map.set(String(k), String(v)); }
    getItem(k) { return this._map.get(String(k)) ?? null; }
    clear() { this._map.clear(); }
  }

  class FakeElement {
    constructor(tagName, attrs = {}) {
      this.tagName = tagName.toUpperCase();
      this.id = attrs.id || '';
      this.className = attrs.className || '';
      this.textContent = '';
      this.hidden = Boolean(attrs.hidden);
      this.disabled = false;
      this.value = attrs.value || '';
      this.checked = false;
      this.placeholder = '';
      this.style = {};
      this.dataset = { ...(attrs.dataset || {}) };
      this.attributes = new Map();
      this.children = [];
      this.parentElement = null;
      this.classList = { toggle: () => {}, add: () => {}, remove: () => {} };
      for (const [k, v] of Object.entries(attrs)) {
        if (!['id', 'className', 'hidden', 'value', 'dataset'].includes(k)) {
          this.attributes.set(k, String(v));
        }
      }
    }
    setAttribute(k, v) {
      this.attributes.set(k, String(v));
      if (k === 'id') this.id = String(v);
    }
    getAttribute(k) { return this.attributes.get(k) ?? null; }
    addEventListener() {}
    appendChild(child) {
      if (child && typeof child === 'object' && 'parentElement' in child) {
        if (child.parentElement) child.remove();
        child.parentElement = this;
      }
      this.children.push(child);
      return child;
    }
    insertBefore(newNode, refNode) {
      if (newNode.parentElement) newNode.remove();
      const idx = this.children.indexOf(refNode);
      newNode.parentElement = this;
      if (idx >= 0) this.children.splice(idx, 0, newNode);
      else this.children.push(newNode);
      return newNode;
    }
    remove() {
      if (!this.parentElement) return;
      const idx = this.parentElement.children.indexOf(this);
      if (idx >= 0) this.parentElement.children.splice(idx, 1);
      this.parentElement = null;
    }
    replaceChildren(...nodes) {
      this.children.forEach((c) => { if (c && 'parentElement' in c) c.parentElement = null; });
      this.children = [];
      nodes.forEach((n) => {
        if (n && n.isFragment) n.children.slice().forEach((c) => this.appendChild(c));
        else this.appendChild(n);
      });
    }
    scrollIntoView() {}
    showModal() {}
    close() {}
    focus() {}
    _matches(sel) {
      if (sel.startsWith('#')) return this.id === sel.slice(1);
      const attrMatch = sel.match(/^\[([^=\]]+)(?:="([^"]*)")?\]$/);
      if (attrMatch) {
        const [, attr, val] = attrMatch;
        if (attr.startsWith('data-')) {
          const dsKey = attr.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
          return dsKey in this.dataset && (val === undefined || this.dataset[dsKey] === val);
        }
        return this.attributes.has(attr) && (val === undefined || this.getAttribute(attr) === val);
      }
      return false;
    }
    querySelectorAll(sel) {
      const out = [];
      for (const child of this.children) {
        if (child && child._matches) {
          if (child._matches(sel)) out.push(child);
          out.push(...child.querySelectorAll(sel));
        }
      }
      return out;
    }
    querySelector(sel) { return this.querySelectorAll(sel)[0] ?? null; }
  }

  const el = (tag, attrs, children = []) => {
    const node = new FakeElement(tag, attrs);
    children.forEach((c) => node.appendChild(c));
    return node;
  };

  const root = el('body', {}, [
    el('header', { id: 'nav-header' }, [
      el('p', { id: 'sr-announcer' }),
      el('div', { id: 'role-switch' }, [
        el('button', { dataset: { role: 'patient' } }),
        el('button', { dataset: { role: 'caregiver' } }),
        el('button', { dataset: { role: 'doctor' } }),
      ]),
      el('span', { id: 'role-badge', hidden: true }),
      el('select', { id: 'lang-select' }),
      el('button', { id: 'policy-toggle' }),
      el('button', { id: 'delete-data' }),
      el('div', { id: 'policy-popover', hidden: true }),
    ]),
    el('section', { id: 'upload-zone' }, [
      el('label', { id: 'dropzone' }),
      el('input', { id: 'file-input' }),
      el('p', { id: 'file-status' }),
      el('button', { id: 'load-sample' }),
      el('tbody', { id: 'rows' }),
      el('button', { id: 'add-row' }),
      el('button', { id: 'explain' }),
      el('p', { id: 'form-error' }),
    ]),
    el('section', { id: 'role-dashboard' }, [
      el('button', { id: 'tab-report', role: 'tab', dataset: { tab: 'report' } }),
      el('button', { id: 'tab-chat', role: 'tab', dataset: { tab: 'chat' } }),
      el('button', { id: 'tab-hospitals', role: 'tab', dataset: { tab: 'hospitals' } }),
      el('div', { id: 'panel-report', dataset: { panel: 'report' } }, [
        el('section', { id: 'patient-view', dataset: { roleView: 'patient' } }, [
          el('p', { id: 'patient-summary' }),
          el('button', { id: 'listen-summary' }),
          el('div', { id: 'biomarker-grid' }),
          el('article', { id: 'patient-systems-card', hidden: true }, [
            el('div', { id: 'patient-systems' }),
            el('p', { id: 'systems-disclaimer' }),
          ]),
          el('ul', { id: 'patient-questions' }),
          el('button', { id: 'patient-export-brief' }),
          el('button', { id: 'patient-copy-doctor-link' }),
        ]),
        el('section', { id: 'caregiver-view', dataset: { roleView: 'caregiver' }, hidden: true }, [
          el('ul', { id: 'checklist' }),
          el('ul', { id: 'suggested-questions' }),
          el('button', { id: 'export-brief' }),
          el('button', { id: 'copy-patient-link' }),
          el('button', { id: 'copy-doctor-link' }),
        ]),
        el('section', { id: 'doctor-view', dataset: { roleView: 'doctor' }, hidden: true }, [
          el('article', { id: 'doctor-empty-card', hidden: true }),
          el('article', { id: 'doctor-triage-card' }, [el('tbody', { id: 'triage-body' })]),
          el('article', { id: 'doctor-deltas-card' }, [el('ul', { id: 'doctor-deltas' })]),
        ]),
      ]),
      el('section', { id: 'care-chat', dataset: { panel: 'chat' }, hidden: true }, [
        el('ol', { id: 'chat-log' }),
        el('form', { id: 'chat-form' }, [
          el('select', { id: 'chat-role', value: 'patient' }),
          el('input', { id: 'chat-input' }),
        ]),
      ]),
      el('section', { id: 'hospital-finder', dataset: { panel: 'hospitals' }, hidden: true }, [
        el('select', { id: 'city-filter' }),
        el('select', { id: 'specialty-filter' }),
        el('button', { id: 'locate-me' }),
        el('a', { id: 'maps-nearby' }),
        el('p', { id: 'location-status' }),
        el('iframe', { id: 'hospital-map' }),
        el('p', { id: 'map-caption' }),
        el('ul', { id: 'hospital-grid' }),
        el('p', { id: 'hospital-empty', hidden: true }),
      ]),
    ]),
    el('dialog', { id: 'visit-brief-modal' }, [
      el('p', { id: 'brief-date' }),
      el('tbody', { id: 'brief-flagged' }),
      el('ol', { id: 'brief-questions' }),
      el('button', { id: 'print-brief' }),
      el('button', { id: 'close-brief' }),
    ]),
  ]);

  const localStorage = new FakeStorage();
  const sessionStorage = new FakeStorage();
  const fetchCalls = [];

  const document = {
    documentElement: { lang: 'en' },
    querySelector: (sel) => root.querySelector(sel),
    querySelectorAll: (sel) => root.querySelectorAll(sel),
    createElement: (tag) => new FakeElement(tag),
    createDocumentFragment: () => {
      const frag = new FakeElement('#fragment');
      frag.isFragment = true;
      return frag;
    },
    createTextNode: (txt) => ({ nodeType: 3, textContent: String(txt) }),
    addEventListener: () => {},
  };

  const sandbox = {
    document,
    window: {
      location: { search: '', origin: 'http://127.0.0.1:5000' },
      localStorage,
      sessionStorage,
    },
    localStorage,
    sessionStorage,
    confirm: () => true,
    fetch: async (url, opts) => {
      fetchCalls.push({ url, opts });
      return { ok: true, json: async () => ({ deleted: true }) };
    },
    requestAnimationFrame: () => {},
    URLSearchParams,
    structuredClone,
    console: { ...console, debug: () => {} },
    setTimeout,
    clearTimeout,
    Map,
    Set,
    Array,
  };
  sandbox.window.confirm = sandbox.confirm;
  sandbox.window.fetch = sandbox.fetch;

  const appCode = fs.readFileSync(path.join(__dirname, 'clearcare-bridge', 'app.js'), 'utf8');
  const exposed = `${appCode}\n;globalThis.__exports = { APP_STATE, ROLE_CONTAINERS, CHAT_NODE, SAMPLE_REPORT, setRole, renderDoctor, purgeSessionData, statusOf, scaleOf, pctOf, parseRows, mapPhysiologicalSystems, distanceKm, filterHospitals };`;
  vm.createContext(sandbox);
  vm.runInContext(exposed, sandbox);

  return { ...sandbox.__exports, root, localStorage, sessionStorage, fetchCalls };
}

test('1. Strict role isolation: Doctor view never exposes Patient chat or Caregiver notes', () => {
  const ctx = createAppRuntime();
  ctx.setRole('doctor');

  assert.equal(ctx.APP_STATE.role, 'doctor');

  // Inactive Patient & Caregiver containers are completely removed from live DOM/layout.
  const panelReport = ctx.root.querySelector('#panel-report');
  assert.equal(panelReport.children.length, 1);
  assert.equal(panelReport.children[0].id, 'doctor-view');
  assert.equal(ctx.ROLE_CONTAINERS.get('patient').parentElement, null);
  assert.equal(ctx.ROLE_CONTAINERS.get('caregiver').parentElement, null);

  // Doctor view hides upload UI and removes Care Chat + Caregiver notes from DOM.
  assert.equal(ctx.root.querySelector('#upload-zone').hidden, true);
  assert.equal(ctx.root.querySelector('#tab-chat').hidden, true);
  assert.equal(ctx.CHAT_NODE.panel.parentElement, null);
  assert.equal(ctx.root.querySelector('#doctor-pins'), null);
  assert.equal(ctx.root.querySelector('#checklist'), null);
  assert.equal(ctx.root.querySelector('#patient-summary'), null);
  assert.equal(ctx.root.querySelector('#doctor-triage-card').hidden, false);
  assert.equal(ctx.root.querySelector('#doctor-deltas-card').hidden, false);

  // When no report is loaded, Doctor view shows Zero-Upload notice and hides clinical tables.
  ctx.APP_STATE.report = null;
  ctx.APP_STATE.reports = [];
  ctx.renderDoctor();
  assert.equal(ctx.root.querySelector('#doctor-empty-card').hidden, false);
  assert.equal(ctx.root.querySelector('#doctor-triage-card').hidden, true);
  assert.equal(ctx.root.querySelector('#doctor-deltas-card').hidden, true);
});

test('2. DPDP data-purge resets in-memory state, localStorage, and sessionStorage completely', async () => {
  const ctx = createAppRuntime();
  ctx.APP_STATE.sessionId = 'dpdp-session-42';
  ctx.APP_STATE.tokens = { patient: 'p-tok', caregiver: 'c-tok', doctor: 'd-tok' };
  ctx.APP_STATE.checklist = { 0: true, 2: true };
  ctx.APP_STATE.pinnedQuestions.push({ key: 'hb-flag', text: 'Should Hemoglobin be repeated?' });
  ctx.APP_STATE.chat.push({ role: 'caregiver', text: 'Remember prior report.' });
  ctx.localStorage.setItem('clearcare_draft', 'sensitive-value');
  ctx.sessionStorage.setItem('clearcare_token', 'p-tok');

  await ctx.purgeSessionData();

  assert.equal(ctx.fetchCalls.length, 1);
  assert.equal(ctx.fetchCalls[0].url, '/api/session/dpdp-session-42');
  assert.equal(ctx.fetchCalls[0].opts.method, 'DELETE');

  assert.equal(ctx.APP_STATE.sessionId, null);
  assert.equal(ctx.APP_STATE.tokens, null);
  assert.equal(ctx.APP_STATE.shareToken, null);
  assert.equal(ctx.APP_STATE.sharedRole, null);
  assert.equal(ctx.APP_STATE.report, null);
  assert.equal(ctx.APP_STATE.reports.length, 0);
  assert.equal(ctx.APP_STATE.pinnedQuestions.length, 0);
  assert.equal(Object.keys(ctx.APP_STATE.checklist).length, 0);
  assert.equal(ctx.APP_STATE.chat.length, 0);
  assert.equal(ctx.APP_STATE.rows.length, 1);
  assert.equal(ctx.APP_STATE.rows[0].name, '');
  assert.equal(ctx.localStorage.length, 0);
  assert.equal(ctx.sessionStorage.length, 0);
});

test('3. Lab range gauge calculation and strict flag classification', () => {
  const ctx = createAppRuntime();
  const hb = { result: 10.4, low: 12.0, high: 15.5 };

  // Strict reference-range flag classification (inclusive bounds)
  assert.equal(ctx.statusOf({ result: 10.4, low: 12.0, high: 15.5 }), 'low');
  assert.equal(ctx.statusOf({ result: 12.0, low: 12.0, high: 15.5 }), 'in');
  assert.equal(ctx.statusOf({ result: 13.8, low: 12.0, high: 15.5 }), 'in');
  assert.equal(ctx.statusOf({ result: 15.5, low: 12.0, high: 15.5 }), 'in');
  assert.equal(ctx.statusOf({ result: 16.2, low: 12.0, high: 15.5 }), 'high');

  // Calm gauge scale: one reference-width padding beyond range, clamped [0, 100], min >= 0
  const scale = ctx.scaleOf(hb);
  assert.equal(scale.min, 8.5);
  assert.equal(scale.max, 19.0);
  assert.equal(Number(ctx.pctOf(hb, hb.result).toFixed(2)), 18.1);
  assert.equal(Number(ctx.pctOf(hb, hb.low).toFixed(2)), 33.33);
  assert.equal(Number(ctx.pctOf(hb, hb.high).toFixed(2)), 66.67);
  assert.equal(ctx.pctOf(hb, -10), 0);
  assert.equal(ctx.pctOf(hb, 500), 100);

  // Never negative min when low < (high - low)
  const vitdScale = ctx.scaleOf({ low: 30, high: 100 });
  assert.equal(vitdScale.min, 0);
  assert.equal(vitdScale.max, 170);

  // Row parser rejects invalid ranges (high <= low) and non-numeric inputs
  const parsed = ctx.parseRows([
    { key: 'ok', name: 'Hemoglobin', result: '10.4', unit: 'g/dL', low: '12', high: '15.5', prev: '9.8' },
    { key: 'bad', name: 'Broken', result: '10', unit: 'mg/dL', low: '20', high: '10', prev: '' },
    { key: 'empty', name: '', result: '5', unit: '', low: '1', high: '10', prev: '' },
  ]);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].name, 'Hemoglobin');
  assert.equal(parsed[0].prev, 9.8);
});

test('4. Deterministic physiological-system mapper groups out-of-range markers with non-diagnostic explanations and 2 questions', () => {
  const ctx = createAppRuntime();

  // All in-range -> zero systems returned, disclaimer still included
  const allIn = ctx.mapPhysiologicalSystems([
    { name: 'Hemoglobin', result: 14.0, low: 12.0, high: 15.5 },
    { name: 'Serum Creatinine', result: 0.9, low: 0.7, high: 1.3 },
  ], 'en');
  assert.equal(allIn.systems.length, 0);
  assert.match(allIn.disclaimer, /not a medical diagnosis/i);

  // Mixed out-of-range + in-range markers across Oxygen & Blood, Metabolic, and Liver/Kidney
  const mixed = ctx.mapPhysiologicalSystems([
    { key: 'hb', name: 'Hemoglobin', result: 10.4, low: 12.0, high: 15.5 },
    { key: 'plt', name: 'Platelet Count', result: 130, low: 150, high: 450 },
    { key: 'wbc', name: 'WBC count', result: 7200, low: 4000, high: 11000 }, // in-range -> excluded
    { key: 'glu', name: 'Fasting Blood Glucose', result: 118, low: 70, high: 100 },
    { key: 'cr', name: 'Serum Creatinine', result: 1.5, low: 0.7, high: 1.3 },
    { key: 'alt', name: 'ALT (SGPT)', result: 62, low: 7, high: 45 },
  ], 'en');

  assert.equal(mixed.systems.length, 3);
  assert.deepEqual(Array.from(mixed.systems, (s) => s.title), [
    'Oxygen & Blood Health',
    'Metabolic Balance',
    'Liver/Kidney Function',
  ]);
  assert.deepEqual(Array.from(mixed.systems[0].markers), ['Hemoglobin', 'Platelet Count']);
  assert.deepEqual(Array.from(mixed.systems[1].markers), ['Fasting Blood Glucose']);
  assert.deepEqual(Array.from(mixed.systems[2].markers), ['Serum Creatinine', 'ALT (SGPT)']);

  // Every system has plain-language explanation, 2 tailored questions, and zero diagnostic terms
  const forbidden = /\b(anemia|leukemia|diabetes|infection|cancer|kidney disease|diagnos\w*)\b/i;
  for (const sys of mixed.systems) {
    assert.ok(sys.explanation.length > 20);
    assert.equal(sys.questions.length, 2);
    assert.ok(sys.questions.every((q) => q.includes(sys.markers[0])));
    assert.equal(forbidden.test(sys.explanation), false);
    assert.equal(sys.questions.some((q) => forbidden.test(q)), false);
  }
  assert.match(mixed.disclaimer, /not a medical diagnosis/i);

  // Localized Gujarati & Hindi outputs also return 2 questions and explicit disclaimer
  const gu = ctx.mapPhysiologicalSystems([{ name: 'Hemoglobin', result: 10.4, low: 12.0, high: 15.5 }], 'gu');
  assert.equal(gu.systems.length, 1);
  assert.equal(gu.systems[0].questions.length, 2);
  assert.ok(gu.disclaimer.length > 10);
});

test('5. Hospital Finder map embeds OpenStreetMap pin and sorts nearest-first by GPS distance', () => {
  const ctx = createAppRuntime();
  // User near Mumbai (Powai) -> Lakeview Diagnostic Labs should sort first and update map iframe src
  ctx.APP_STATE.userLocation = { lat: 19.12, lng: 72.905 };
  ctx.APP_STATE.selectedHospitalId = null;
  ctx.filterHospitals();

  const mapEl = ctx.root.querySelector('#hospital-map');
  assert.match(mapEl.src, /^https:\/\/www\.openstreetmap\.org\/export\/embed\.html\?/);
  assert.match(mapEl.src, /marker=19\.1176%2C72\.906/);
  const firstCard = ctx.root.querySelector('#hospital-grid').children[0];
  assert.match(firstCard.children[0].children[0].textContent, /Lakeview Diagnostic Labs/);
  assert.match(firstCard.children[0].children[1].textContent, /km away/);
  assert.ok(ctx.distanceKm(19.12, 72.905, 19.1176, 72.906) < 1.0);
});
