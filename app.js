// ========== STATE ==========
let DB = {};
let currentUser = null;

function initDB() {
  const saved = localStorage.getItem('componentDB');
  if (saved) { DB = JSON.parse(saved); return; }
  DB = {
    items: JSON.parse(JSON.stringify(DEMO_ITEMS)),
    categories: [...DEMO_CATEGORIES],
    warehouses: JSON.parse(JSON.stringify(DEMO_WAREHOUSES)),
    projects: JSON.parse(JSON.stringify(DEMO_PROJECTS)),
    receipts: JSON.parse(JSON.stringify(DEMO_RECEIPTS)),
    writeoffs: JSON.parse(JSON.stringify(DEMO_WRITEOFFS)),
    users: JSON.parse(JSON.stringify(DEMO_USERS)),
    ops: JSON.parse(JSON.stringify(DEMO_OPS)),
    nextId: {item:13,receipt:4,writeoff:4,project:5,warehouse:3,user:5}
  };
  saveDB();
}
function saveDB() { localStorage.setItem('componentDB', JSON.stringify(DB)); }

// ========== LOGIN ==========
function doLogin(e) {
  e.preventDefault();
  const login = document.getElementById('loginUser').value;
  const pass = document.getElementById('loginPass').value;
  const role = document.getElementById('loginRole').value;
  const user = DB.users.find(u => u.login === login && u.pass === pass);
  if (!user) { document.getElementById('loginError').style.display = 'block'; return; }
  currentUser = {...user, role: role};
  document.getElementById('loginPage').style.display = 'none';
  document.getElementById('mainApp').style.display = 'flex';
  document.getElementById('sidebarAvatar').textContent = currentUser.fio.charAt(0);
  document.getElementById('sidebarName').textContent = currentUser.fio.split(' ').slice(0,2).join(' ');
  document.getElementById('sidebarRole').textContent = ROLE_NAMES[currentUser.role];
  document.getElementById('adminLink').style.display = currentUser.role === 'admin' ? 'flex' : 'none';
  renderDashboard();
}
function doLogout() {
  currentUser = null;
  document.getElementById('mainApp').style.display = 'none';
  document.getElementById('loginPage').style.display = 'flex';
  document.getElementById('loginError').style.display = 'none';
}

// ========== NAVIGATION ==========
function showPage(id, el) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-'+id).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  if(el) el.classList.add('active');
  const titles = {dashboard:'Дашборд',stock:'Остатки на складе',receipts:'Поступления',writeoffs:'Списание',projects:'Проекты',catalog:'Справочники',reports:'Отчёты',users:'Пользователи'};
  document.getElementById('pageTitle').textContent = titles[id]||id;
  document.getElementById('pageBreadcrumb').textContent = 'Главная / '+(titles[id]||id);
  const renderers = {dashboard:renderDashboard,stock:renderStock,receipts:renderReceipts,writeoffs:renderWriteoffs,projects:renderProjects,catalog:renderCatalog,reports:()=>{},users:renderUsers};
  if(renderers[id]) renderers[id]();
}
function switchTab(tabId, el) {
  el.parentElement.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  el.classList.add('active');
  document.querySelectorAll('.tab-content').forEach(tc=>tc.classList.remove('active'));
  document.getElementById(tabId).classList.add('active');
}

// ========== MODAL ==========
function openModal(id) {
  document.querySelectorAll('.modal').forEach(m=>m.style.display='none');
  document.getElementById(id).style.display='block';
  document.getElementById('modalOverlay').classList.add('open');
  if(id==='addItemModal') populateCatSelect('iCat');
  if(id==='addReceiptModal') { populateWarehouseSelect('rWarehouse'); document.getElementById('rDate').value=todayStr(); document.getElementById('receiptLines').innerHTML=''; addReceiptLine(); }
  if(id==='addWriteoffModal') { populateProjectSelect('wProject'); document.getElementById('wDate').value=todayStr(); document.getElementById('writeoffLines').innerHTML=''; addWriteoffLine(); }
  if(id==='addProjectModal') { document.getElementById('pStart').value=todayStr(); }
}
function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  document.querySelectorAll('.modal').forEach(m=>m.style.display='none');
}

// ========== HELPERS ==========
function todayStr() { return new Date().toISOString().slice(0,10); }
function formatDate(s) { if(!s) return '—'; const d=new Date(s); return d.toLocaleDateString('ru-RU'); }
function toast(msg) { const t=document.getElementById('toast'); t.textContent=msg; t.classList.add('show'); setTimeout(()=>t.classList.remove('show'),2500); }
function statusBadge(qty,min) { return qty<=0?'<span class="badge badge-low">Нет в наличии</span>':qty<=min?'<span class="badge badge-warn">Мало</span>':'<span class="badge badge-ok">В норме</span>'; }
function projectStatusBadge(s) { const m={active:['badge-active','Активен'],completed:['badge-completed','Завершён'],planned:['badge-planned','Запланирован']}; const v=m[s]||m.active; return `<span class="badge ${v[0]}">${v[1]}</span>`; }
function populateCatSelect(id) { const s=document.getElementById(id); s.innerHTML=DB.categories.map(c=>`<option>${c}</option>`).join(''); }
function populateWarehouseSelect(id) { const s=document.getElementById(id); s.innerHTML=DB.warehouses.map(w=>`<option value="${w.id}">${w.name}</option>`).join(''); }
function populateProjectSelect(id) { const s=document.getElementById(id); s.innerHTML=DB.projects.filter(p=>p.status!=='completed').map(p=>`<option value="${p.id}">${p.name}</option>`).join(''); }
function itemOptions() { return DB.items.map(i=>`<option value="${i.id}">${i.article} — ${i.name} (ост: ${i.qty})</option>`).join(''); }

// ========== DASHBOARD ==========
function renderDashboard() {
  document.getElementById('statTotal').textContent = DB.items.length;
  const low = DB.items.filter(i=>i.qty<=i.min);
  document.getElementById('statOk').textContent = DB.items.length - low.length;
  document.getElementById('statLow').textContent = low.length;
  document.getElementById('statWriteoffs').textContent = DB.writeoffs.length;
  document.getElementById('notifBadge').textContent = low.length;

  // Critical list
  const cl = document.getElementById('criticalList');
  if(low.length===0) { cl.innerHTML='<div style="padding:20px;color:#64748B;text-align:center">Всё в норме ✅</div>'; }
  else { cl.innerHTML = low.map(i=>`<div class="critical-item"><span class="critical-name">${i.name}</span><span class="critical-qty">${i.qty} / ${i.min} ${i.unit}</span></div>`).join(''); }

  // Last ops
  const ol = document.getElementById('lastOpsList');
  ol.innerHTML = DB.ops.slice(-6).reverse().map(o=>`<div class="ops-item"><div class="ops-dot ${o.type}"></div><div><div>${o.text}</div><div class="ops-meta">${o.date}</div></div></div>`).join('');

  // Charts
  renderCharts();
  // Date
  document.getElementById('headerDate').textContent = new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
}

let chart1=null, chart2=null;
function renderCharts() {
  // Category pie chart
  const catData = {};
  DB.categories.forEach(c => { catData[c] = 0; });
  DB.writeoffs.forEach(w => w.lines.forEach(l => {
    const item = DB.items.find(i=>i.id===l.itemId);
    if(item) catData[item.cat] = (catData[item.cat]||0) + l.qty;
  }));
  const colors = ['#2563EB','#16A34A','#D97706','#DC2626','#7C3AED','#0891B2'];
  if(chart1) chart1.destroy();
  chart1 = new Chart(document.getElementById('categoryChart'), {
    type:'doughnut',
    data:{labels:Object.keys(catData), datasets:[{data:Object.values(catData), backgroundColor:colors, borderWidth:2, borderColor:'#fff'}]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'right',labels:{font:{family:'Inter',size:12}}}}}
  });

  // Trend bar chart
  const months = ['Янв','Фев','Мар','Апр','Май','Июн'];
  const incoming = [45,62,38,70,55,80];
  const outgoing = [30,48,35,52,60,45];
  if(chart2) chart2.destroy();
  chart2 = new Chart(document.getElementById('trendChart'), {
    type:'bar',
    data:{labels:months,datasets:[
      {label:'Приход',data:incoming,backgroundColor:'rgba(37,99,235,0.7)',borderRadius:4},
      {label:'Расход',data:outgoing,backgroundColor:'rgba(220,38,38,0.6)',borderRadius:4}
    ]},
    options:{responsive:true,maintainAspectRatio:false,scales:{y:{beginAtZero:true,grid:{color:'#F1F5F9'}},x:{grid:{display:false}}},plugins:{legend:{labels:{font:{family:'Inter',size:12}}}}}
  });
}

// ========== STOCK ==========
function renderStock() {
  const body = document.getElementById('stockBody');
  const cats = new Set(DB.items.map(i=>i.cat));
  const filter = document.getElementById('stockCatFilter');
  filter.innerHTML = '<option value="">Все категории</option>' + [...cats].map(c=>`<option>${c}</option>`).join('');
  body.innerHTML = DB.items.map(i => `<tr>
    <td><strong>${i.article}</strong></td><td>${i.name}</td><td>${i.cat}</td><td>${i.unit}</td>
    <td style="text-align:right;font-weight:600">${i.qty}</td><td style="text-align:right">${i.min}</td>
    <td>${statusBadge(i.qty,i.min)}</td>
    <td><button class="btn-sm btn-danger" onclick="deleteItem(${i.id})">✕</button></td>
  </tr>`).join('');
}
function filterStock(q) {
  q = q.toLowerCase();
  document.querySelectorAll('#stockBody tr').forEach(tr => {
    tr.style.display = tr.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
}
function filterStockCat(cat) {
  const rows = document.querySelectorAll('#stockBody tr');
  rows.forEach(tr => {
    if(!cat) { tr.style.display=''; return; }
    tr.style.display = tr.children[2].textContent===cat ? '' : 'none';
  });
}
function deleteItem(id) {
  if(!confirm('Удалить позицию?')) return;
  DB.items = DB.items.filter(i=>i.id!==id);
  saveDB(); renderStock(); toast('Позиция удалена');
}

// ========== ADD ITEM ==========
function addItem(e) {
  e.preventDefault();
  DB.items.push({
    id: DB.nextId.item++,
    article: document.getElementById('iArticle').value,
    name: document.getElementById('iName').value,
    cat: document.getElementById('iCat').value,
    unit: document.getElementById('iUnit').value,
    qty: parseInt(document.getElementById('iQty').value)||0,
    min: parseInt(document.getElementById('iMin').value)||5,
    price: 0
  });
  saveDB(); closeModal(); renderStock(); renderCatalog(); toast('Позиция добавлена ✅');
  e.target.reset();
}

// ========== RECEIPTS ==========
function renderReceipts() {
  document.getElementById('receiptsBody').innerHTML = DB.receipts.map(r => {
    const total = r.lines.reduce((s,l)=>s+l.qty*l.price,0);
    return `<tr><td>${r.id}</td><td>${formatDate(r.date)}</td><td>${r.supplier}</td><td>${r.lines.length}</td><td style="text-align:right;font-weight:600">${total.toLocaleString('ru')} ₽</td><td><span class="badge badge-ok">Проведён</span></td></tr>`;
  }).join('');
}
function addReceiptLine() {
  const c = document.getElementById('receiptLines');
  const div = document.createElement('div'); div.className='doc-line';
  div.innerHTML = `<div class="form-group"><select class="form-input rl-item">${itemOptions()}</select></div>
    <div class="form-group"><input type="number" class="form-input rl-qty" placeholder="Кол-во" min="1" value="1"></div>
    <div class="form-group"><input type="number" class="form-input rl-price" placeholder="Цена" min="0" value="0"></div>
    <button class="line-del-btn" onclick="this.parentElement.remove()">✕</button>`;
  c.appendChild(div);
}
function saveReceipt() {
  const lines = [...document.querySelectorAll('#receiptLines .doc-line')].map(d => ({
    itemId: parseInt(d.querySelector('.rl-item').value),
    qty: parseInt(d.querySelector('.rl-qty').value)||0,
    price: parseFloat(d.querySelector('.rl-price').value)||0
  })).filter(l=>l.qty>0);
  if(!lines.length) { toast('Добавьте хотя бы одну позицию'); return; }
  const r = {
    id: DB.nextId.receipt++,
    date: document.getElementById('rDate').value,
    supplier: document.getElementById('rSupplier').value || 'Не указан',
    warehouse: parseInt(document.getElementById('rWarehouse').value),
    lines, status:'done'
  };
  lines.forEach(l => { const item = DB.items.find(i=>i.id===l.itemId); if(item) item.qty += l.qty; });
  DB.receipts.push(r);
  DB.ops.push({type:'in',text:`Поступление от ${r.supplier}`,date:formatDate(r.date)});
  saveDB(); closeModal(); renderReceipts(); toast('Поступление оформлено ✅');
}

// ========== WRITEOFFS ==========
function renderWriteoffs() {
  document.getElementById('writeoffsBody').innerHTML = DB.writeoffs.map(w => {
    const proj = DB.projects.find(p=>p.id===w.projectId);
    return `<tr><td>${w.id}</td><td>${formatDate(w.date)}</td><td>${proj?proj.name:'—'}</td><td>${w.executor}</td><td>${w.lines.length}</td><td><span class="badge badge-ok">Проведён</span></td><td></td></tr>`;
  }).join('');
}
function addWriteoffLine() {
  const c = document.getElementById('writeoffLines');
  const div = document.createElement('div'); div.className='doc-line';
  div.innerHTML = `<div class="form-group"><select class="form-input wl-item">${itemOptions()}</select></div>
    <div class="form-group"><input type="number" class="form-input wl-qty" placeholder="Кол-во" min="1" value="1"></div>
    <div class="form-group"></div>
    <button class="line-del-btn" onclick="this.parentElement.remove()">✕</button>`;
  c.appendChild(div);
}
function saveWriteoff() {
  const lines = [...document.querySelectorAll('#writeoffLines .doc-line')].map(d => ({
    itemId: parseInt(d.querySelector('.wl-item').value),
    qty: parseInt(d.querySelector('.wl-qty').value)||0
  })).filter(l=>l.qty>0);
  if(!lines.length) { toast('Добавьте хотя бы одну позицию'); return; }
  for(const l of lines) {
    const item = DB.items.find(i=>i.id===l.itemId);
    if(item && l.qty > item.qty) { toast(`Недостаточно: ${item.name} (ост: ${item.qty})`); return; }
  }
  const w = {
    id: DB.nextId.writeoff++,
    date: document.getElementById('wDate').value,
    projectId: parseInt(document.getElementById('wProject').value),
    executor: document.getElementById('wExecutor').value || 'Не указан',
    lines, status:'done'
  };
  lines.forEach(l => { const item = DB.items.find(i=>i.id===l.itemId); if(item) item.qty -= l.qty; });
  DB.writeoffs.push(w);
  const proj = DB.projects.find(p=>p.id===w.projectId);
  DB.ops.push({type:'out',text:`Списание на ${proj?proj.name:'проект'}`,date:formatDate(w.date)});
  saveDB(); closeModal(); renderWriteoffs(); toast('Списание проведено ✅');
}

// ========== PROJECTS ==========
function renderProjects() {
  document.getElementById('projectsBody').innerHTML = DB.projects.map(p => {
    const wc = DB.writeoffs.filter(w=>w.projectId===p.id).length;
    return `<tr><td>${p.id}</td><td><strong>${p.name}</strong></td><td>${projectStatusBadge(p.status)}</td><td>${formatDate(p.start)}</td><td>${formatDate(p.end)}</td><td>${wc}</td></tr>`;
  }).join('');
}
function addProject(e) {
  e.preventDefault();
  DB.projects.push({
    id: DB.nextId.project++,
    name: document.getElementById('pName').value,
    status: document.getElementById('pStatus').value,
    start: document.getElementById('pStart').value,
    end: document.getElementById('pEnd').value || null
  });
  saveDB(); closeModal(); renderProjects(); toast('Проект создан ✅');
  e.target.reset();
}

// ========== CATALOG ==========
function renderCatalog() {
  document.getElementById('catalogBody').innerHTML = DB.items.map(i =>
    `<tr><td><strong>${i.article}</strong></td><td>${i.name}</td><td>${i.cat}</td><td>${i.unit}</td><td style="text-align:right">${i.min}</td><td><button class="btn-sm btn-danger" onclick="deleteItem(${i.id})">✕</button></td></tr>`
  ).join('');
  document.getElementById('warehousesBody').innerHTML = DB.warehouses.map(w =>
    `<tr><td>${w.id}</td><td><strong>${w.name}</strong></td><td>${w.resp}</td><td>${w.addr}</td></tr>`
  ).join('');
  document.getElementById('categoriesList').innerHTML = DB.categories.map(c =>
    `<div class="chip">${c} <span class="chip-del" onclick="removeCategory('${c}')">✕</span></div>`
  ).join('');
}
function addCategory() {
  const v = document.getElementById('newCatInput').value.trim();
  if(!v || DB.categories.includes(v)) return;
  DB.categories.push(v); saveDB(); renderCatalog(); document.getElementById('newCatInput').value=''; toast('Категория добавлена');
}
function removeCategory(c) {
  DB.categories = DB.categories.filter(x=>x!==c); saveDB(); renderCatalog();
}
function addWarehouse(e) {
  e.preventDefault();
  DB.warehouses.push({
    id: DB.nextId.warehouse++,
    name: document.getElementById('whName').value,
    resp: document.getElementById('whResp').value,
    addr: document.getElementById('whAddr').value
  });
  saveDB(); closeModal(); renderCatalog(); toast('Склад добавлен ✅');
  e.target.reset();
}

// ========== USERS ==========
function renderUsers() {
  document.getElementById('usersBody').innerHTML = DB.users.map(u =>
    `<tr><td>${u.fio}</td><td>${u.login}</td><td>${ROLE_NAMES[u.role]||u.role}</td><td><span class="badge ${u.active?'badge-ok':'badge-low'}">${u.active?'Активен':'Блокирован'}</span></td><td></td></tr>`
  ).join('');
}
function addUser(e) {
  e.preventDefault();
  DB.users.push({
    id: DB.nextId.user++,
    fio: document.getElementById('uFio').value,
    login: document.getElementById('uLogin').value,
    pass: document.getElementById('uPass').value,
    role: document.getElementById('uRole').value,
    active: true
  });
  saveDB(); closeModal(); renderUsers(); toast('Пользователь создан ✅');
  e.target.reset();
}

// ========== REPORTS ==========
function showReport(type) {
  const div = document.getElementById('reportResult');
  div.style.display = 'block';
  let html = '<div style="padding:20px">';
  if(type==='balanceReport') {
    html += '<h3 style="margin-bottom:16px">📋 Отчёт: Остатки на складе</h3>';
    html += '<table class="data-table"><thead><tr><th>Артикул</th><th>Наименование</th><th>Категория</th><th>Остаток</th><th>Мин.</th><th>Статус</th></tr></thead><tbody>';
    DB.items.forEach(i => { html += `<tr><td>${i.article}</td><td>${i.name}</td><td>${i.cat}</td><td style="text-align:right;font-weight:600">${i.qty} ${i.unit}</td><td style="text-align:right">${i.min}</td><td>${statusBadge(i.qty,i.min)}</td></tr>`; });
    html += '</tbody></table>';
  } else if(type==='deficitReport') {
    const low = DB.items.filter(i=>i.qty<=i.min);
    html += '<h3 style="margin-bottom:16px">⚠️ Отчёт: Дефицитные позиции</h3>';
    if(!low.length) { html += '<p style="color:#64748B">Дефицитных позиций нет</p>'; }
    else {
      html += '<table class="data-table"><thead><tr><th>Артикул</th><th>Наименование</th><th>Остаток</th><th>Мин.</th><th>Дефицит</th></tr></thead><tbody>';
      low.forEach(i => { html += `<tr><td>${i.article}</td><td>${i.name}</td><td style="text-align:right;color:#DC2626;font-weight:700">${i.qty}</td><td style="text-align:right">${i.min}</td><td style="text-align:right;font-weight:600">${i.min-i.qty} ${i.unit}</td></tr>`; });
      html += '</tbody></table>';
    }
  } else if(type==='projectReport') {
    html += '<h3 style="margin-bottom:16px">📁 Отчёт: Затраты по проектам</h3>';
    html += '<table class="data-table"><thead><tr><th>Проект</th><th>Списаний</th><th>Позиций</th><th>Статус</th></tr></thead><tbody>';
    DB.projects.forEach(p => {
      const ws = DB.writeoffs.filter(w=>w.projectId===p.id);
      const totalLines = ws.reduce((s,w)=>s+w.lines.length,0);
      html += `<tr><td><strong>${p.name}</strong></td><td>${ws.length}</td><td>${totalLines}</td><td>${projectStatusBadge(p.status)}</td></tr>`;
    });
    html += '</tbody></table>';
  } else if(type==='movementReport') {
    html += '<h3 style="margin-bottom:16px">🔄 Отчёт: Движение товаров</h3>';
    html += '<table class="data-table"><thead><tr><th>Тип</th><th>Описание</th><th>Дата</th></tr></thead><tbody>';
    DB.ops.forEach(o => { html += `<tr><td><span class="badge ${o.type==='in'?'badge-ok':'badge-low'}">${o.type==='in'?'Приход':'Расход'}</span></td><td>${o.text}</td><td>${o.date}</td></tr>`; });
    html += '</tbody></table>';
  }
  html += '</div>';
  div.innerHTML = html;
}

// ========== INIT ==========
initDB();
document.getElementById('headerDate').textContent = new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
