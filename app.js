'use strict';
/*
 * FNB Clone — EDUCATIONAL DEMO ONLY.
 * Not affiliated with FNB / FirstRand. No real banking.
 * - Demo login accepts ANY 4 digits, checked locally in memory only.
 * - The PIN is never transmitted, never stored (not in localStorage,
 *   cookies, or anywhere else), and is discarded immediately after entry.
 * - No backend, no network requests, no form posts anywhere.
 * - All accounts, balances, cards and transactions are fictional.
 *   Demo state (balances/transactions/settings) lives only in this
 *   browser's localStorage so the demo feels persistent.
 */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ZAR = new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' });
const money = (n) => ZAR.format(n);
const STORE_KEY = 'fnb-clone-demo-state-v1';

function seedState() {
  return {
    balancesHidden: false,
    frozen: false,
    showCard: false,
    onlinePayments: true,
    notificationsOn: true,
    accounts: [
      { id: 'cheque', name: 'Gold Cheque Account', type: 'Cheque · Demo', number: '•• 4821', icon: '💳', bg: '#e0f2f2', balance: 24853.67 },
      { id: 'savings', name: 'Savings Pocket', type: 'Savings · Demo', number: '•• 9034', icon: '🐷', bg: '#fff3cd', balance: 61240.10 },
      { id: 'credit', name: 'Credit Card', type: 'Credit · Demo', number: '•• 7712', icon: '🧾', bg: '#fdecea', balance: -3214.55 },
    ],
    beneficiaries: [
      { id: 'b1', name: 'Demo Landlord', bank: 'Demo Bank', account: '•• 1001' },
      { id: 'b2', name: 'City Utilities (Demo)', bank: 'Demo Bank', account: '•• 2002' },
      { id: 'b3', name: 'Thandi Demo', bank: 'Fictional Bank', account: '•• 3003' },
      { id: 'b4', name: 'Demo School Fees', bank: 'Demo Bank', account: '•• 4004' },
    ],
    transactions: [
      { id: 't1', title: 'Salary — Demo Employer (Pty) Ltd', date: '2026-12-20', amount: 28500, icon: '💼', account: 'cheque' },
      { id: 't2', title: 'Card purchase — Demo Grocer', date: '2026-12-19', amount: -642.30, icon: '🛒', account: 'cheque' },
      { id: 't3', title: 'Debit order — Demo Insurance', date: '2026-12-18', amount: -899, icon: '🛡️', account: 'cheque' },
      { id: 't4', title: 'Transfer to Savings Pocket (demo)', date: '2026-12-17', amount: -2000, icon: '↔️', account: 'cheque' },
      { id: 't5', title: 'Interest — Savings Pocket (demo)', date: '2026-12-16', amount: 412.18, icon: '📈', account: 'savings' },
      { id: 't6', title: 'Airtime purchase (demo)', date: '2026-12-15', amount: -100, icon: '📱', account: 'cheque' },
      { id: 't7', title: 'eWallet-style send — Demo Friend', date: '2026-12-14', amount: -350, icon: '👛', account: 'cheque' },
      { id: 't8', title: 'Card purchase — Demo Fuel Station', date: '2026-12-13', amount: -780.45, icon: '⛽', account: 'credit' },
    ],
    notifications: [
      { id: 'n1', title: 'Demo salary received', body: 'R 28,500.00 from Demo Employer (fictional).', read: false, icon: '💼' },
      { id: 'n2', title: 'Demo debit order', body: 'Demo Insurance R 899.00 will run tomorrow (fictional).', read: false, icon: '🛡️' },
      { id: 'n3', title: 'Welcome to the demo', body: 'This is an educational clone. No real banking happens here.', read: true, icon: '👋' },
    ],
  };
}

let state;
try {
  state = JSON.parse(localStorage.getItem(STORE_KEY)) || seedState();
  if (!state.accounts || !state.transactions) state = seedState();
} catch { state = seedState(); }
const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* private mode */ } };

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
}

/* ---------- Theme ---------- */
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('fnb-clone-demo-theme', theme); } catch { /* ignore */ }
  syncSwitch($('#darkToggle'), theme === 'dark');
}
function toggleTheme() {
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
}
try {
  const saved = localStorage.getItem('fnb-clone-demo-theme');
  if (saved) document.documentElement.dataset.theme = saved;
  else if (window.matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.dataset.theme = 'dark';
} catch { /* ignore */ }

/* ---------- Demo login (any 4 digits, memory only, discarded) ---------- */
let pinBuffer = '';
const pinDots = $$('#pinDots span');
function renderPin() { pinDots.forEach((d, i) => d.classList.toggle('filled', i < pinBuffer.length)); }
function pressPin(key) {
  if (key === '⌫') pinBuffer = pinBuffer.slice(0, -1);
  else if (/^\d$/.test(key) && pinBuffer.length < 4) pinBuffer += key;
  renderPin();
  if (pinBuffer.length === 4) {
    // Demo only: any 4 digits accepted. PIN is wiped immediately,
    // never stored and never sent anywhere.
    pinBuffer = '';
    setTimeout(() => { renderPin(); enterApp(); }, 220);
  }
}
(function buildPinPad() {
  const pad = $('#pinPad');
  ['1','2','3','4','5','6','7','8','9','','0','⌫'].forEach((k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pin-key';
    b.textContent = k;
    if (!k) { b.disabled = true; b.style.visibility = 'hidden'; }
    b.setAttribute('aria-label', k === '⌫' ? 'Delete digit' : `Digit ${k}`);
    b.addEventListener('click', () => pressPin(k));
    pad.appendChild(b);
  });
  $('#clearPin').addEventListener('click', () => { pinBuffer = ''; renderPin(); });
  document.addEventListener('keydown', (e) => {
    if ($('#loginView').classList.contains('hidden')) return;
    if (/^\d$/.test(e.key) || e.key === 'Backspace') pressPin(e.key === 'Backspace' ? '⌫' : e.key);
  });
})();

function enterApp() {
  $('#loginView').classList.add('hidden');
  $('#appView').classList.remove('hidden');
  const h = new Date().getHours();
  $('#greeting').textContent = `${h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'}, Demo User 👋`;
  renderAll();
  showView('home');
  toast('Welcome to the demo — fictional data only');
}
function logout() {
  pinBuffer = '';
  renderPin();
  $('#appView').classList.add('hidden');
  $('#loginView').classList.remove('hidden');
  window.scrollTo({ top: 0 });
}

/* ---------- Navigation ---------- */
const NAV = [
  { view: 'home', label: 'Home', icon: '🏠' },
  { view: 'pay', label: 'Pay', icon: '💸' },
  { view: 'cards', label: 'Cards', icon: '💳' },
  { view: 'more', label: 'More', icon: '•••' },
];
const TITLES = { home: 'Home', pay: 'Pay & Transfer', cards: 'My Cards', more: 'More', transactions: 'Transactions', notifications: 'Notifications' };
let currentView = 'home';

function buildNav() {
  const mk = (container, cls) => {
    container.innerHTML = '';
    NAV.forEach(({ view, label, icon }) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = cls;
      b.dataset.nav = view;
      b.innerHTML = cls === 'nav-item'
        ? `<span class="nicon" aria-hidden="true">${icon}</span>${label}`
        : `<span aria-hidden="true">${icon}</span> ${label}`;
      b.addEventListener('click', () => showView(view));
      container.appendChild(b);
    });
  };
  mk($('#bottomNav'), 'nav-item');
  mk($('#sideNav'), 'side-item');
}
function showView(view) {
  currentView = view;
  $$('.view').forEach((v) => v.classList.toggle('hidden', v.dataset.view !== view));
  $$('[data-nav]').forEach((b) => b.classList.toggle('active', b.dataset.nav === view));
  $('#pageTitle').textContent = TITLES[view] || 'Home';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
document.addEventListener('click', (e) => {
  const go = e.target.closest('[data-go]');
  if (!go) return;
  if (go.dataset.mode) setPayMode(go.dataset.mode);
  showView(go.dataset.go);
});

/* ---------- Rendering ---------- */
const fmtDate = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });
const mask = (txt) => (state.balancesHidden ? 'R ••••••' : txt);

function txHTML(tx) {
  const acc = state.accounts.find((a) => a.id === tx.account);
  return `<div class="tx">
    <div class="tx-icon" aria-hidden="true">${tx.icon}</div>
    <div class="tx-main"><strong>${escapeHTML(tx.title)}</strong>
      <span class="muted tiny">${fmtDate(tx.date)} · ${acc ? escapeHTML(acc.name) : 'Demo'} · Demo</span></div>
    <div class="tx-amount ${tx.amount >= 0 ? 'in' : 'out'}">${mask(`${tx.amount >= 0 ? '+' : '−'} ${money(Math.abs(tx.amount))}`)}</div>
  </div>`;
}
function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderAccounts() {
  const total = state.accounts.reduce((sum, a) => sum + a.balance, 0);
  $('#totalBalance').textContent = mask(money(total));
  $('#toggleBalance').textContent = state.balancesHidden ? 'Show' : 'Hide';
  $('#toggleBalance').setAttribute('aria-pressed', String(state.balancesHidden));
  $('#accounts').innerHTML = state.accounts.map((a) => `
    <button class="account" type="button" data-account="${a.id}">
      <span class="row gap"><span class="acc-icon" style="background:${a.bg}" aria-hidden="true">${a.icon}</span>
        <span><strong>${escapeHTML(a.name)}</strong><br><span class="muted tiny">${escapeHTML(a.type)} ${escapeHTML(a.number)}</span></span></span>
      <span class="acc-balance">${mask(money(a.balance))}<br><span class="muted tiny">${a.balance < 0 ? 'Amount owing (demo)' : 'Available (demo)'}</span></span>
    </button>`).join('');
  $$('#accounts [data-account]').forEach((b) => b.addEventListener('click', () => {
    $('#txSearch').value = '';
    txFilter = 'all';
    syncTxFilter();
    renderTransactions();
    showView('transactions');
  }));
  const sel = $('#fromAccount');
  const prev = sel.value;
  sel.innerHTML = state.accounts
    .map((a) => `<option value="${a.id}">${escapeHTML(a.name)} — ${money(a.balance)} (demo)</option>`).join('');
  if (prev) sel.value = prev;
}

function renderTransactions() {
  const q = ($('#txSearch').value || '').toLowerCase().trim();
  const filtered = state.transactions.filter((tx) =>
    (txFilter === 'all' || (txFilter === 'in' ? tx.amount >= 0 : tx.amount < 0)) &&
    (!q || tx.title.toLowerCase().includes(q)));
  $('#allTx').innerHTML = filtered.map(txHTML).join('');
  $('#txEmpty').classList.toggle('hidden', filtered.length > 0);
  $('#recentTx').innerHTML = state.transactions.slice(0, 5).map(txHTML).join('');
}

function renderBeneficiaries() {
  $('#beneficiary').innerHTML = state.beneficiaries
    .map((b) => `<option value="${b.id}">${escapeHTML(b.name)} — ${escapeHTML(b.bank)} ${escapeHTML(b.account)}</option>`).join('');
  $('#beneficiaryList').innerHTML = state.beneficiaries.map((b) => `
    <div class="list-item"><div class="tx-icon" aria-hidden="true">👤</div>
      <div class="tx-main"><strong>${escapeHTML(b.name)}</strong>
      <span class="muted tiny">${escapeHTML(b.bank)} · ${escapeHTML(b.account)} · Demo</span></div>
      <button class="link-btn" type="button" data-pay-ben="${b.id}">Pay</button></div>`).join('');
  $$('[data-pay-ben]').forEach((btn) => btn.addEventListener('click', () => {
    setPayMode('pay');
    $('#beneficiary').value = btn.dataset.payBen;
    showView('pay');
    $('#amount').focus();
  }));
}

function renderNotifications() {
  $('#notifList').innerHTML = state.notifications.map((n) => `
    <div class="list-item ${n.read ? '' : 'unread'}"><div class="tx-icon" aria-hidden="true">${n.icon}</div>
      <div class="tx-main"><strong>${escapeHTML(n.title)}</strong>
      <span class="muted tiny">${escapeHTML(n.body)}</span></div></div>`).join('');
  $('#notifDot').classList.toggle('hidden', !state.notifications.some((n) => !n.read) || !state.notificationsOn);
}

function renderQuick() {
  const actions = [
    { icon: '💸', label: 'Pay', run: () => { setPayMode('pay'); showView('pay'); } },
    { icon: '↔️', label: 'Transfer', run: () => { setPayMode('transfer'); showView('pay'); } },
    { icon: '📱', label: 'Airtime', run: () => { setPayMode('airtime'); showView('pay'); } },
    { icon: '📶', label: 'Data', run: () => { setPayMode('airtime'); showView('pay'); } },
    { icon: '👛', label: 'eWallet send', run: () => { setPayMode('ewallet'); showView('pay'); } },
    { icon: '▦', label: 'QR pay', run: () => showView('more') },
    { icon: '🧾', label: 'Statements', run: () => showView('transactions') },
    { icon: '🔔', label: 'Alerts', run: () => showView('notifications') },
  ];
  const grid = $('#quickGrid');
  grid.innerHTML = '';
  actions.forEach((a) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'quick';
    b.innerHTML = `<span class="qicon" aria-hidden="true">${a.icon}</span>${a.label}`;
    b.addEventListener('click', a.run);
    grid.appendChild(b);
  });
}

function renderMoreMenu() {
  const items = [
    { icon: '🧾', title: 'Transactions & statements', sub: 'Search fictional demo history', view: 'transactions' },
    { icon: '👥', title: 'Beneficiaries', sub: 'Demo payees, stored locally', view: 'pay' },
    { icon: '💳', title: 'Cards & limits', sub: 'Freeze toggle and demo limits', view: 'cards' },
    { icon: '🔔', title: 'Notifications', sub: 'Demo alerts', view: 'notifications' },
    { icon: '🎁', title: 'Rewards (demo)', sub: '12,450 fictional points', view: null },
    { icon: '❓', title: 'Help & about this demo', sub: 'Educational clone — not FNB', view: null },
  ];
  const menu = $('#moreMenu');
  menu.innerHTML = '';
  items.forEach((it) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'menu-item';
    b.innerHTML = `<span class="tx-icon" aria-hidden="true">${it.icon}</span><span>${it.title}<small>${it.sub}</small></span>`;
    b.addEventListener('click', () => {
      if (it.view) showView(it.view);
      else toast(it.title.includes('Rewards')
        ? 'Demo rewards: 12,450 fictional points'
        : 'Educational demo only — not affiliated with FNB. No real banking.');
    });
    menu.appendChild(b);
  });
}

function syncSwitch(el, on) {
  if (!el) return;
  el.classList.toggle('on', on);
  el.setAttribute('aria-checked', String(on));
}
function renderCard() {
  $('#frozenOverlay').classList.toggle('hidden', !state.frozen);
  $('#cardNumber').textContent = state.showCard ? '4821 9034 7712 4821' : '•••• •••• •••• 4821';
  syncSwitch($('#freezeToggle'), state.frozen);
  syncSwitch($('#showCardToggle'), state.showCard);
  syncSwitch($('#onlineToggle'), state.onlinePayments);
  syncSwitch($('#notifToggle'), state.notificationsOn);
  syncSwitch($('#hideDefaultToggle'), state.balancesHidden);
  syncSwitch($('#darkToggle'), document.documentElement.dataset.theme === 'dark');
}
function renderAll() {
  renderAccounts();
  renderTransactions();
  renderBeneficiaries();
  renderNotifications();
  renderQuick();
  renderMoreMenu();
  renderCard();
}

/* ---------- Pay flow ---------- */
let payMode = 'pay';
let pendingPayment = null;
const MODE_LABEL = { pay: 'Pay beneficiary', transfer: 'Transfer between my accounts', airtime: 'Buy airtime / data', ewallet: 'eWallet-style send' };

function setPayMode(mode) {
  payMode = mode;
  $$('#payForm') && $$('.segmented .seg[data-mode]').forEach((s) => s.classList.toggle('active', s.dataset.mode === mode));
  const needsBeneficiary = mode === 'pay';
  const needsRecipient = mode === 'airtime' || mode === 'ewallet';
  $('#beneficiaryWrap').classList.toggle('hidden', !needsBeneficiary);
  $('#recipientWrap').classList.toggle('hidden', !needsRecipient);
  $('#recipientWrap').firstChild.textContent =
    mode === 'airtime' ? 'Mobile number (demo) ' : 'Recipient name / number (demo) ';
  $('#payError').classList.add('hidden');
  $('#confirmCard').classList.add('hidden');
  $('#successCard').classList.add('hidden');
  $('#payForm').classList.remove('hidden');
}
$$('.segmented .seg[data-mode]').forEach((s) => s.addEventListener('click', () => setPayMode(s.dataset.mode)));

[50, 100, 200, 500, 1000].forEach((v) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = `R ${v}`;
  b.addEventListener('click', () => { $('#amount').value = v; });
  $('#amountChips').appendChild(b);
});

function payError(msg) {
  const el = $('#payError');
  el.textContent = msg;
  el.classList.remove('hidden');
}

$('#payForm').addEventListener('submit', (e) => {
  e.preventDefault(); // Demo: never posts anywhere.
  const from = state.accounts.find((a) => a.id === $('#fromAccount').value);
  const amount = Number($('#amount').value);
  const reference = $('#reference').value.trim() || 'Demo payment';
  let toLabel = '';
  if (payMode === 'pay') {
    const ben = state.beneficiaries.find((b) => b.id === $('#beneficiary').value);
    if (!ben) return payError('Please choose a demo beneficiary.');
    toLabel = ben.name;
  } else if (payMode === 'transfer') {
    const other = state.accounts.find((a) => a.id !== from.id && a.id !== 'credit') || state.accounts[1];
    toLabel = other.name;
    pendingPayment = { toAccountId: other.id };
  } else {
    const recipient = $('#recipient').value.trim();
    if (recipient.length < 3) return payError('Please enter a demo recipient (at least 3 characters). Do not enter real personal details.');
    toLabel = recipient;
  }
  if (!from) return payError('Please choose an account.');
  if (!Number.isFinite(amount) || amount <= 0) return payError('Please enter an amount greater than R 0.');
  if (amount > 50000) return payError('Demo limit: maximum R 50,000 per payment.');
  const available = from.id === 'credit' ? 20000 + from.balance : from.balance;
  if (amount > available) return payError(`Insufficient demo funds. Available: ${money(Math.max(available, 0))}.`);
  $('#payError').classList.add('hidden');
  pendingPayment = { ...(pendingPayment || {}), mode: payMode, fromId: from.id, fromName: from.name, toLabel, amount, reference };
  $('#confirmList').innerHTML = `
    <div><dt>Type</dt><dd>${MODE_LABEL[payMode]} (demo)</dd></div>
    <div><dt>From</dt><dd>${escapeHTML(from.name)}</dd></div>
    <div><dt>To</dt><dd>${escapeHTML(toLabel)}</dd></div>
    <div><dt>Amount</dt><dd>${money(amount)}</dd></div>
    <div><dt>Reference</dt><dd>${escapeHTML(reference)}</dd></div>
    <div><dt>Fee</dt><dd>R 0.00 (demo)</dd></div>`;
  $('#payForm').classList.add('hidden');
  $('#successCard').classList.add('hidden');
  $('#confirmCard').classList.remove('hidden');
  $('#confirmCard').scrollIntoView({ behavior: 'smooth', block: 'center' });
});

$('#cancelConfirm').addEventListener('click', () => {
  pendingPayment = null;
  $('#confirmCard').classList.add('hidden');
  $('#payForm').classList.remove('hidden');
});

$('#confirmPay').addEventListener('click', () => {
  if (!pendingPayment) return;
  const p = pendingPayment;
  const from = state.accounts.find((a) => a.id === p.fromId);
  from.balance = Math.round((from.balance - p.amount) * 100) / 100;
  if (p.mode === 'transfer' && p.toAccountId) {
    const to = state.accounts.find((a) => a.id === p.toAccountId);
    if (to) to.balance = Math.round((to.balance + p.amount) * 100) / 100;
  }
  const icons = { pay: '💸', transfer: '↔️', airtime: '📱', ewallet: '👛' };
  state.transactions.unshift({
    id: `t${Date.now()}`,
    title: `${MODE_LABEL[p.mode]} — ${p.toLabel} (${p.reference})`,
    date: new Date().toISOString().slice(0, 10),
    amount: -p.amount,
    icon: icons[p.mode],
    account: p.fromId,
  });
  state.notifications.unshift({
    id: `n${Date.now()}`,
    title: 'Demo payment successful',
    body: `${money(p.amount)} to ${p.toLabel} (fictional, no real money moved).`,
    read: false,
    icon: '✅',
  });
  save();
  pendingPayment = null;
  $('#amount').value = '';
  $('#reference').value = '';
  $('#recipient').value = '';
  renderAll();
  $('#confirmCard').classList.add('hidden');
  $('#successText').textContent = `${money(p.amount)} to ${p.toLabel}. Demo balance updated locally — no real money moved.`;
  $('#successCard').classList.remove('hidden');
  toast('Demo payment successful ✓');
});

$('#addBeneficiaryForm').addEventListener('submit', (e) => {
  e.preventDefault(); // Local demo only.
  const name = $('#newBenName').value.trim();
  const bank = $('#newBenBank').value.trim() || 'Demo Bank';
  if (name.length < 2) { toast('Enter a demo beneficiary name'); return; }
  state.beneficiaries.push({ id: `b${Date.now()}`, name, bank, account: `•• ${Math.floor(1000 + Math.random() * 9000)}` });
  save();
  $('#newBenName').value = '';
  $('#newBenBank').value = '';
  renderBeneficiaries();
  toast('Demo beneficiary added (local only)');
});

/* ---------- Transactions filter/search ---------- */
let txFilter = 'all';
function syncTxFilter() {
  $$('#txFilter .seg').forEach((s) => s.classList.toggle('active', s.dataset.filter === txFilter));
}
$$('#txFilter .seg').forEach((s) => s.addEventListener('click', () => {
  txFilter = s.dataset.filter;
  syncTxFilter();
  renderTransactions();
}));
$('#txSearch').addEventListener('input', renderTransactions);

/* ---------- Toggles & settings ---------- */
function bindSwitch(id, get, set, msg) {
  $(id).addEventListener('click', () => {
    set(!get());
    save();
    renderAll();
    if (msg) toast(msg(get()));
  });
}
bindSwitch('#freezeToggle', () => state.frozen, (v) => { state.frozen = v; },
  (v) => (v ? 'Demo card frozen ❄️' : 'Demo card unfrozen'));
bindSwitch('#showCardToggle', () => state.showCard, (v) => { state.showCard = v; });
bindSwitch('#onlineToggle', () => state.onlinePayments, (v) => { state.onlinePayments = v; });
bindSwitch('#notifToggle', () => state.notificationsOn, (v) => { state.notificationsOn = v; });
bindSwitch('#hideDefaultToggle', () => state.balancesHidden, (v) => { state.balancesHidden = v; });

$('#toggleBalance').addEventListener('click', () => {
  state.balancesHidden = !state.balancesHidden;
  save();
  renderAll();
});
$('#darkToggle').addEventListener('click', toggleTheme);
$('#themeBtn').addEventListener('click', toggleTheme);
$('#themeBtnSide').addEventListener('click', toggleTheme);
$('#notifBtn').addEventListener('click', () => showView('notifications'));
$('#profileBtn').addEventListener('click', () => showView('more'));
$('#logoutBtn').addEventListener('click', logout);
$('#logoutBtnSide').addEventListener('click', logout);
$('#markRead').addEventListener('click', () => {
  state.notifications.forEach((n) => { n.read = true; });
  save();
  renderNotifications();
  toast('All demo notifications marked read');
});
$('#resetDemo').addEventListener('click', () => {
  state = seedState();
  save();
  renderAll();
  toast('Demo data reset to fictional defaults');
});
[['#atmLimit', '#atmLimitVal'], ['#onlineLimit', '#onlineLimitVal']].forEach(([input, label]) => {
  $(input).addEventListener('input', (e) => { $(label).textContent = money(Number(e.target.value)); });
});

/* ---------- Init ---------- */
buildNav();
setPayMode('pay');
renderPin();
