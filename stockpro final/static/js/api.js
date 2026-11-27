/* =========================================================
   StockPro — API Client + Built-in Mock Backend  v3.0
   Works standalone (file://) OR connected to Spring Boot.
   When no server is reachable the mock backend kicks in
   automatically and stores everything in localStorage.
   ========================================================= */

// ══════════════════════════════════════════════════════════════
//  SECTION 1 — MOCK DATABASE  (localStorage wrapper)
// ══════════════════════════════════════════════════════════════

const MockDB = (() => {
  const NS = 'sp_db_';
  const get  = k => { try { return JSON.parse(localStorage.getItem(NS+k)); } catch { return null; } };
  const set  = (k,v)  => { try { localStorage.setItem(NS+k, JSON.stringify(v)); } catch {} };
  const list = k => get(k) || [];

  function nextId(entity) {
    const ids = get('_ids') || {};
    const id  = (ids[entity] || 1);
    ids[entity] = id + 1;
    set('_ids', ids);
    return id;
  }

  function seed() {
    if (get('_seeded')) return;

    set('users', [
      { id:1, email:'admin@stockpro.local', password:'ChangeMe123!',
        fullName:'Admin User', role:'ADMIN', createdAt: now() }
    ]);

    set('products', [
      { id:1,  sku:'STL-001', name:'Steel Hex Bolts M12×50',         category:'Fasteners',       unit:'PCS',  unitPrice:2.50,     quantity:1500, reorderLevel:200, supplierId:1 },
      { id:2,  sku:'STL-002', name:'Stainless Steel Nuts M12',        category:'Fasteners',       unit:'PCS',  unitPrice:1.80,     quantity:2000, reorderLevel:300, supplierId:1 },
      { id:3,  sku:'ELC-001', name:'Circuit Breaker 32A',             category:'Electrical',      unit:'PCS',  unitPrice:850.00,   quantity:45,   reorderLevel:10,  supplierId:2 },
      { id:4,  sku:'ELC-002', name:'PVC Conduit Pipe 25mm 3m',        category:'Electrical',      unit:'PCS',  unitPrice:125.00,   quantity:180,  reorderLevel:30,  supplierId:2 },
      { id:5,  sku:'HYD-001', name:'Hydraulic Cylinder 50mm',         category:'Hydraulics',      unit:'PCS',  unitPrice:4200.00,  quantity:12,   reorderLevel:5,   supplierId:3 },
      { id:6,  sku:'HYD-002', name:'Hydraulic Oil ISO 46 (20 L)',     category:'Hydraulics',      unit:'CAN',  unitPrice:2800.00,  quantity:25,   reorderLevel:8,   supplierId:3 },
      { id:7,  sku:'BRG-001', name:'Ball Bearing 6205',               category:'Bearings',        unit:'PCS',  unitPrice:320.00,   quantity:85,   reorderLevel:20,  supplierId:4 },
      { id:8,  sku:'BRG-002', name:'Taper Roller Bearing 30205',      category:'Bearings',        unit:'PCS',  unitPrice:580.00,   quantity:40,   reorderLevel:10,  supplierId:4 },
      { id:9,  sku:'PPE-001', name:'Safety Helmet EN397',             category:'Safety',          unit:'PCS',  unitPrice:450.00,   quantity:8,    reorderLevel:10,  supplierId:5 },
      { id:10, sku:'PPE-002', name:'Anti-static Safety Shoes Sz 8',   category:'Safety',          unit:'PAIR', unitPrice:1200.00,  quantity:15,   reorderLevel:5,   supplierId:5 },
      { id:11, sku:'SLD-001', name:'MIG Welding Wire 0.8mm 15kg',     category:'Welding',         unit:'ROLL', unitPrice:3500.00,  quantity:18,   reorderLevel:5,   supplierId:6 },
      { id:12, sku:'SLD-002', name:'Welding Rod 3.15mm (5 kg)',        category:'Welding',         unit:'PKT',  unitPrice:650.00,   quantity:3,    reorderLevel:15,  supplierId:6 },
      { id:13, sku:'PMP-001', name:'Centrifugal Pump 1.5HP',          category:'Pumps',           unit:'PCS',  unitPrice:12500.00, quantity:6,    reorderLevel:2,   supplierId:7 },
      { id:14, sku:'PMP-002', name:'Submersible Pump 0.5HP',          category:'Pumps',           unit:'PCS',  unitPrice:8500.00,  quantity:8,    reorderLevel:3,   supplierId:7 },
      { id:15, sku:'GKT-001', name:'PTFE Gasket Sheet 3mm 500×500',   category:'Seals & Gaskets', unit:'PCS',  unitPrice:780.00,   quantity:35,   reorderLevel:10,  supplierId:3 },
      { id:16, sku:'GKT-002', name:'O-Ring NBR 50×3mm (100 pcs)',     category:'Seals & Gaskets', unit:'BOX',  unitPrice:420.00,   quantity:20,   reorderLevel:5,   supplierId:3 },
      { id:17, sku:'CBL-001', name:'Copper Cable 2.5mm² 100m',        category:'Cables',          unit:'ROLL', unitPrice:4800.00,  quantity:22,   reorderLevel:5,   supplierId:2 },
      { id:18, sku:'CBL-002', name:'Armoured Cable 4-core 6mm²',      category:'Cables',          unit:'MTR',  unitPrice:180.00,   quantity:500,  reorderLevel:100, supplierId:2 },
      { id:19, sku:'FLT-001', name:'Air Filter Element AF25',         category:'Filters',         unit:'PCS',  unitPrice:950.00,   quantity:4,    reorderLevel:6,   supplierId:4 },
      { id:20, sku:'FLT-002', name:'Oil Filter Cartridge OF-150',     category:'Filters',         unit:'PCS',  unitPrice:1100.00,  quantity:18,   reorderLevel:5,   supplierId:4 }
    ]);

    set('suppliers', [
      { id:1, name:'Bharat Fasteners Pvt Ltd',   contactPerson:'Ramesh Shah',   email:'ramesh@bharatfasteners.com',  phone:'+91-79-2234-5678', address:'GIDC Phase 1, Vatva, Ahmedabad - 382445' },
      { id:2, name:'Vimal Electricals',           contactPerson:'Vimal Patel',   email:'vimal@vimalelec.com',         phone:'+91-79-2650-1234', address:'12, Industrial Estate, Naroda, Ahmedabad - 382330' },
      { id:3, name:'Gujarat Hydraulics Co.',      contactPerson:'Suresh Mehta',  email:'suresh@gujhydraulics.com',    phone:'+91-79-2583-7890', address:'Plot 44, GIDC Odhav, Ahmedabad - 382415' },
      { id:4, name:'National Bearings Ltd',       contactPerson:'Anita Joshi',   email:'anita@nationalbearings.com',  phone:'+91-22-2834-5678', address:'56, Industrial Zone, Thane - 400601' },
      { id:5, name:'SafeGuard PPE Solutions',     contactPerson:'Priya Sharma',  email:'priya@safeguardppe.com',      phone:'+91-80-4123-5678', address:'Electronics City, Bengaluru - 560100' },
      { id:6, name:'Weltek Industries',           contactPerson:'Manoj Kumar',   email:'manoj@weltekindustries.com',  phone:'+91-44-2234-9876', address:'23, Industrial Park, Ambattur, Chennai - 600058' },
      { id:7, name:'Flowmax Pumps Pvt Ltd',       contactPerson:'Deepak Nair',   email:'deepak@flowmaxpumps.com',    phone:'+91-484-2345-678', address:'Kakkanad Industrial Area, Kochi - 682030' }
    ]);

    // Seed 20 recent movements
    const mvs = [];
    const pids   = [1,2,3,5,7,9,11,13,17,18];
    const names  = ['Steel Hex Bolts M12×50','Stainless Steel Nuts M12','Circuit Breaker 32A',
                    'Hydraulic Cylinder 50mm','Ball Bearing 6205','Safety Helmet EN397',
                    'MIG Welding Wire 0.8mm 15kg','Centrifugal Pump 1.5HP',
                    'Copper Cable 2.5mm² 100m','Armoured Cable 4-core 6mm²'];
    const skus   = ['STL-001','STL-002','ELC-001','HYD-001','BRG-001','PPE-001','SLD-001','PMP-001','CBL-001','CBL-002'];
    for (let i = 0; i < 20; i++) {
      const daysAgo = Math.random() * 30;
      const d = new Date(Date.now() - daysAgo * 86400000);
      const pi = i % 10;
      const type = i % 3 === 2 ? 'OUT' : 'IN';
      mvs.push({
        id: i+1,
        productId:   pids[pi],
        productName: names[pi],
        productSku:  skus[pi],
        movementType: type,
        quantity: (i+1)*5 + 10,
        reference: type==='IN' ? `PO-2026-${100+i}` : `SO-2026-${200+i}`,
        notes: type==='IN' ? 'Stock replenishment' : 'Production order fulfilment',
        createdAt: d.toISOString(),
        createdBy: 'Admin User'
      });
    }
    set('movements', mvs);
    set('_ids', { users:2, products:21, suppliers:8, movements:21 });
    set('_seeded', true);
  }

  function now() { return new Date().toISOString(); }

  return { get, set, list, nextId, seed };
})();


// ══════════════════════════════════════════════════════════════
//  SECTION 2 — MOCK ROUTE HANDLERS
// ══════════════════════════════════════════════════════════════

function _mockToken(user) {
  return btoa(unescape(encodeURIComponent(JSON.stringify({
    id: user.id, email: user.email, fullName: user.fullName,
    role: user.role, exp: Date.now() + 86400000
  }))));
}

function _decodeToken(tok) {
  try {
    const u = JSON.parse(decodeURIComponent(escape(atob(tok))));
    return u.exp > Date.now() ? u : null;
  } catch { return null; }
}

// IMPORTANT: exact routes must come before parameterised ones
const MOCK_ROUTES = [
  // ── Auth ────────────────────────────────────────────────────
  ['GET',  '/auth/config',  () => ({ googleEnabled: false })],

  ['POST', '/auth/login', (b) => {
    const user = MockDB.list('users').find(u => u.email === b.email && u.password === b.password);
    if (!user) throw { status:401, message:'Invalid email or password.' };
    return { token: _mockToken(user), role: user.role, fullName: user.fullName, email: user.email };
  }],

  ['POST', '/auth/register', (b) => {
    if (!b.email || !b.password || !b.fullName) throw { status:400, message:'All fields are required.' };
    if (b.password.length < 8) throw { status:400, message:'Password must be at least 8 characters.' };
    const users = MockDB.list('users');
    if (users.find(u => u.email === b.email)) throw { status:409, message:'Email already registered.' };
    const user = { id: MockDB.nextId('users'), email: b.email, password: b.password,
                   fullName: b.fullName, role: 'STAFF', createdAt: new Date().toISOString() };
    users.push(user);
    MockDB.set('users', users);
    return { token: _mockToken(user), role: user.role, fullName: user.fullName, email: user.email };
  }],

  // ── Products ─────────────────────────────────────────────────
  ['GET',    '/products/export', (b, p, u) => {
    const products = MockDB.list('products');
    const hdr  = 'SKU,Name,Category,Unit,Unit Price,Quantity,Reorder Level,Total Value\r\n';
    const rows = products.map(pr =>
      `${pr.sku},"${pr.name}",${pr.category},${pr.unit},${pr.unitPrice},${pr.quantity},${pr.reorderLevel},${(pr.quantity*pr.unitPrice).toFixed(2)}`
    ).join('\r\n');
    return { __csv: true, data: hdr + rows, filename: 'stockpro-products.csv' };
  }],

  ['GET',    '/products',      () => MockDB.list('products').map(p => ({...p, totalValue: p.quantity*p.unitPrice}))],

  ['POST',   '/products',      (b, p, u) => {
    if (u?.role !== 'ADMIN') throw { status:403, message:'Admin access required.' };
    const products = MockDB.list('products');
    if (products.find(x => x.sku === b.sku)) throw { status:409, message:'SKU already exists.' };
    const pr = { id: MockDB.nextId('products'), ...b, quantity: b.quantity||0, createdAt: new Date().toISOString() };
    products.push(pr);
    MockDB.set('products', products);
    return pr;
  }],

  ['GET',    '/products/:id',  (b, p) => {
    const pr = MockDB.list('products').find(x => x.id == p.id);
    if (!pr) throw { status:404, message:'Product not found.' };
    return { ...pr, totalValue: pr.quantity * pr.unitPrice };
  }],

  ['PUT',    '/products/:id',  (b, p, u) => {
    if (u?.role !== 'ADMIN') throw { status:403, message:'Admin access required.' };
    const products = MockDB.list('products');
    const idx = products.findIndex(x => x.id == p.id);
    if (idx === -1) throw { status:404, message:'Product not found.' };
    products[idx] = { ...products[idx], ...b, id: products[idx].id };
    MockDB.set('products', products);
    return products[idx];
  }],

  ['DELETE', '/products/:id',  (b, p, u) => {
    if (u?.role !== 'ADMIN') throw { status:403, message:'Admin access required.' };
    MockDB.set('products', MockDB.list('products').filter(x => x.id != p.id));
    return null;
  }],

  // ── Stock ────────────────────────────────────────────────────
  ['GET',    '/stock/movements',          () => {
    const products = MockDB.list('products');
    return MockDB.list('movements').map(m => {
      const pr = products.find(x => x.id == m.productId) || {};
      return { ...m, productName: pr.name||m.productName||'Unknown', productSku: pr.sku||m.productSku||'' };
    });
  }],

  ['GET',    '/stock/movements/:productId', (b, p) =>
    MockDB.list('movements').filter(m => m.productId == p.productId)
  ],

  ['POST',   '/stock/movement',           (b, p, u) => {
    const products = MockDB.list('products');
    const idx = products.findIndex(x => x.id == b.productId);
    if (idx === -1) throw { status:404, message:'Product not found.' };
    const pr = products[idx];
    if (b.movementType === 'OUT' && pr.quantity < b.quantity)
      throw { status:400, message:`Insufficient stock. Available: ${pr.quantity} ${pr.unit}.` };
    if (b.movementType === 'IN') pr.quantity += Number(b.quantity);
    else                          pr.quantity -= Number(b.quantity);
    products[idx] = pr;
    MockDB.set('products', products);
    const mv = {
      id: MockDB.nextId('movements'),
      productId: b.productId, productName: pr.name, productSku: pr.sku,
      movementType: b.movementType, quantity: Number(b.quantity),
      reference: b.reference||'', notes: b.notes||'',
      createdAt: new Date().toISOString(), createdBy: u?.fullName||'User'
    };
    const mvs = MockDB.list('movements');
    mvs.unshift(mv);
    MockDB.set('movements', mvs);
    return mv;
  }],

  // ── Suppliers ────────────────────────────────────────────────
  ['GET',    '/suppliers',      () => MockDB.list('suppliers')],

  ['POST',   '/suppliers',      (b, p, u) => {
    if (u?.role !== 'ADMIN') throw { status:403, message:'Admin access required.' };
    const s = { id: MockDB.nextId('suppliers'), ...b, createdAt: new Date().toISOString() };
    const ss = MockDB.list('suppliers');
    ss.push(s);
    MockDB.set('suppliers', ss);
    return s;
  }],

  ['PUT',    '/suppliers/:id',  (b, p, u) => {
    if (u?.role !== 'ADMIN') throw { status:403, message:'Admin access required.' };
    const ss = MockDB.list('suppliers');
    const idx = ss.findIndex(x => x.id == p.id);
    if (idx === -1) throw { status:404, message:'Supplier not found.' };
    ss[idx] = { ...ss[idx], ...b, id: ss[idx].id };
    MockDB.set('suppliers', ss);
    return ss[idx];
  }],

  ['DELETE', '/suppliers/:id',  (b, p, u) => {
    if (u?.role !== 'ADMIN') throw { status:403, message:'Admin access required.' };
    MockDB.set('suppliers', MockDB.list('suppliers').filter(x => x.id != p.id));
    return null;
  }],

  // ── Dashboard ────────────────────────────────────────────────
  ['GET', '/dashboard', () => {
    const products  = MockDB.list('products');
    const movements = MockDB.list('movements');
    const catMap = {};
    products.forEach(p => {
      if (!catMap[p.category]) catMap[p.category] = { category: p.category, count:0, totalQty:0, totalValue:0 };
      catMap[p.category].count++;
      catMap[p.category].totalQty   += p.quantity;
      catMap[p.category].totalValue += p.quantity * p.unitPrice;
    });
    const lowStock = products.filter(p => p.quantity <= p.reorderLevel);
    return {
      totalProducts:       products.length,
      totalUnits:          products.reduce((s,p) => s+p.quantity, 0),
      totalInventoryValue: products.reduce((s,p) => s+p.quantity*p.unitPrice, 0),
      lowStockCount:       lowStock.length,
      categoryBreakdown:   Object.values(catMap),
      lowStockItems:       lowStock.map(p => ({...p, totalValue: p.quantity*p.unitPrice})),
      recentMovements:     movements.slice(0, 10).map(m => {
        const pr = products.find(x => x.id == m.productId) || {};
        return { ...m, productName: pr.name||m.productName||'Unknown', productSku: pr.sku||m.productSku||'' };
      })
    };
  }],

  ['GET', '/dashboard/low-stock', () =>
    MockDB.list('products').filter(p => p.quantity <= p.reorderLevel)
  ],

  // ── Reports ──────────────────────────────────────────────────
  ['GET', '/reports/summary', () => {
    const products  = MockDB.list('products');
    const movements = MockDB.list('movements');
    const catMap = {};
    products.forEach(p => {
      if (!catMap[p.category]) catMap[p.category] = { category: p.category, productCount:0, totalQty:0, totalValue:0 };
      catMap[p.category].productCount++;
      catMap[p.category].totalQty   += p.quantity;
      catMap[p.category].totalValue += p.quantity * p.unitPrice;
    });
    const monthMap = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const k = d.toLocaleString('default',{month:'short',year:'numeric'});
      monthMap[k] = { month: k, inQty:0, outQty:0 };
    }
    movements.forEach(m => {
      const k = new Date(m.createdAt).toLocaleString('default',{month:'short',year:'numeric'});
      if (monthMap[k]) {
        if (m.movementType==='IN') monthMap[k].inQty  += m.quantity;
        else                        monthMap[k].outQty += m.quantity;
      }
    });
    return {
      inventorySummary: {
        totalProducts:  products.length,
        totalQty:       products.reduce((s,p)=>s+p.quantity,0),
        lowStockCount:  products.filter(p=>p.quantity<=p.reorderLevel).length,
        totalMovements: movements.length,
        totalValue:     products.reduce((s,p)=>s+p.quantity*p.unitPrice,0)
      },
      categoryStats:    Object.values(catMap),
      monthlyMovements: Object.values(monthMap),
      topProducts:      [...products].sort((a,b)=>(b.quantity*b.unitPrice)-(a.quantity*a.unitPrice))
                                     .slice(0,10).map(p=>({...p, totalValue:p.quantity*p.unitPrice}))
    };
  }]
];

// ── Route matcher ────────────────────────────────────────────
function _matchRoute(method, path) {
  for (const [m, pattern, handler] of MOCK_ROUTES) {
    if (m !== method) continue;
    const pp = pattern.split('/'), rp = path.split('/');
    if (pp.length !== rp.length) continue;
    const params = {};
    let ok = true;
    for (let i = 0; i < pp.length; i++) {
      if (pp[i].startsWith(':')) params[pp[i].slice(1)] = rp[i];
      else if (pp[i] !== rp[i])  { ok = false; break; }
    }
    if (ok) return { handler, params };
  }
  return null;
}

async function _mockDispatch(method, url, body) {
  await new Promise(r => setTimeout(r, 60 + Math.random()*80)); // fake latency
  const path = url.replace(/^\/api/,'').replace(/\?.*$/,'');
  const hit  = _matchRoute(method, path);
  if (!hit) throw new Error(`No mock route for ${method} ${path}`);

  let user = null;
  if (!path.startsWith('/auth/')) {
    const tok = localStorage.getItem('sp_token');
    if (!tok) { _redirectLogin(); throw new Error('Session expired'); }
    user = _decodeToken(tok);
    if (!user) { _redirectLogin(); throw new Error('Session expired'); }
  }

  try {
    return hit.handler(body, hit.params, user);
  } catch (e) {
    if (e.message) throw new Error(e.message);
    throw e;
  }
}

function _redirectLogin() {
  localStorage.removeItem('sp_token');
  localStorage.removeItem('sp_user');
  if (!location.pathname.includes('login')) location.href = 'login.html';
}


// ══════════════════════════════════════════════════════════════
//  SECTION 3 — PUBLIC API CLIENT
// ══════════════════════════════════════════════════════════════

const API = (() => {
  const BASE = '/api';
  // Auto-enable mock in file:// mode; also auto-enable after first server miss
  let _mock = location.protocol === 'file:' || location.hostname === '';

  async function _req(method, path, body) {
    if (_mock) return _mockDispatch(method, BASE + path, body);

    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' }
    };
    const tok = localStorage.getItem('sp_token');
    if (tok) opts.headers['Authorization'] = 'Bearer ' + tok;
    if (body !== undefined) opts.body = JSON.stringify(body);

    let res;
    try {
      res = await fetch(BASE + path, opts);
    } catch (err) {
      // Network / CORS error — fall back to mock permanently for this session
      console.info('[StockPro] Server unreachable — switching to mock mode');
      _mock = true;
      return _mockDispatch(method, BASE + path, body);
    }

    if (res.status === 204) return null;
    if (res.ok) {
      const ct = res.headers.get('content-type') || '';
      return ct.includes('json') ? res.json() : res.text();
    }
    if (res.status === 401) { _redirectLogin(); throw new Error('Session expired'); }
    let msg = `Error ${res.status}`;
    try { const j = await res.json(); msg = j.message || j.error || msg; } catch {}
    throw new Error(msg);
  }

  function saveAuth(data) {
    localStorage.setItem('sp_token', data.token);
    localStorage.setItem('sp_user', JSON.stringify({ email: data.email, fullName: data.fullName, role: data.role }));
  }

  function clearAuth() {
    localStorage.removeItem('sp_token');
    localStorage.removeItem('sp_user');
  }

  function currentUser() {
    try { return JSON.parse(localStorage.getItem('sp_user')); } catch { return null; }
  }

  function isAdmin() { return currentUser()?.role === 'ADMIN'; }

  function requireAuth() {
    if (!localStorage.getItem('sp_token') || !currentUser()) {
      clearAuth(); location.href = 'login.html'; return null;
    }
    return currentUser(); // return user so callers can read role / name
  }

  function logout() { clearAuth(); location.href = 'login.html'; }

  async function forecast(productId, history, horizon = 3) {
    if (_mock) {
      const n   = Math.min(history.length, 4);
      const avg = history.slice(-n).reduce((a,b)=>a+b,0) / n;
      return {
        product_id:      productId,
        forecast_values: Array.from({length: horizon}, () => Math.max(1, Math.round(avg * (0.9 + Math.random()*0.2)))),
        method:          'moving_average',
        message:         'Demo forecast (AI service not running)'
      };
    }
    try {
      const res = await fetch('http://localhost:5000/forecast', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ product_id: productId, history, horizon })
      });
      return res.json();
    } catch {
      // Fallback mock forecast if AI service is down
      const n   = Math.min(history.length, 4);
      const avg = history.slice(-n).reduce((a,b)=>a+b,0) / n;
      return {
        product_id: productId,
        forecast_values: Array.from({length: horizon}, () => Math.max(1, Math.round(avg * (0.9 + Math.random()*0.2)))),
        method: 'moving_average', message: 'Demo forecast (AI service offline)'
      };
    }
  }

  return {
    get:         path       => _req('GET',    path),
    post:        (path,b)   => _req('POST',   path, b),
    put:         (path,b)   => _req('PUT',    path, b),
    del:         path       => _req('DELETE', path),
    delete:      path       => _req('DELETE', path),   // alias
    patch:       (path,b)   => _req('PATCH',  path, b),
    saveAuth, clearAuth, currentUser, isAdmin, requireAuth, logout, forecast,
    isMock: () => _mock
  };
})();

// Seed the mock DB on page load
MockDB.seed();
