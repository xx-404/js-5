(() => {
  const pageKey = window.MES_PAGE || 'dashboard';
  const query = new URLSearchParams(window.location.search);
  const presetOrderId = query.get('orderId') || '';
  const STORAGE_KEY = 'mes-multi-page-demo-state';

  const menuGroups = [
    {
      title: '运营总览',
      items: [
        { key: 'dashboard', file: 'index.html', title: '生产看板', desc: '总览生产进度、告警、产线与班组动态' }
      ]
    },
    {
      title: '生产执行',
      items: [
        { key: 'orders', file: 'orders.html', title: '工单管理', desc: '创建、查看、启动和完工工单' },
        { key: 'planning', file: 'planning.html', title: '排产计划', desc: '维护工单排产、日期与班次安排' },
        { key: 'report', file: 'report.html', title: '生产报工', desc: '录入产出、良品、不良与工时' },
        { key: 'workforce', file: 'workforce.html', title: '人员班组', desc: '查看岗位分配与班组出勤状态' },
        { key: 'station', file: 'station.html', title: '工位管理', desc: '维护工位状态、人员与换型节拍' },
        { key: 'andon', file: 'andon.html', title: '安灯中心', desc: '上报异常、响应进度与闭环处理' },
        { key: 'trace', file: 'trace.html', title: '追溯查询', desc: '维护 SN、批次和工单追溯关系' }
      ]
    },
    {
      title: '质量工艺',
      items: [
        { key: 'quality', file: 'quality.html', title: '质量检验', desc: '维护首检、巡检和终检记录' },
        { key: 'document', file: 'document.html', title: '工艺文件', desc: '管理作业指导书、版本与生效状态' },
        { key: 'supplier', file: 'supplier.html', title: '来料管理', desc: '登记来料检验、供应商与处理结论' }
      ]
    },
    {
      title: '设备资产',
      items: [
        { key: 'equipment', file: 'equipment.html', title: '设备管理', desc: '查看设备状态并执行点检更新' },
        { key: 'maintenance', file: 'maintenance.html', title: '保养计划', desc: '安排设备点检、保养与执行状态' },
        { key: 'energy', file: 'energy.html', title: '能耗监控', desc: '统计产线电耗、水耗和碳排数据' }
      ]
    },
    {
      title: '仓储物流',
      items: [
        { key: 'inventory', file: 'inventory.html', title: '库存管理', desc: '处理物料入库、领料和库存预警' },
        { key: 'shipping', file: 'shipping.html', title: '发运管理', desc: '维护出库单、承运信息与签收状态' }
      ]
    }
  ];

  const pageMeta = Object.fromEntries(menuGroups.flatMap((group) => group.items.map((item) => [item.key, item])));
  const lineList = ['SMT-01', 'ASM-02', 'PKG-03'];

  function createDefaultState() {
    return {
      selectedLine: 'all',
      filters: {
        status: 'all',
        keyword: ''
      },
      orders: [
        {
          id: 'ORD-1001',
          orderNo: 'MO-202606-101',
          productName: '智能传感器控制板',
          line: 'SMT-01',
          priority: '高',
          planQty: 1800,
          completedQty: 1260,
          goodQty: 1225,
          defectQty: 35,
          status: '生产中',
          planDate: '2026-06-13',
          remark: '重点订单，需优先备料',
          progress: 70,
          operator: '一班组',
          lastUpdate: '09:30'
        },
        {
          id: 'ORD-1002',
          orderNo: 'MO-202606-102',
          productName: '伺服驱动器主控单元',
          line: 'ASM-02',
          priority: '中',
          planQty: 960,
          completedQty: 430,
          goodQty: 419,
          defectQty: 11,
          status: '生产中',
          planDate: '2026-06-13',
          remark: '下午安排终检抽检',
          progress: 45,
          operator: '二班组',
          lastUpdate: '10:05'
        },
        {
          id: 'ORD-1003',
          orderNo: 'MO-202606-103',
          productName: '工业网关通信模组',
          line: 'PKG-03',
          priority: '低',
          planQty: 1200,
          completedQty: 1200,
          goodQty: 1188,
          defectQty: 12,
          status: '已完成',
          planDate: '2026-06-12',
          remark: '已完成包装入库',
          progress: 100,
          operator: '包装组',
          lastUpdate: '08:20'
        },
        {
          id: 'ORD-1004',
          orderNo: 'MO-202606-104',
          productName: '能源采集终端',
          line: 'SMT-01',
          priority: '高',
          planQty: 1500,
          completedQty: 0,
          goodQty: 0,
          defectQty: 0,
          status: '待开工',
          planDate: '2026-06-14',
          remark: '等待来料确认',
          progress: 0,
          operator: '计划排产',
          lastUpdate: '11:00'
        }
      ],
      reports: [
        { id: 'R-9001', time: '10:20', orderId: 'ORD-1001', output: 120, goodQty: 117, defectQty: 3, hours: 1.5, operator: '张晓峰', remark: '过炉温度已校正' },
        { id: 'R-9002', time: '09:50', orderId: 'ORD-1002', output: 90, goodQty: 88, defectQty: 2, hours: 1, operator: '陈可心', remark: '装配节拍稳定' },
        { id: 'R-9003', time: '09:15', orderId: 'ORD-1001', output: 110, goodQty: 106, defectQty: 4, hours: 1, operator: '张晓峰', remark: '更换一批焊膏' }
      ],
      qualityRecords: [
        { id: 'Q-7001', orderId: 'ORD-1001', type: '巡检', result: '合格', inspector: '李梦瑶', time: '10:10', remark: '锡点外观正常' },
        { id: 'Q-7002', orderId: 'ORD-1002', type: '首检', result: '待复判', inspector: '高志峰', time: '09:40', remark: '扭矩值接近上限' },
        { id: 'Q-7003', orderId: 'ORD-1003', type: '终检', result: '合格', inspector: '李梦瑶', time: '08:55', remark: '包装标签一致' }
      ],
      equipment: [
        { id: 'EQ-301', name: '高速贴片机', line: 'SMT-01', status: '运行中', oee: 91, owner: '黄工', remark: '设备运行平稳' },
        { id: 'EQ-302', name: '回流焊炉', line: 'SMT-01', status: '待机', oee: 84, owner: '黄工', remark: '等待下一批次' },
        { id: 'EQ-401', name: '自动锁附机', line: 'ASM-02', status: '运行中', oee: 88, owner: '赵工', remark: '扭矩程序已更新' },
        { id: 'EQ-501', name: '自动包装线', line: 'PKG-03', status: '维护中', oee: 72, owner: '苏工', remark: '更换传感器中' }
      ],
      inventory: [
        { id: 'INV-001', code: 'MAT-A100', name: 'MCU 主控芯片', type: '原料', qty: 2800, safetyStock: 1200, location: 'A-01-03' },
        { id: 'INV-002', code: 'MAT-B210', name: '铝电解电容', type: '原料', qty: 860, safetyStock: 900, location: 'A-02-02' },
        { id: 'INV-003', code: 'WIP-330', name: '焊接半成品板', type: '半成品', qty: 540, safetyStock: 300, location: 'WIP-01' },
        { id: 'INV-004', code: 'FG-520', name: '工业网关成品', type: '成品', qty: 180, safetyStock: 150, location: 'FG-02' }
      ],
      inventoryTransactions: [],
      plans: [
        { id: 'PL-1001', orderId: 'ORD-1001', line: 'SMT-01', planDate: '2026-06-14', shift: '白班', status: '已下发' },
        { id: 'PL-1002', orderId: 'ORD-1002', line: 'ASM-02', planDate: '2026-06-14', shift: '夜班', status: '待排产' }
      ],
      teams: [
        { id: 'EMP-001', name: '张晓峰', groupName: '一班组', role: 'SMT 操作员', status: '在岗' },
        { id: 'EMP-002', name: '李梦瑶', groupName: '质量组', role: '检验员', status: '在岗' },
        { id: 'EMP-003', name: '陈可心', groupName: '二班组', role: '装配员', status: '培训中' }
      ],
      maintenancePlans: [
        { id: 'MT-3001', equipmentId: 'EQ-301', type: '日保养', planDate: '2026-06-14', owner: '黄工', status: '待执行' },
        { id: 'MT-3002', equipmentId: 'EQ-501', type: '校准', planDate: '2026-06-15', owner: '苏工', status: '执行中' }
      ],
      andons: [
        { id: 'AND-001', line: 'ASM-02', type: '设备异常', owner: '陈工', status: '处理中', time: '10:18', remark: '锁附机扭矩报警' },
        { id: 'AND-002', line: 'SMT-01', type: '物料短缺', owner: '仓储协调', status: '待响应', time: '09:36', remark: '焊膏余量不足' }
      ],
      traceRecords: [
        { id: 'TR-001', serialNo: 'SN-20260613-001', orderId: 'ORD-1001', batchNo: 'LOT-20260613-A', process: '贴片', status: '已绑定' },
        { id: 'TR-002', serialNo: 'SN-20260613-002', orderId: 'ORD-1002', batchNo: 'LOT-20260613-B', process: '装配', status: '已绑定' }
      ],
      documents: [
        { id: 'DOC-001', orderId: 'ORD-1001', name: '贴片工艺指导书', version: 'V2.1', status: '生效中' },
        { id: 'DOC-002', orderId: 'ORD-1002', name: '装配扭矩规范', version: 'V1.3', status: '待审批' }
      ],
      shipments: [
        { id: 'SHIP-001', orderId: 'ORD-1003', customer: '华南能源客户', carrier: '德邦工业物流', status: '已签收' },
        { id: 'SHIP-002', orderId: 'ORD-1002', customer: '华东自动化客户', carrier: '顺丰工业物流', status: '待出库' }
      ],
      supplierRecords: [
        { id: 'SUP-001', orderId: 'ORD-1001', supplier: '宏达电子', material: 'MCU 主控芯片', result: '合格' },
        { id: 'SUP-002', orderId: 'ORD-1004', supplier: '智联材料', material: '铝电解电容', result: '待检' }
      ],
      energyRecords: [
        { id: 'EN-001', line: 'SMT-01', shift: '白班', power: 420, water: 2.4, carbon: 235, time: '10:00' },
        { id: 'EN-002', line: 'ASM-02', shift: '白班', power: 310, water: 1.6, carbon: 173, time: '10:00' }
      ],
      stations: [
        { id: 'ST-001', code: 'ST-SMT-01', line: 'SMT-01', process: '印刷', owner: '刘工', status: '运行中' },
        { id: 'ST-002', code: 'ST-ASM-03', line: 'ASM-02', process: '锁附', owner: '赵工', status: '换型中' },
        { id: 'ST-003', code: 'ST-PKG-02', line: 'PKG-03', process: '包装', owner: '苏工', status: '待机' }
      ],
      timeline: [
        { time: '10:30', text: 'SMT-01 报工新增 120 件，当前工单完成率提升至 70%' },
        { time: '10:10', text: '巡检完成，MO-202606-101 检验结果为合格' },
        { time: '09:45', text: 'ASM-02 更新装配程序，设备 OEE 提升 2%' },
        { time: '09:20', text: '库存预警：铝电解电容低于安全库存' }
      ]
    };
  }

  function loadState() {
    const base = createDefaultState();
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!saved || typeof saved !== 'object') return base;
      return {
        ...base,
        ...saved,
        filters: {
          ...base.filters,
          ...(saved.filters || {})
        },
        inventoryTransactions: Array.isArray(saved.inventoryTransactions) ? saved.inventoryTransactions : []
      };
    } catch {
      return base;
    }
  }

  let state = loadState();
  let toastTimer = null;
  const selectedIds = new Set();
  let planFormData = null;
  let planConflictMessage = null;
  let planDeleteHandler = null;
  let documentFormData = null;
  let shipmentFormData = null;
  let shipmentConflictMessage = null;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  function resetState() {
    state = createDefaultState();
    selectedIds.clear();
    saveState();
    renderCurrentPage();
    showToast('已恢复演示数据');
  }

  function e(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function nowTime() {
    return new Date().toTimeString().slice(0, 5);
  }

  function generateId(prefix) {
    return prefix + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  }

  function generateOrderNo() {
    const suffix = Math.floor(100 + Math.random() * 900);
    return 'MO-202606-' + suffix;
  }

  function getOrderById(id) {
    return state.orders.find((item) => item.id === id);
  }

  function getSelectedOrders() {
    return Array.from(selectedIds).map((id) => getOrderById(id)).filter(Boolean);
  }

  function computeSelectedSummary() {
    const orders = getSelectedOrders();
    return {
      count: orders.length,
      totalPlan: orders.reduce((sum, item) => sum + item.planQty, 0),
      totalCompleted: orders.reduce((sum, item) => sum + item.completedQty, 0),
      totalGood: orders.reduce((sum, item) => sum + item.goodQty, 0),
      lines: Array.from(new Set(orders.map((item) => item.line)))
    };
  }

  function getFilteredOrders() {
    const keyword = (state.filters.keyword || '').trim().toLowerCase();
    return state.orders.filter((item) => {
      const statusOk = state.filters.status === 'all' || item.status === state.filters.status;
      const keywordOk = !keyword || item.orderNo.toLowerCase().includes(keyword) || item.productName.toLowerCase().includes(keyword);
      return statusOk && keywordOk;
    });
  }

  function getEquipmentById(id) {
    return state.equipment.find((item) => item.id === id);
  }

  function formatRate(order) {
    if (!order || !order.completedQty) return '0.0%';
    return ((order.goodQty / order.completedQty) * 100).toFixed(1) + '%';
  }

  function getInventoryStatus(item) {
    return item.qty <= item.safetyStock ? '预警' : '正常';
  }

  function findPlanConflict(orderId, line, planDate, shift) {
    const sameOrderSameSlot = state.plans.find(
      (plan) => plan.orderId === orderId && plan.planDate === planDate && plan.shift === shift
    );
    if (sameOrderSameSlot) {
      if (sameOrderSameSlot.line === line) {
        return '同一工单已在 ' + e(line) + ' ' + e(planDate) + ' ' + e(shift) + ' 排产（计划号 ' + e(sameOrderSameSlot.id) + '），请勿重复排产';
      }
      return '该工单已在 ' + e(sameOrderSameSlot.line) + ' ' + e(planDate) + ' ' + e(shift) + ' 排产（计划号 ' + e(sameOrderSameSlot.id) + '），同一工单同一班次不能同时安排到多条产线';
    }
    const lineConflict = state.plans.find(
      (plan) => plan.orderId !== orderId && plan.line === line && plan.planDate === planDate && plan.shift === shift
    );
    if (lineConflict) {
      const conflictOrder = getOrderById(lineConflict.orderId);
      return e(line) + ' 在 ' + e(planDate) + ' ' + e(shift) + ' 已排产工单 ' + e(conflictOrder ? conflictOrder.orderNo : lineConflict.orderId) + '（计划号 ' + e(lineConflict.id) + '），同一产线同一班次不能同时安排不同工单';
    }
    return null;
  }

  function getPlanFormValues() {
    if (planFormData) return planFormData;
    return {
      orderId: state.orders[0]?.id || '',
      line: 'SMT-01',
      planDate: '2026-06-14',
      shift: '白班'
    };
  }

  function getDocumentGroups() {
    const groups = {};
    state.documents.forEach((doc) => {
      const key = doc.orderId + '::' + doc.name;
      if (!groups[key]) {
        const order = getOrderById(doc.orderId);
        groups[key] = {
          orderId: doc.orderId,
          name: doc.name,
          orderNo: order ? order.orderNo : doc.orderId,
          versions: []
        };
      }
      groups[key].versions.push(doc);
    });
    return Object.values(groups);
  }

  function findDocumentVersionExists(orderId, name, version) {
    return state.documents.find(
      (doc) => doc.orderId === orderId && doc.name === name && doc.version === version
    );
  }

  function suggestNextVersion(orderId, name) {
    const versions = state.documents
      .filter((doc) => doc.orderId === orderId && doc.name === name)
      .map((doc) => doc.version);
    let maxMajor = 0;
    let maxMinor = 0;
    let parsed = false;
    versions.forEach((value) => {
      const match = /^V(\d+)\.(\d+)$/i.exec(value);
      if (!match) return;
      parsed = true;
      const major = Number(match[1]);
      const minor = Number(match[2]);
      if (major > maxMajor || (major === maxMajor && minor > maxMinor)) {
        maxMajor = major;
        maxMinor = minor;
      }
    });
    if (!parsed) return '';
    let candidate = 'V' + maxMajor + '.' + (maxMinor + 1);
    while (versions.includes(candidate)) {
      maxMinor += 1;
      candidate = 'V' + maxMajor + '.' + (maxMinor + 1);
    }
    return candidate;
  }

  function getDocumentFormValues() {
    if (documentFormData) return documentFormData;
    return {
      orderId: state.orders[0]?.id || '',
      name: '',
      version: 'V1.0',
      status: '待审批'
    };
  }

  function findShipmentConflict(orderId) {
    const activeShipment = state.shipments.find(
      (ship) => ship.orderId === orderId && (ship.status === '待出库' || ship.status === '运输中')
    );
    if (activeShipment) {
      return '工单已有' + e(activeShipment.status) + '的发运单（' + e(activeShipment.id) + '），请推进现有发运单状态后再创建新的';
    }
    return null;
  }

  function getShipmentFormValues() {
    if (shipmentFormData) return shipmentFormData;
    const completedOrder = state.orders.find((order) => order.status === '已完成');
    return {
      orderId: completedOrder ? completedOrder.id : (state.orders[0]?.id || ''),
      customer: '华东自动化客户',
      carrier: '顺丰工业物流'
    };
  }

  function getBadgeClass(status) {
    if (['生产中', '运行中', '处理中', '执行中', '运输中', '在岗'].includes(status)) return 'running';
    if (['已完成', '合格', '正常', '已下发', '已绑定', '已签收', '生效中', '已排产'].includes(status)) return 'done';
    if (['待开工', '待机', '待排产', '待执行', '待响应', '待出库', '待检'].includes(status)) return 'pending';
    if (['维护中', '培训中', '换型中', '待复判', '让步接收', '待审批'].includes(status)) return 'warning';
    if (['故障', '不合格', '预警', '休假'].includes(status)) return 'danger';
    return 'idle';
  }

  function badge(status) {
    return `<span class="badge ${getBadgeClass(status)}">${e(status)}</span>`;
  }

  function addTimeline(text) {
    state.timeline.unshift({ time: nowTime(), text });
    state.timeline = state.timeline.slice(0, 10);
  }

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  function commit(message) {
    saveState();
    renderCurrentPage();
    if (message) showToast(message);
  }

  function renderMenu() {
    return menuGroups.map((group) => `
      <section class="menu-group">
        <h3 class="menu-group-title">${e(group.title)}</h3>
        <div class="menu-links">
          ${group.items.map((item) => `
            <a href="${item.file}" class="menu-link ${item.key === pageKey ? 'active' : ''}">
              <span>${e(item.title)}</span>
              <small>${e(item.desc)}</small>
            </a>
          `).join('')}
        </div>
      </section>
    `).join('');
  }

  function renderShell() {
    const current = pageMeta[pageKey] || pageMeta.dashboard;
    document.title = `${current.title} - MES 系统`;
    document.body.innerHTML = `
      <div class="app-shell">
        <aside class="sidebar">
          <div class="sidebar-head">
            <div class="eyebrow">MES 多页面演示</div>
            <h1>功能菜单</h1>
            <p>每个菜单单独拆分为一个 HTML 页面，数据通过浏览器本地存储联动。</p>
          </div>
          <nav class="menu-scroll">${renderMenu()}</nav>
        </aside>
        <main class="page-shell">
          <header class="page-header panel">
            <div>
              <div class="eyebrow">${e(current.title)}</div>
              <h2>${e(current.title)}</h2>
              <p>${e(current.desc)}</p>
            </div>
            <div class="header-actions">
              <button class="ghost-btn" id="goDashboardBtn" type="button">返回首页</button>
              <button class="primary-btn" id="resetStateBtn" type="button">恢复演示数据</button>
            </div>
          </header>
          <section id="pageContent"></section>
        </main>
      </div>
      <div class="toast" id="toast"></div>
    `;

    document.getElementById('resetStateBtn').addEventListener('click', resetState);
    document.getElementById('goDashboardBtn').addEventListener('click', () => {
      window.location.href = 'index.html';
    });
  }

  function optionsFromOrders(selectedValue) {
    return state.orders.map((item) => `<option value="${item.id}" ${item.id === selectedValue ? 'selected' : ''}>${e(item.orderNo)} · ${e(item.productName)}</option>`).join('');
  }

  function optionsFromEquipment(selectedValue) {
    return state.equipment.map((item) => `<option value="${item.id}" ${item.id === selectedValue ? 'selected' : ''}>${e(item.id)} · ${e(item.name)}</option>`).join('');
  }

  function optionsFromLines(selectedValue) {
    return lineList.map((line) => `<option value="${line}" ${line === selectedValue ? 'selected' : ''}>${e(line)}</option>`).join('');
  }

  function sectionCard(title, desc, body, action = '') {
    return `
      <section class="panel">
        <div class="panel-head">
          <div>
            <h3>${e(title)}</h3>
            <small>${e(desc)}</small>
          </div>
          ${action}
        </div>
        ${body}
      </section>
    `;
  }

  function twoColumn(left, right) {
    return `<div class="content-grid">${left}${right}</div>`;
  }

  function renderDashboard() {
    const running = state.orders.filter((item) => item.status === '生产中').length;
    const pending = state.orders.filter((item) => item.status === '待开工').length;
    const done = state.orders.filter((item) => item.status === '已完成').length;
    const scheduled = state.orders.filter((item) => item.status === '已排产').length;
    const signedShipments = state.shipments.filter((ship) => ship.status === '已签收').length;
    const totalPlan = state.orders.reduce((sum, item) => sum + item.planQty, 0);
    const totalCompleted = state.orders.reduce((sum, item) => sum + item.completedQty, 0);
    const totalGood = state.orders.reduce((sum, item) => sum + item.goodQty, 0);
    const lineFilter = state.selectedLine || 'all';
    const filteredOrders = state.orders.filter((item) => lineFilter === 'all' || item.line === lineFilter);
    const alerts = [];

    state.equipment.forEach((item) => {
      if (item.status === '故障') alerts.push({ title: `${item.name} 故障`, text: `${item.line} 设备异常，请尽快处理`, level: 'danger' });
      if (item.status === '维护中') alerts.push({ title: `${item.name} 维护中`, text: item.remark || '设备维护中，关注排程影响', level: 'warning' });
    });

    state.inventory.forEach((item) => {
      if (item.qty <= item.safetyStock) alerts.push({ title: `${item.name} 库存预警`, text: `当前库存 ${item.qty}，低于安全库存 ${item.safetyStock}`, level: 'warning' });
    });

    state.qualityRecords.forEach((item) => {
      if (item.result !== '合格') {
        const order = getOrderById(item.orderId);
        alerts.push({ title: `${item.type} ${item.result}`, text: `${order ? order.orderNo : item.orderId} 需质量复核`, level: item.result === '不合格' ? 'danger' : 'warning' });
      }
    });

    const lineCards = lineList.map((line) => {
      const orders = state.orders.filter((item) => item.line === line);
      const equipment = state.equipment.filter((item) => item.line === line);
      const planQty = orders.reduce((sum, item) => sum + item.planQty, 0);
      const completedQty = orders.reduce((sum, item) => sum + item.completedQty, 0);
      const progress = planQty ? Math.round((completedQty / planQty) * 100) : 0;
      const oee = equipment.length ? Math.round(equipment.reduce((sum, item) => sum + item.oee, 0) / equipment.length) : 0;
      return `
        <div class="mini-card">
          <strong>${e(line)}</strong>
          <small>工单 ${orders.length} 个 · 设备 ${equipment.length} 台</small>
          <div class="row-line"><span>达成率</span><strong>${progress}%</strong></div>
          <div class="progress"><div style="width:${progress}%"></div></div>
          <div class="row-line"><span>平均 OEE</span><strong>${oee}%</strong></div>
        </div>
      `;
    }).join('');

    const stats = `
      <div class="stats-grid">
        <div class="metric-card"><small>生产中工单</small><strong>${running}</strong><span>白班 08:00 - 20:00</span></div>
        <div class="metric-card"><small>待开工工单</small><strong>${pending}</strong><span>待排产与待来料同步关注</span></div>
        <div class="metric-card"><small>已排产工单</small><strong>${scheduled}</strong><span>已下发产线，待开工生产</span></div>
        <div class="metric-card"><small>已完成工单</small><strong>${done}</strong><span>成品已可转入发运流程</span></div>
        <div class="metric-card"><small>达成率</small><strong>${totalPlan ? ((totalCompleted / totalPlan) * 100).toFixed(1) : '0.0'}%</strong><span>良品 ${totalGood} 件</span></div>
        <div class="metric-card"><small>已签收发运</small><strong>${signedShipments}</strong><span>客户已确认收货</span></div>
      </div>
    `;

    const progressList = filteredOrders.length ? filteredOrders.map((order) => `
      <div class="list-card">
        <div class="list-top">
          <div>
            <strong>${e(order.orderNo)}</strong>
            <small>${e(order.productName)} · ${e(order.line)} · ${e(order.operator)}</small>
          </div>
          ${badge(order.status)}
        </div>
        <div class="row-line"><span>计划 ${order.planQty} · 完成 ${order.completedQty} · 良率 ${formatRate(order)}</span><strong>${order.progress}%</strong></div>
        <div class="progress"><div style="width:${order.progress}%"></div></div>
      </div>
    `).join('') : '<div class="empty">当前筛选条件下暂无工单</div>';

    const alertList = alerts.length ? alerts.slice(0, 6).map((item) => `
      <div class="alert-item ${item.level}">
        <strong>${e(item.title)}</strong>
        <small>${e(item.text)}</small>
      </div>
    `).join('') : '<div class="empty">暂无告警，当前产线运行平稳</div>';

    const timeline = state.timeline.slice(0, 8).map((item) => `
      <div class="timeline-item">
        <span>${e(item.time)}</span>
        <div>${e(item.text)}</div>
      </div>
    `).join('');

    return `
      ${stats}
      ${twoColumn(
        sectionCard(
          '工单推进进度',
          '自动联动工单、报工与良率状态',
          `
            <div class="filter-row">
              <button class="small-btn ${lineFilter === 'all' ? 'active' : ''}" data-line="all">全部产线</button>
              ${lineList.map((line) => `<button class="small-btn ${lineFilter === line ? 'active' : ''}" data-line="${line}">${line}</button>`).join('')}
            </div>
            <div class="stack-list">${progressList}</div>
          `,
          '<a class="ghost-link" href="orders.html">进入工单管理</a>'
        ),
        sectionCard('告警与提醒', '异常停机、低良率、库存预警', `<div class="stack-list">${alertList}</div>`, '<a class="ghost-link" href="quality.html">查看质量检验</a>')
      )}
      ${twoColumn(
        sectionCard('产线节拍', '展示产线利用率、节拍与在制品情况', `<div class="card-grid">${lineCards}</div>`),
        sectionCard('班组动态', '记录当前演示场景的关键事件', `<div class="stack-list">${timeline}</div>`, '<a class="ghost-link" href="report.html">去生产报工</a>')
      )}
    `;
  }

  function renderOrders() {
    const filtered = getFilteredOrders();

    const hasSelection = selectedIds.size > 0;
    const summary = hasSelection ? computeSelectedSummary() : null;
    const selectedOrders = hasSelection ? getSelectedOrders() : [];
    const startableCount = selectedOrders.filter((item) => item.status === '待开工').length;
    const completableCount = selectedOrders.filter((item) => item.status !== '已完成').length;

    const rows = filtered.length ? filtered.map((order) => `
      <tr>
        <td><input type="checkbox" class="batch-checkbox" data-order-checkbox="${order.id}" ${selectedIds.has(order.id) ? 'checked' : ''}></td>
        <td>${e(order.orderNo)}</td>
        <td>${e(order.productName)}<br><small>优先级：${e(order.priority)}</small></td>
        <td>${e(order.line)}</td>
        <td>${order.planQty}</td>
        <td>${order.completedQty}</td>
        <td>${formatRate(order)}</td>
        <td>${badge(order.status)}</td>
        <td>
          <div class="table-actions">
            ${order.status === '待开工' ? `<button class="small-btn" data-order-action="start" data-id="${order.id}">开工</button>` : ''}
            ${order.status !== '已完成' ? `<button class="small-btn" data-order-action="complete" data-id="${order.id}">完工</button>` : ''}
            <a class="small-link" href="report.html?orderId=${order.id}">去报工</a>
          </div>
        </td>
      </tr>
    `).join('') : '<tr><td colspan="9"><div class="empty">没有匹配的工单记录</div></td></tr>';

    const selectionSummary = hasSelection ? `
      <div class="batch-summary" id="batchSummary">
        <div class="batch-summary-stats">
          <div class="batch-stat-item">
            <span class="batch-stat-label">已选工单</span>
            <strong>${summary.count}</strong>
          </div>
          <div class="batch-stat-item">
            <span class="batch-stat-label">计划总数</span>
            <strong>${summary.totalPlan}</strong>
          </div>
          <div class="batch-stat-item">
            <span class="batch-stat-label">完成总数</span>
            <strong>${summary.totalCompleted}</strong>
          </div>
          <div class="batch-stat-item">
            <span class="batch-stat-label">良品总数</span>
            <strong>${summary.totalGood}</strong>
          </div>
          <div class="batch-summary-lines">
            <span class="batch-stat-label">涉及产线</span>
            ${summary.lines.map((line) => `<span class="batch-line-tag">${e(line)}</span>`).join('')}
          </div>
        </div>
        <div class="batch-actions">
          <button class="primary-btn" id="batchStartBtn" type="button" ${startableCount === 0 ? 'disabled' : ''}>批量开工</button>
          <button class="primary-btn" id="batchCompleteBtn" type="button" ${completableCount === 0 ? 'disabled' : ''}>批量完工</button>
          <button class="ghost-btn" id="batchClearBtn" type="button">取消选择</button>
        </div>
      </div>
    ` : '';

    return twoColumn(
      sectionCard(
        '工单列表',
        '支持创建、启动、完工与优先级查看',
        `
          <div class="toolbar-row">
            <select id="statusFilter">
              <option value="all" ${state.filters.status === 'all' ? 'selected' : ''}>全部状态</option>
              <option value="待开工" ${state.filters.status === '待开工' ? 'selected' : ''}>待开工</option>
              <option value="生产中" ${state.filters.status === '生产中' ? 'selected' : ''}>生产中</option>
              <option value="已完成" ${state.filters.status === '已完成' ? 'selected' : ''}>已完成</option>
            </select>
            <input id="keywordFilter" type="text" value="${e(state.filters.keyword)}" placeholder="搜索工单号 / 产品名">
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th><input type="checkbox" class="batch-checkbox" id="selectAllCheckbox"></th>
                  <th>工单号</th>
                  <th>产品</th>
                  <th>产线</th>
                  <th>计划数量</th>
                  <th>完成数量</th>
                  <th>良率</th>
                  <th>状态</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody id="orderTableBody">${rows}</tbody>
            </table>
          </div>
          ${selectionSummary}
        `
      ),
      sectionCard(
        '新建工单',
        '创建后自动进入待开工列表',
        `
          <form id="orderForm" class="form-grid">
            <div class="field"><label>工单号</label><input name="orderNo" type="text" value="${e(generateOrderNo())}"></div>
            <div class="field"><label>产品名称</label><input name="productName" type="text" placeholder="如 工业边缘采集器"></div>
            <div class="field"><label>生产产线</label><select name="line">${optionsFromLines('SMT-01')}</select></div>
            <div class="field"><label>优先级</label><select name="priority"><option value="高">高</option><option value="中">中</option><option value="低">低</option></select></div>
            <div class="field"><label>计划数量</label><input name="planQty" type="number" min="1" value="1200"></div>
            <div class="field"><label>计划日期</label><input name="planDate" type="date" value="2026-06-14"></div>
            <div class="field full"><label>工单说明</label><textarea name="remark" placeholder="填写工艺说明、换线要求或物料限制"></textarea></div>
            <div class="full button-row"><button class="primary-btn" type="submit">保存工单</button></div>
          </form>
        `
      )
    );
  }

  function renderReport() {
    const rows = state.reports.slice(0, 10).map((item) => {
      const order = getOrderById(item.orderId);
      return `
        <tr>
          <td>${e(item.time)}</td>
          <td>${e(order ? order.orderNo : item.orderId)}</td>
          <td>${item.output}</td>
          <td>${item.goodQty}</td>
          <td>${item.defectQty}</td>
          <td>${item.hours}h</td>
        </tr>
      `;
    }).join('');

    return twoColumn(
      sectionCard(
        '生产报工',
        '选择工单后提交产量、良品、不良与工时',
        `
          <form id="reportForm" class="form-grid">
            <div class="field"><label>关联工单</label><select name="orderId">${optionsFromOrders(presetOrderId || state.orders[0]?.id)}</select></div>
            <div class="field"><label>本次产出</label><input name="output" type="number" min="1" value="120"></div>
            <div class="field"><label>良品数量</label><input name="goodQty" type="number" min="0" value="116"></div>
            <div class="field"><label>不良数量</label><input name="defectQty" type="number" min="0" value="4"></div>
            <div class="field"><label>报工工时</label><input name="hours" type="number" min="0.5" step="0.5" value="1.5"></div>
            <div class="field"><label>操作员</label><input name="operator" type="text" value="张晓峰"></div>
            <div class="field full"><label>备注</label><textarea name="remark" placeholder="填写换料、停机、异常处理等信息"></textarea></div>
            <div class="full button-row"><button class="primary-btn" type="submit">提交报工</button></div>
          </form>
        `
      ),
      sectionCard(
        '最近报工记录',
        '最近 10 条报工实时更新',
        `
          <div class="table-wrap">
            <table>
              <thead><tr><th>时间</th><th>工单</th><th>产出</th><th>良品</th><th>不良</th><th>工时</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        `
      )
    );
  }

  function renderQuality() {
    const rows = state.qualityRecords.slice(0, 10).map((item) => {
      const order = getOrderById(item.orderId);
      return `
        <tr>
          <td>${e(item.id)}</td>
          <td>${e(order ? order.orderNo : item.orderId)}</td>
          <td>${e(item.type)}</td>
          <td>${badge(item.result)}</td>
          <td>${e(item.inspector)}</td>
          <td>${e(item.time)}</td>
        </tr>
      `;
    }).join('');

    return twoColumn(
      sectionCard(
        '质检记录',
        '首检、巡检、终检统一展示',
        `<div class="table-wrap"><table><thead><tr><th>检验单号</th><th>工单</th><th>类型</th><th>结果</th><th>检验员</th><th>时间</th></tr></thead><tbody>${rows}</tbody></table></div>`
      ),
      sectionCard(
        '新增质检',
        '不合格将自动进入异常流程关注',
        `
          <form id="qualityForm" class="form-grid">
            <div class="field"><label>关联工单</label><select name="orderId">${optionsFromOrders(state.orders[0]?.id)}</select></div>
            <div class="field"><label>检验类型</label><select name="type"><option value="首检">首检</option><option value="巡检">巡检</option><option value="终检">终检</option></select></div>
            <div class="field"><label>检验结果</label><select name="result"><option value="合格">合格</option><option value="待复判">待复判</option><option value="不合格">不合格</option></select></div>
            <div class="field"><label>检验员</label><input name="inspector" type="text" value="李梦瑶"></div>
            <div class="field full"><label>检验说明</label><textarea name="remark" placeholder="填写抽检项、缺陷描述或处理意见"></textarea></div>
            <div class="full button-row"><button class="primary-btn" type="submit">提交质检</button></div>
          </form>
        `
      )
    );
  }

  function renderEquipment() {
    const rows = state.equipment.map((item) => `
      <tr>
        <td>${e(item.id)}</td>
        <td>${e(item.name)}<br><small>${e(item.remark || '暂无说明')}</small></td>
        <td>${e(item.line)}</td>
        <td>${badge(item.status)}</td>
        <td>${item.oee}%</td>
        <td>${e(item.owner)}</td>
        <td>
          <div class="table-actions">
            <button class="small-btn" data-equipment-id="${item.id}" data-status="运行中">运行</button>
            <button class="small-btn" data-equipment-id="${item.id}" data-status="待机">待机</button>
            <button class="small-btn" data-equipment-id="${item.id}" data-status="故障">故障</button>
          </div>
        </td>
      </tr>
    `).join('');

    return twoColumn(
      sectionCard('设备状态', '支持切换运行、待机、故障与维护状态', `<div class="table-wrap"><table><thead><tr><th>设备编号</th><th>设备名称</th><th>产线</th><th>状态</th><th>OEE</th><th>负责人</th><th>操作</th></tr></thead><tbody id="equipmentTableBody">${rows}</tbody></table></div>`),
      sectionCard(
        '设备点检与说明',
        '快速更新设备状态与备注',
        `
          <form id="equipmentForm" class="form-grid">
            <div class="field"><label>选择设备</label><select name="equipmentId">${optionsFromEquipment(state.equipment[0]?.id)}</select></div>
            <div class="field"><label>目标状态</label><select name="status"><option value="运行中">运行中</option><option value="待机">待机</option><option value="故障">故障</option><option value="维护中">维护中</option></select></div>
            <div class="field full"><label>设备说明</label><textarea name="remark" placeholder="填写点检、维修或异常说明"></textarea></div>
            <div class="full button-row"><button class="primary-btn" type="submit">更新设备状态</button></div>
          </form>
        `
      )
    );
  }

  function renderInventory() {
    const rows = state.inventory.map((item) => `
      <tr>
        <td>${e(item.code)}</td>
        <td>${e(item.name)}</td>
        <td>${e(item.type)}</td>
        <td>${item.qty}</td>
        <td>${item.safetyStock}</td>
        <td>${e(item.location)}</td>
        <td>${badge(getInventoryStatus(item))}</td>
      </tr>
    `).join('');

    const transactions = state.inventoryTransactions || [];
    const hasUndo = transactions.length > 0;
    const undoAction = hasUndo
      ? '<button class="small-btn" id="undoInventoryBtn" type="button">撤销最近一次变更</button>'
      : '';

    const transactionRows = transactions.length
      ? transactions.slice(0, 10).map((tx) => {
          const isIn = tx.action === 'in';
          const qtyDisplay = isIn ? '+' + tx.qty : '-' + tx.qty;
          const qtyStyle = isIn ? 'color:var(--success)' : 'color:var(--danger)';
          return `
            <tr>
              <td>${e(tx.time)}</td>
              <td>${e(tx.itemName)}</td>
              <td>${isIn ? badge('入库') : badge('领料')}</td>
              <td style="${qtyStyle};font-weight:700">${qtyDisplay}</td>
              <td>${tx.beforeQty}</td>
              <td>${tx.afterQty}</td>
              <td>${e(tx.operator)}</td>
            </tr>
          `;
        }).join('')
      : '<tr><td colspan="7"><div class="empty">暂无库存变更记录</div></td></tr>';

    const undoNotice = hasUndo
      ? `<div style="margin-top:12px;padding:10px 14px;background:#fffbeb;border:1px solid #fde68a;border-radius:12px;font-size:13px;color:#92400e">
           可撤销：${e(transactions[0].itemName)} ${transactions[0].action === 'in' ? '入库' : '领料'} ${transactions[0].qty} 件（${e(transactions[0].time)}）
         </div>`
      : '';

    return `
      ${twoColumn(
        sectionCard('库存列表', '展示原料、半成品与成品库存状态', `<div class="table-wrap"><table><thead><tr><th>物料编码</th><th>物料名称</th><th>类型</th><th>库存</th><th>安全库存</th><th>仓位</th><th>状态</th></tr></thead><tbody>${rows}</tbody></table></div>`),
        sectionCard(
          '库存出入库',
          '入库与领料操作会实时影响库存预警',
          `
            <form id="inventoryForm" class="form-grid">
              <div class="field"><label>物料</label><select name="itemId">${state.inventory.map((item) => `<option value="${item.id}">${e(item.code)} · ${e(item.name)}</option>`).join('')}</select></div>
              <div class="field"><label>动作</label><select name="action"><option value="in">入库</option><option value="out">领料</option></select></div>
              <div class="field"><label>数量</label><input name="qty" type="number" min="1" value="120"></div>
              <div class="field"><label>操作人</label><input name="operator" type="text" value="仓管员-周洁"></div>
              <div class="field full"><label>说明</label><textarea name="remark" placeholder="填写入库单号、领料用途或库存备注"></textarea></div>
              <div class="full button-row"><button class="primary-btn" type="submit">提交库存变更</button></div>
            </form>
          `
        )
      )}
      ${sectionCard(
        '最近库存流水',
        '记录每次入库和领料操作，支持撤销最近一次变更',
        `
          <div class="table-wrap">
            <table>
              <thead><tr><th>时间</th><th>物料</th><th>类型</th><th>数量</th><th>变更前</th><th>变更后</th><th>操作人</th></tr></thead>
              <tbody>${transactionRows}</tbody>
            </table>
          </div>
          ${undoNotice}
        `,
        undoAction
      )}
    `;
  }

  function renderPlanning() {
    const formValues = getPlanFormValues();
    const conflictAlert = planConflictMessage
      ? '<div style="padding:14px 16px;background:#fef2f2;border:1px solid #fecaca;border-radius:12px;margin-bottom:16px;font-size:13px;color:#991b1b;font-weight:600">' + planConflictMessage + '</div>'
      : '';

    const rows = state.plans.length
      ? state.plans.map((item) => {
          const order = getOrderById(item.orderId);
          return '<tr>' +
            '<td>' + e(item.id) + '</td>' +
            '<td>' + e(order ? order.orderNo : item.orderId) + '<br><small>' + e(order ? order.productName : '') + '</small></td>' +
            '<td>' + e(item.line) + '</td>' +
            '<td>' + e(item.planDate) + '</td>' +
            '<td>' + e(item.shift) + '</td>' +
            '<td>' + badge(item.status) + '</td>' +
            '<td><button class="small-btn" data-plan-delete="' + e(item.id) + '">删除</button></td>' +
            '</tr>';
        }).join('')
      : '<tr><td colspan="7"><div class="empty">暂无排产计划</div></td></tr>';

    const scheduledCount = state.plans.length;
    const orderScheduledIds = new Set(state.plans.map((plan) => plan.orderId));
    const unscheduledOrders = state.orders.filter((order) => !orderScheduledIds.has(order.id) && order.status !== '已完成');
    const unscheduledInfo = unscheduledOrders.length
      ? '<div style="margin-top:12px;padding:10px 14px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;font-size:13px;color:#1e40af">待排产工单：' + unscheduledOrders.map((order) => e(order.orderNo)).join('、') + '</div>'
      : '';

    return twoColumn(
      sectionCard(
        '排产计划表',
        '展示工单排产日期、班次与产线分配，已排 ' + scheduledCount + ' 条',
        '<div class="table-wrap"><table><thead><tr><th>计划号</th><th>工单</th><th>产线</th><th>日期</th><th>班次</th><th>状态</th><th>操作</th></tr></thead><tbody>' + rows + '</tbody></table></div>' + unscheduledInfo
      ),
      sectionCard(
        '新增排产',
        '选择工单并生成新的排产计划，自动校验冲突',
        conflictAlert +
        '<form id="planForm" class="form-grid">' +
          '<div class="field"><label>工单</label><select name="orderId">' + optionsFromOrders(formValues.orderId) + '</select></div>' +
          '<div class="field"><label>产线</label><select name="line">' + optionsFromLines(formValues.line) + '</select></div>' +
          '<div class="field"><label>排产日期</label><input name="planDate" type="date" value="' + e(formValues.planDate) + '"></div>' +
          '<div class="field"><label>班次</label><select name="shift">' +
            '<option value="白班"' + (formValues.shift === '白班' ? ' selected' : '') + '>白班</option>' +
            '<option value="夜班"' + (formValues.shift === '夜班' ? ' selected' : '') + '>夜班</option>' +
          '</select></div>' +
          '<div class="full button-row"><button class="primary-btn" type="submit">保存排产</button></div>' +
        '</form>'
      )
    );
  }

  function renderWorkforce() {
    const rows = state.teams.slice(0, 10).map((item) => `
      <tr>
        <td>${e(item.id)}</td>
        <td>${e(item.name)}</td>
        <td>${e(item.groupName)}</td>
        <td>${e(item.role)}</td>
        <td>${badge(item.status)}</td>
      </tr>
    `).join('');

    return twoColumn(
      sectionCard('班组人员', '查看员工岗位、班组与当前状态', `<div class="table-wrap"><table><thead><tr><th>员工编号</th><th>姓名</th><th>班组</th><th>岗位</th><th>状态</th></tr></thead><tbody>${rows}</tbody></table></div>`),
      sectionCard(
        '新增人员',
        '新增班组成员并设定岗位状态',
        `
          <form id="teamForm" class="form-grid">
            <div class="field"><label>姓名</label><input name="name" type="text" placeholder="如 王立新"></div>
            <div class="field"><label>班组</label><input name="groupName" type="text" value="一班组"></div>
            <div class="field"><label>岗位</label><input name="role" type="text" value="装配员"></div>
            <div class="field"><label>状态</label><select name="status"><option value="在岗">在岗</option><option value="培训中">培训中</option><option value="休假">休假</option></select></div>
            <div class="full button-row"><button class="primary-btn" type="submit">保存人员</button></div>
          </form>
        `
      )
    );
  }

  function renderMaintenance() {
    const rows = state.maintenancePlans.slice(0, 10).map((item) => {
      const equipment = getEquipmentById(item.equipmentId);
      return `
        <tr>
          <td>${e(item.id)}</td>
          <td>${e(equipment ? equipment.name : item.equipmentId)}</td>
          <td>${e(item.type)}</td>
          <td>${e(item.planDate)}</td>
          <td>${e(item.owner)}</td>
          <td>${badge(item.status)}</td>
        </tr>
      `;
    }).join('');

    return twoColumn(
      sectionCard('保养计划', '维护设备保养周期与当前执行状态', `<div class="table-wrap"><table><thead><tr><th>任务号</th><th>设备</th><th>类型</th><th>计划时间</th><th>责任人</th><th>状态</th></tr></thead><tbody>${rows}</tbody></table></div>`),
      sectionCard(
        '新增保养',
        '为设备安排点检、保养或校准任务',
        `
          <form id="maintenanceForm" class="form-grid">
            <div class="field"><label>设备</label><select name="equipmentId">${optionsFromEquipment(state.equipment[0]?.id)}</select></div>
            <div class="field"><label>类型</label><select name="type"><option value="日保养">日保养</option><option value="周点检">周点检</option><option value="校准">校准</option></select></div>
            <div class="field"><label>计划时间</label><input name="planDate" type="date" value="2026-06-15"></div>
            <div class="field"><label>责任人</label><input name="owner" type="text" value="设备工程师-黄工"></div>
            <div class="full button-row"><button class="primary-btn" type="submit">保存保养任务</button></div>
          </form>
        `
      )
    );
  }

  function renderAndon() {
    const rows = state.andons.slice(0, 10).map((item) => `
      <tr>
        <td>${e(item.id)}</td>
        <td>${e(item.line)}</td>
        <td>${e(item.type)}</td>
        <td>${e(item.owner)}</td>
        <td>${badge(item.status)}</td>
        <td>${e(item.time)}</td>
      </tr>
    `).join('');

    return twoColumn(
      sectionCard('安灯记录', '异常安灯事件、责任人和处理进度', `<div class="table-wrap"><table><thead><tr><th>编号</th><th>产线</th><th>异常类型</th><th>责任人</th><th>状态</th><th>时间</th></tr></thead><tbody>${rows}</tbody></table></div>`),
      sectionCard(
        '发起安灯',
        '快速发起物料、设备或质量异常',
        `
          <form id="andonForm" class="form-grid">
            <div class="field"><label>产线</label><select name="line">${optionsFromLines('SMT-01')}</select></div>
            <div class="field"><label>异常类型</label><select name="type"><option value="设备异常">设备异常</option><option value="物料短缺">物料短缺</option><option value="质量异常">质量异常</option></select></div>
            <div class="field"><label>责任人</label><input name="owner" type="text" value="车间主管-陈工"></div>
            <div class="field"><label>说明</label><input name="remark" type="text" placeholder="填写异常说明"></div>
            <div class="full button-row"><button class="primary-btn" type="submit">提交安灯</button></div>
          </form>
        `
      )
    );
  }

  function renderTrace() {
    const rows = state.traceRecords.slice(0, 10).map((item) => {
      const order = getOrderById(item.orderId);
      return `
        <tr>
          <td>${e(item.serialNo)}</td>
          <td>${e(order ? order.orderNo : item.orderId)}</td>
          <td>${e(item.batchNo)}</td>
          <td>${e(item.process)}</td>
          <td>${badge(item.status)}</td>
        </tr>
      `;
    }).join('');

    return twoColumn(
      sectionCard('追溯记录', '维护 SN、批次、工单与工序的关联关系', `<div class="table-wrap"><table><thead><tr><th>SN</th><th>工单</th><th>批次</th><th>工序</th><th>状态</th></tr></thead><tbody>${rows}</tbody></table></div>`),
      sectionCard(
        '新增追溯码',
        '录入产品 SN 与工单、批次信息',
        `
          <form id="traceForm" class="form-grid">
            <div class="field"><label>工单</label><select name="orderId">${optionsFromOrders(state.orders[0]?.id)}</select></div>
            <div class="field"><label>SN</label><input name="serialNo" type="text" placeholder="如 SN-20260613-001"></div>
            <div class="field"><label>批次</label><input name="batchNo" type="text" value="LOT-20260613-A"></div>
            <div class="field"><label>工序</label><input name="process" type="text" value="组装"></div>
            <div class="full button-row"><button class="primary-btn" type="submit">保存追溯</button></div>
          </form>
        `
      )
    );
  }

  function renderDocument() {
    const groups = getDocumentGroups();
    const formValues = getDocumentFormValues();

    const groupHtml = groups.length
      ? groups.map((group) => {
          const active = group.versions.find((doc) => doc.status === '生效中');
          const pending = group.versions.filter((doc) => doc.status === '待审批');
          const archived = group.versions.filter((doc) => doc.status === '已归档');

          const activeSection = active
            ? '<div style="padding:12px 16px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;margin-bottom:10px">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">' +
                  '<div>' +
                    '<strong style="color:#15803d;font-size:14px">当前生效版本</strong>' +
                    '<span style="margin-left:10px;font-size:13px;color:#166534">' + e(active.version) + '</span>' +
                    '<span style="margin-left:8px;font-size:12px;color:#64748b">' + e(active.id) + '</span>' +
                  '</div>' +
                  '<div style="display:flex;gap:6px">' +
                    badge(active.status) +
                    '<button class="small-btn" data-doc-action="archive" data-doc-id="' + e(active.id) + '">归档</button>' +
                  '</div>' +
                '</div>' +
              '</div>'
            : '<div style="padding:10px 16px;background:#fefce8;border:1px solid #fde68a;border-radius:12px;margin-bottom:10px;font-size:13px;color:#92400e">暂无生效版本，请从待审批版本中激活</div>';

          const pendingRows = pending.length
            ? pending.map((doc) =>
                '<tr>' +
                  '<td>' + e(doc.id) + '</td>' +
                  '<td><strong>' + e(doc.version) + '</strong></td>' +
                  '<td>' + badge(doc.status) + '</td>' +
                  '<td><div class="table-actions">' +
                    '<button class="small-btn" data-doc-action="activate" data-doc-id="' + e(doc.id) + '">生效</button>' +
                    '<button class="small-btn" data-doc-action="archive" data-doc-id="' + e(doc.id) + '">归档</button>' +
                  '</div></td>' +
                '</tr>'
              ).join('')
            : '';

          const archivedRows = archived.length
            ? archived.map((doc) =>
                '<tr style="opacity:0.65">' +
                  '<td>' + e(doc.id) + '</td>' +
                  '<td>' + e(doc.version) + '</td>' +
                  '<td>' + badge(doc.status) + '</td>' +
                  '<td></td>' +
                '</tr>'
              ).join('')
            : '';

          const pendingTable = pendingRows
            ? '<div style="margin-bottom:8px"><div style="font-size:12px;font-weight:700;color:#92400e;margin-bottom:6px">待审批版本 (' + pending.length + ')</div>' +
              '<div class="table-wrap"><table><thead><tr><th>编号</th><th>版本</th><th>状态</th><th>操作</th></tr></thead><tbody>' + pendingRows + '</tbody></table></div></div>'
            : '';

          const archivedTable = archivedRows
            ? '<div><div style="font-size:12px;font-weight:700;color:#64748b;margin-bottom:6px">已归档版本 (' + archived.length + ')</div>' +
              '<div class="table-wrap"><table><thead><tr><th>编号</th><th>版本</th><th>状态</th><th>操作</th></tr></thead><tbody>' + archivedRows + '</tbody></table></div></div>'
            : '';

          const noOther = !pendingRows && !archivedRows
            ? '<div style="padding:8px 0;font-size:13px;color:#94a3b8">暂无其他版本记录</div>'
            : '';

          return '<div style="border:1px solid #e2e8f0;border-radius:16px;padding:16px;background:#fbfdff">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;gap:8px;flex-wrap:wrap">' +
              '<div>' +
                '<strong style="font-size:15px">' + e(group.name) + '</strong>' +
                '<span style="margin-left:10px;font-size:12px;color:#64748b;background:#f1f5f9;padding:3px 8px;border-radius:999px">' + e(group.orderNo) + '</span>' +
              '</div>' +
              '<div style="display:flex;align-items:center;gap:10px">' +
                '<span style="font-size:12px;color:#94a3b8">共 ' + group.versions.length + ' 个版本</span>' +
                '<button class="small-btn" data-doc-action="new-version" data-doc-id="' + e(group.versions[0].id) + '">新增版本</button>' +
              '</div>' +
            '</div>' +
            activeSection +
            pendingTable +
            archivedTable +
            noOther +
          '</div>';
        }).join('')
      : '<div class="empty">暂无工艺文件记录</div>';

    const activeCount = state.documents.filter((doc) => doc.status === '生效中').length;
    const pendingCount = state.documents.filter((doc) => doc.status === '待审批').length;

    return twoColumn(
      sectionCard(
        '工艺文件版本管理',
        '同一工单同名文件自动关联版本历史，同时仅一个生效版本',
        '<div style="margin-bottom:12px;display:flex;gap:16px;font-size:13px;color:#64748b">' +
          '<span>文件组：' + groups.length + '</span>' +
          '<span>生效中：' + activeCount + '</span>' +
          '<span>待审批：' + pendingCount + '</span>' +
        '</div>' +
        '<div style="display:grid;gap:14px">' + groupHtml + '</div>'
      ),
      sectionCard(
        '新增文件版本',
        '同一工单下同名文件自动关联为版本历史',
        '<form id="documentForm" class="form-grid">' +
          '<div class="field"><label>关联工单</label><select name="orderId">' + optionsFromOrders(formValues.orderId) + '</select></div>' +
          '<div class="field"><label>文件名称</label><input name="name" type="text" value="' + e(formValues.name) + '" placeholder="如 装配作业指导书"></div>' +
          '<div class="field"><label>版本</label><input name="version" type="text" value="' + e(formValues.version) + '"></div>' +
          '<div class="field"><label>状态</label><select name="status">' +
            '<option value="待审批"' + (formValues.status === '待审批' ? ' selected' : '') + '>待审批</option>' +
            '<option value="生效中"' + (formValues.status === '生效中' ? ' selected' : '') + '>生效中</option>' +
          '</select></div>' +
          '<div class="full button-row"><button class="primary-btn" type="submit">保存文件</button></div>' +
        '</form>' +
        '<div style="margin-top:12px;padding:10px 14px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;font-size:12px;color:#1e40af">' +
          '提示：新增"生效中"版本时，同组旧生效版本会自动归档' +
        '</div>'
      )
    );
  }

  function renderShipping() {
    const formValues = getShipmentFormValues();
    const conflictAlert = shipmentConflictMessage
      ? '<div style="padding:14px 16px;background:#fef2f2;border:1px solid #fecaca;border-radius:12px;margin-bottom:16px;font-size:13px;color:#991b1b;font-weight:600">' + shipmentConflictMessage + '</div>'
      : '';

    const rows = state.shipments.length
      ? state.shipments.map((item) => {
          const order = getOrderById(item.orderId);
          const orderStatus = order ? order.status : '未知';
          const actions = [];
          if (item.status === '待出库') {
            actions.push('<button class="small-btn" data-ship-action="dispatch" data-ship-id="' + e(item.id) + '">出库</button>');
          }
          if (item.status === '运输中') {
            actions.push('<button class="small-btn" data-ship-action="receive" data-ship-id="' + e(item.id) + '">签收</button>');
          }
          return '<tr>' +
            '<td>' + e(item.id) + '</td>' +
            '<td>' + e(order ? order.orderNo : item.orderId) + '<br><small>' + e(order ? order.productName : '') + '</small></td>' +
            '<td>' + badge(orderStatus) + '</td>' +
            '<td>' + e(item.customer) + '</td>' +
            '<td>' + e(item.carrier) + '</td>' +
            '<td>' + badge(item.status) + '</td>' +
            '<td><div class="table-actions">' + actions.join('') + '</div></td>' +
          '</tr>';
        }).join('')
      : '<tr><td colspan="7"><div class="empty">暂无发运单</div></td></tr>';

    const completedOrders = state.orders.filter((order) => order.status === '已完成');
    const shippedOrderIds = new Set(
      state.shipments.filter((ship) => ship.status !== '已签收').map((ship) => ship.orderId)
    );
    const readyToShip = completedOrders.filter((order) => !shippedOrderIds.has(order.id));

    const readyInfo = readyToShip.length
      ? '<div style="margin-top:12px;padding:10px 14px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;font-size:13px;color:#166534">可发运工单：' + readyToShip.map((order) => e(order.orderNo)).join('、') + '</div>'
      : '<div style="margin-top:12px;padding:10px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;font-size:13px;color:#94a3b8">当前没有可发运的工单（需工单已完成且无活跃发运单）</div>';

    const activeCount = state.shipments.filter((ship) => ship.status !== '已签收').length;
    const signedCount = state.shipments.filter((ship) => ship.status === '已签收').length;

    return twoColumn(
      sectionCard(
        '发运单',
        '查看发运状态、承运商与客户签收进度',
        '<div style="margin-bottom:12px;display:flex;gap:16px;font-size:13px;color:#64748b">' +
          '<span>活跃发运：' + activeCount + '</span>' +
          '<span>已签收：' + signedCount + '</span>' +
        '</div>' +
        '<div class="table-wrap"><table><thead><tr><th>发运单号</th><th>工单</th><th>工单状态</th><th>客户</th><th>承运商</th><th>发运状态</th><th>操作</th></tr></thead><tbody>' + rows + '</tbody></table></div>' + readyInfo
      ),
      sectionCard(
        '新增发运',
        '仅已完成工单可创建发运单，自动校验重复',
        conflictAlert +
        '<form id="shippingForm" class="form-grid">' +
          '<div class="field"><label>工单</label><select name="orderId">' + optionsFromOrders(formValues.orderId) + '</select></div>' +
          '<div class="field"><label>客户</label><input name="customer" type="text" value="' + e(formValues.customer) + '"></div>' +
          '<div class="field"><label>承运商</label><input name="carrier" type="text" value="' + e(formValues.carrier) + '"></div>' +
          '<div class="field"><label>初始状态</label><select name="status">' +
            '<option value="待出库">待出库</option>' +
          '</select></div>' +
          '<div class="full button-row"><button class="primary-btn" type="submit">保存发运</button></div>' +
        '</form>' +
        '<div style="margin-top:12px;padding:10px 14px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;font-size:12px;color:#1e40af">' +
          '提示：只有已完成工单才能创建发运单，同一工单不能同时存在多个活跃发运单' +
        '</div>'
      )
    );
  }

  function renderSupplier() {
    const rows = state.supplierRecords.slice(0, 10).map((item) => {
      const order = getOrderById(item.orderId);
      return `
        <tr>
          <td>${e(item.id)}</td>
          <td>${e(item.supplier)}</td>
          <td>${e(item.material)}</td>
          <td>${e(order ? order.orderNo : item.orderId)}</td>
          <td>${badge(item.result)}</td>
        </tr>
      `;
    }).join('');

    return twoColumn(
      sectionCard('来料检验', '登记供应商、到料批次与 IQC 结论', `<div class="table-wrap"><table><thead><tr><th>来料单号</th><th>供应商</th><th>物料</th><th>工单</th><th>结论</th></tr></thead><tbody>${rows}</tbody></table></div>`),
      sectionCard(
        '新增来料',
        '录入供应商到料与检验结论',
        `
          <form id="supplierForm" class="form-grid">
            <div class="field"><label>关联工单</label><select name="orderId">${optionsFromOrders(state.orders[0]?.id)}</select></div>
            <div class="field"><label>供应商</label><input name="supplier" type="text" value="宏达电子"></div>
            <div class="field"><label>物料名称</label><input name="material" type="text" value="MCU 主控芯片"></div>
            <div class="field"><label>检验结论</label><select name="result"><option value="合格">合格</option><option value="待检">待检</option><option value="让步接收">让步接收</option></select></div>
            <div class="full button-row"><button class="primary-btn" type="submit">保存来料</button></div>
          </form>
        `
      )
    );
  }

  function renderEnergy() {
    const rows = state.energyRecords.slice(0, 10).map((item) => `
      <tr>
        <td>${e(item.line)}</td>
        <td>${e(item.shift)}</td>
        <td>${item.power} kWh</td>
        <td>${item.water} t</td>
        <td>${item.carbon} kg</td>
        <td>${e(item.time)}</td>
      </tr>
    `).join('');

    return twoColumn(
      sectionCard('能耗记录', '记录产线电耗、水耗与碳排估算', `<div class="table-wrap"><table><thead><tr><th>产线</th><th>班次</th><th>电耗</th><th>水耗</th><th>碳排</th><th>时间</th></tr></thead><tbody>${rows}</tbody></table></div>`),
      sectionCard(
        '录入能耗',
        '为指定产线录入一条班次能耗数据',
        `
          <form id="energyForm" class="form-grid">
            <div class="field"><label>产线</label><select name="line">${optionsFromLines('SMT-01')}</select></div>
            <div class="field"><label>班次</label><select name="shift"><option value="白班">白班</option><option value="夜班">夜班</option></select></div>
            <div class="field"><label>电耗(kWh)</label><input name="power" type="number" min="1" value="420"></div>
            <div class="field"><label>水耗(t)</label><input name="water" type="number" min="0.1" step="0.1" value="2.4"></div>
            <div class="full button-row"><button class="primary-btn" type="submit">保存能耗</button></div>
          </form>
        `
      )
    );
  }

  function renderStation() {
    const rows = state.stations.slice(0, 10).map((item) => `
      <tr>
        <td>${e(item.code)}</td>
        <td>${e(item.line)}</td>
        <td>${e(item.process)}</td>
        <td>${e(item.owner)}</td>
        <td>${badge(item.status)}</td>
      </tr>
    `).join('');

    return twoColumn(
      sectionCard('工位状态', '查看工位负责人、工艺与当前运行状态', `<div class="table-wrap"><table><thead><tr><th>工位编号</th><th>产线</th><th>工艺</th><th>负责人</th><th>状态</th></tr></thead><tbody>${rows}</tbody></table></div>`),
      sectionCard(
        '新增工位',
        '维护工位、工艺与负责人分配信息',
        `
          <form id="stationForm" class="form-grid">
            <div class="field"><label>产线</label><select name="line">${optionsFromLines('SMT-01')}</select></div>
            <div class="field"><label>工位编号</label><input name="code" type="text" placeholder="如 ST-SMT-05"></div>
            <div class="field"><label>工艺</label><input name="process" type="text" value="插件"></div>
            <div class="field"><label>负责人</label><input name="owner" type="text" value="刘工"></div>
            <div class="field full"><label>状态</label><select name="status"><option value="运行中">运行中</option><option value="换型中">换型中</option><option value="待机">待机</option></select></div>
            <div class="full button-row"><button class="primary-btn" type="submit">保存工位</button></div>
          </form>
        `
      )
    );
  }

  function renderPageContent() {
    const renderers = {
      dashboard: renderDashboard,
      orders: renderOrders,
      report: renderReport,
      quality: renderQuality,
      equipment: renderEquipment,
      inventory: renderInventory,
      planning: renderPlanning,
      workforce: renderWorkforce,
      maintenance: renderMaintenance,
      andon: renderAndon,
      trace: renderTrace,
      document: renderDocument,
      shipping: renderShipping,
      supplier: renderSupplier,
      energy: renderEnergy,
      station: renderStation
    };

    return (renderers[pageKey] || renderDashboard)();
  }

  function bindCommonDashboard() {
    document.querySelectorAll('[data-line]').forEach((button) => {
      button.addEventListener('click', () => {
        state.selectedLine = button.dataset.line;
        saveState();
        renderCurrentPage();
      });
    });
  }

  function bindOrders() {
    const statusFilter = document.getElementById('statusFilter');
    const keywordFilter = document.getElementById('keywordFilter');
    const orderForm = document.getElementById('orderForm');
    const orderTableBody = document.getElementById('orderTableBody');
    const selectAllCheckbox = document.getElementById('selectAllCheckbox');
    const batchStartBtn = document.getElementById('batchStartBtn');
    const batchCompleteBtn = document.getElementById('batchCompleteBtn');
    const batchClearBtn = document.getElementById('batchClearBtn');

    statusFilter?.addEventListener('change', (event) => {
      state.filters.status = event.target.value;
      saveState();
      renderCurrentPage();
    });

    keywordFilter?.addEventListener('input', (event) => {
      state.filters.keyword = event.target.value;
      saveState();
      renderCurrentPage();
    });

    orderForm?.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(orderForm);
      state.orders.unshift({
        id: generateId('ORD'),
        orderNo: formData.get('orderNo') || generateOrderNo(),
        productName: formData.get('productName') || '未命名产品',
        line: formData.get('line') || 'SMT-01',
        priority: formData.get('priority') || '中',
        planQty: Number(formData.get('planQty')) || 0,
        completedQty: 0,
        goodQty: 0,
        defectQty: 0,
        status: '待开工',
        planDate: formData.get('planDate') || '2026-06-14',
        remark: formData.get('remark') || '',
        progress: 0,
        operator: '待分配',
        lastUpdate: nowTime()
      });
      addTimeline('新增工单 ' + (formData.get('orderNo') || '新工单') + '，已加入待开工队列');
      commit('工单已创建');
    });

    selectAllCheckbox?.addEventListener('change', () => {
      const filtered = getFilteredOrders();
      if (selectAllCheckbox.checked) {
        filtered.forEach((item) => selectedIds.add(item.id));
      } else {
        filtered.forEach((item) => selectedIds.delete(item.id));
      }
      renderCurrentPage();
    });

    orderTableBody?.addEventListener('click', (event) => {
      const checkbox = event.target.closest('input[data-order-checkbox]');
      if (checkbox) {
        const id = checkbox.dataset.orderCheckbox;
        if (checkbox.checked) {
          selectedIds.add(id);
        } else {
          selectedIds.delete(id);
        }
        renderCurrentPage();
        return;
      }

      const button = event.target.closest('button[data-order-action]');
      if (!button) return;
      const order = getOrderById(button.dataset.id);
      if (!order) return;
      if (button.dataset.orderAction === 'start') {
        order.status = '生产中';
        order.progress = Math.max(order.progress, 5);
      }
      if (button.dataset.orderAction === 'complete') {
        order.status = '已完成';
        order.completedQty = order.planQty;
        order.defectQty = Math.max(order.defectQty, Math.round(order.planQty * 0.015));
        order.goodQty = Math.max(0, order.completedQty - order.defectQty);
        order.progress = 100;
      }
      order.lastUpdate = nowTime();
      addTimeline(order.orderNo + ' 状态更新为 ' + order.status);
      commit(order.orderNo + ' 已更新');
    });

    batchStartBtn?.addEventListener('click', () => {
      const selected = getSelectedOrders();
      const startable = selected.filter((item) => item.status === '待开工');
      if (!startable.length) {
        showToast('所选工单中没有待开工的工单');
        return;
      }
      startable.forEach((order) => {
        order.status = '生产中';
        order.progress = Math.max(order.progress, 5);
        order.lastUpdate = nowTime();
        addTimeline(order.orderNo + ' 批量开工，状态更新为生产中');
      });
      selectedIds.clear();
      commit('已批量开工 ' + startable.length + ' 条工单');
    });

    batchCompleteBtn?.addEventListener('click', () => {
      const selected = getSelectedOrders();
      const completable = selected.filter((item) => item.status !== '已完成');
      if (!completable.length) {
        showToast('所选工单已全部完成');
        return;
      }
      completable.forEach((order) => {
        order.status = '已完成';
        order.completedQty = order.planQty;
        order.defectQty = Math.max(order.defectQty, Math.round(order.planQty * 0.015));
        order.goodQty = Math.max(0, order.completedQty - order.defectQty);
        order.progress = 100;
        order.lastUpdate = nowTime();
        addTimeline(order.orderNo + ' 批量完工，状态更新为已完成');
      });
      selectedIds.clear();
      commit('已批量完工 ' + completable.length + ' 条工单');
    });

    batchClearBtn?.addEventListener('click', () => {
      selectedIds.clear();
      renderCurrentPage();
    });

    if (selectAllCheckbox) {
      const filteredIds = getFilteredOrders().map((item) => item.id);
      const selectedInView = filteredIds.filter((id) => selectedIds.has(id));
      selectAllCheckbox.checked = filteredIds.length > 0 && selectedInView.length === filteredIds.length;
      selectAllCheckbox.indeterminate = selectedInView.length > 0 && selectedInView.length < filteredIds.length;
    }
  }

  function bindReport() {
    const form = document.getElementById('reportForm');
    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const orderId = String(formData.get('orderId') || '');
      const output = Number(formData.get('output')) || 0;
      const goodQty = Number(formData.get('goodQty')) || 0;
      const defectQty = Number(formData.get('defectQty')) || 0;
      const order = getOrderById(orderId);
      if (!order) {
        showToast('请选择有效工单');
        return;
      }
      if (goodQty + defectQty !== output) {
        showToast('良品与不良之和必须等于本次产出');
        return;
      }
      order.completedQty = Math.min(order.planQty, order.completedQty + output);
      order.goodQty = Math.min(order.completedQty, order.goodQty + goodQty);
      order.defectQty += defectQty;
      order.progress = Math.min(100, Math.round((order.completedQty / order.planQty) * 100));
      order.status = order.completedQty >= order.planQty ? '已完成' : '生产中';
      order.lastUpdate = nowTime();
      state.reports.unshift({
        id: generateId('R'),
        time: nowTime(),
        orderId,
        output,
        goodQty,
        defectQty,
        hours: Number(formData.get('hours')) || 0,
        operator: formData.get('operator') || '未填写',
        remark: formData.get('remark') || ''
      });
      addTimeline(order.orderNo + ' 新增报工 ' + output + ' 件');
      commit('报工提交成功');
    });
  }

  function bindQuality() {
    const form = document.getElementById('qualityForm');
    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const order = getOrderById(String(formData.get('orderId') || ''));
      state.qualityRecords.unshift({
        id: generateId('Q'),
        orderId: formData.get('orderId'),
        type: formData.get('type') || '巡检',
        result: formData.get('result') || '合格',
        inspector: formData.get('inspector') || '未填写',
        time: nowTime(),
        remark: formData.get('remark') || ''
      });
      addTimeline((order ? order.orderNo : '工单') + ' 新增质检记录');
      commit('质检记录已提交');
    });
  }

  function bindEquipment() {
    const form = document.getElementById('equipmentForm');
    const table = document.getElementById('equipmentTableBody');

    function updateEquipmentStatus(equipmentId, status, remark) {
      const equipment = getEquipmentById(equipmentId);
      if (!equipment) return;
      equipment.status = status;
      if (remark) equipment.remark = remark;
      if (status === '故障') equipment.oee = Math.max(40, equipment.oee - 18);
      if (status === '维护中') equipment.oee = Math.max(55, equipment.oee - 8);
      if (status === '运行中') equipment.oee = Math.min(96, equipment.oee + 4);
      if (status === '待机') equipment.oee = Math.max(70, equipment.oee - 3);
      addTimeline(equipment.name + ' 状态更新为 ' + status);
      commit(equipment.name + ' 已更新');
    }

    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      updateEquipmentStatus(String(formData.get('equipmentId')), String(formData.get('status')), String(formData.get('remark') || ''));
    });

    table?.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-equipment-id]');
      if (!button) return;
      updateEquipmentStatus(button.dataset.equipmentId, button.dataset.status, '快捷操作更新');
    });
  }

  function bindInventory() {
    const form = document.getElementById('inventoryForm');
    const undoBtn = document.getElementById('undoInventoryBtn');

    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const item = state.inventory.find((entry) => entry.id === formData.get('itemId'));
      if (!item) {
        showToast('请选择有效物料');
        return;
      }
      const qty = Number(formData.get('qty')) || 0;
      const action = String(formData.get('action') || 'in');
      if (qty <= 0) {
        showToast('数量必须大于 0');
        return;
      }
      if (action === 'out' && item.qty < qty) {
        showToast('库存不足，无法完成领料');
        return;
      }
      const beforeQty = item.qty;
      item.qty += action === 'in' ? qty : -qty;
      const afterQty = item.qty;
      if (!Array.isArray(state.inventoryTransactions)) {
        state.inventoryTransactions = [];
      }
      state.inventoryTransactions.unshift({
        id: generateId('TX'),
        time: nowTime(),
        itemId: item.id,
        itemName: item.name,
        itemCode: item.code,
        action,
        qty,
        beforeQty,
        afterQty,
        operator: String(formData.get('operator') || '未填写'),
        remark: String(formData.get('remark') || '')
      });
      addTimeline(item.name + (action === 'in' ? ' 入库 ' : ' 领料 ') + qty + ' 件');
      commit('库存已更新');
    });

    undoBtn?.addEventListener('click', () => {
      const transactions = state.inventoryTransactions;
      if (!transactions || !transactions.length) {
        showToast('没有可撤销的库存变更');
        return;
      }
      const lastTx = transactions[0];
      const item = state.inventory.find((entry) => entry.id === lastTx.itemId);
      if (!item) {
        showToast('关联物料已不存在，无法撤销');
        return;
      }
      if (lastTx.action === 'in' && item.qty < lastTx.qty) {
        showToast('当前库存不足以撤销该入库操作');
        return;
      }
      item.qty += lastTx.action === 'in' ? -lastTx.qty : lastTx.qty;
      state.inventoryTransactions = transactions.slice(1);
      addTimeline('撤销：' + item.name + (lastTx.action === 'in' ? ' 入库 ' : ' 领料 ') + lastTx.qty + ' 件，库存恢复至 ' + item.qty);
      commit('已撤销：' + item.name + (lastTx.action === 'in' ? ' 入库 ' : ' 领料 ') + lastTx.qty + ' 件');
    });
  }

  function bindPlanning() {
    const form = document.getElementById('planForm');
    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const orderId = String(formData.get('orderId') || '');
      const line = String(formData.get('line') || 'SMT-01');
      const planDate = String(formData.get('planDate') || '2026-06-14');
      const shift = String(formData.get('shift') || '白班');
      const order = getOrderById(orderId);

      if (!order) {
        showToast('请选择有效工单');
        return;
      }
      if (!planDate) {
        showToast('请选择排产日期');
        return;
      }
      if (order.status === '已完成') {
        planFormData = { orderId, line, planDate, shift };
        planConflictMessage = order.orderNo + ' 已完工，无需再次排产，请选择未完成的工单';
        renderCurrentPage();
        return;
      }

      const conflict = findPlanConflict(orderId, line, planDate, shift);
      if (conflict) {
        planFormData = { orderId, line, planDate, shift };
        planConflictMessage = conflict;
        renderCurrentPage();
        return;
      }

      const newPlan = {
        id: generateId('PL'),
        orderId,
        line,
        planDate,
        shift,
        status: '待排产'
      };
      state.plans.unshift(newPlan);

      if (order) {
        const planNote = '已排产至 ' + line + ' ' + planDate + ' ' + shift;
        order.remark = order.remark ? order.remark + '；' + planNote : planNote;
        if (order.status === '待开工') {
          order.status = '已排产';
        }
      }

      planFormData = null;
      planConflictMessage = null;
      addTimeline(order.orderNo + ' 新增排产：' + line + ' ' + planDate + ' ' + shift);
      commit('排产计划已保存');
    });

    const pageContent = document.getElementById('pageContent');
    if (pageContent) {
      if (planDeleteHandler) {
        pageContent.removeEventListener('click', planDeleteHandler);
      }
      planDeleteHandler = (event) => {
        const deleteBtn = event.target.closest('[data-plan-delete]');
        if (!deleteBtn) return;
        const planId = deleteBtn.dataset.planDelete;
        const planIndex = state.plans.findIndex((plan) => plan.id === planId);
        if (planIndex < 0) {
          showToast('排产计划不存在');
          return;
        }
        const plan = state.plans[planIndex];
        const order = getOrderById(plan.orderId);
        state.plans = state.plans.filter((planItem) => planItem.id !== planId);
        addTimeline((order ? order.orderNo : '工单') + ' 排产计划 ' + plan.id + ' 已删除');
        commit('排产计划已删除');
      };
      pageContent.addEventListener('click', planDeleteHandler);
    }
  }

  function bindWorkforce() {
    const form = document.getElementById('teamForm');
    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const name = String(formData.get('name') || '未命名成员');
      state.teams.unshift({
        id: generateId('EMP'),
        name,
        groupName: formData.get('groupName') || '未分组',
        role: formData.get('role') || '未分配岗位',
        status: formData.get('status') || '在岗'
      });
      addTimeline(name + ' 已加入班组');
      commit('班组人员已保存');
    });
  }

  function bindMaintenance() {
    const form = document.getElementById('maintenanceForm');
    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const equipment = getEquipmentById(String(formData.get('equipmentId') || ''));
      state.maintenancePlans.unshift({
        id: generateId('MT'),
        equipmentId: formData.get('equipmentId'),
        type: formData.get('type') || '日保养',
        planDate: formData.get('planDate') || '2026-06-15',
        owner: formData.get('owner') || '未分配',
        status: '待执行'
      });
      addTimeline((equipment ? equipment.name : '设备') + ' 新增保养任务');
      commit('保养任务已保存');
    });
  }

  function bindAndon() {
    const form = document.getElementById('andonForm');
    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      state.andons.unshift({
        id: generateId('AND'),
        line: formData.get('line') || 'SMT-01',
        type: formData.get('type') || '设备异常',
        owner: formData.get('owner') || '待分配',
        status: '待响应',
        time: nowTime(),
        remark: formData.get('remark') || ''
      });
      addTimeline(String(formData.get('line') || '产线') + ' 发起安灯');
      commit('安灯已提交');
    });
  }

  function bindTrace() {
    const form = document.getElementById('traceForm');
    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      state.traceRecords.unshift({
        id: generateId('TR'),
        orderId: formData.get('orderId'),
        serialNo: formData.get('serialNo') || 'SN-' + Date.now(),
        batchNo: formData.get('batchNo') || 'LOT-DEFAULT',
        process: formData.get('process') || '未定义工序',
        status: '已绑定'
      });
      addTimeline('新增追溯码 ' + String(formData.get('serialNo') || 'SN'));
      commit('追溯记录已保存');
    });
  }

  function bindDocument() {
    const form = document.getElementById('documentForm');
    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const orderId = String(formData.get('orderId') || '');
      const name = String(formData.get('name') || '').trim();
      const version = String(formData.get('version') || '').trim();
      const status = String(formData.get('status') || '待审批');

      if (!name) {
        showToast('请填写文件名称');
        return;
      }
      if (!version) {
        showToast('请填写版本号');
        return;
      }

      const existingVersion = findDocumentVersionExists(orderId, name, version);
      if (existingVersion) {
        documentFormData = { orderId, name, version, status };
        showToast('文件 "' + name + '" 已存在版本 ' + version + '（' + existingVersion.id + '），请使用不同版本号');
        return;
      }

      const newDoc = {
        id: generateId('DOC'),
        orderId,
        name,
        version,
        status
      };

      if (status === '生效中') {
        state.documents.forEach((doc) => {
          if (doc.orderId === orderId && doc.name === name && doc.status === '生效中') {
            doc.status = '已归档';
          }
        });
      }

      state.documents.unshift(newDoc);

      const order = getOrderById(orderId);
      addTimeline('新增工艺文件 ' + name + ' ' + version + (status === '生效中' ? '（已生效）' : '（待审批）'));
      documentFormData = null;
      commit('工艺文件已保存');
    });

    document.getElementById('pageContent')?.addEventListener('click', (event) => {
      const button = event.target.closest('[data-doc-action]');
      if (!button) return;
      const action = button.dataset.docAction;
      const docId = button.dataset.docId;
      const doc = state.documents.find((item) => item.id === docId);
      if (!doc) {
        showToast('文件不存在');
        return;
      }

      if (action === 'new-version') {
        documentFormData = {
          orderId: doc.orderId,
          name: doc.name,
          version: suggestNextVersion(doc.orderId, doc.name),
          status: '待审批'
        };
        renderCurrentPage();
        showToast('已带出 ' + doc.name + ' 的工单与文件名，填写新版本号后保存即可');
        return;
      }

      if (action === 'activate') {
        if (doc.status === '生效中') {
          showToast('该版本已是生效版本');
          return;
        }
        state.documents.forEach((item) => {
          if (item.orderId === doc.orderId && item.name === doc.name && item.status === '生效中') {
            item.status = '已归档';
          }
        });
        doc.status = '生效中';
        addTimeline(doc.name + ' ' + doc.version + ' 已生效，旧版本自动归档');
        commit('版本已生效');
      }

      if (action === 'archive') {
        if (doc.status === '已归档') {
          showToast('该版本已归档');
          return;
        }
        doc.status = '已归档';
        addTimeline(doc.name + ' ' + doc.version + ' 已归档');
        commit('版本已归档');
      }
    });
  }

  function bindShipping() {
    const form = document.getElementById('shippingForm');
    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const orderId = String(formData.get('orderId') || '');
      const customer = String(formData.get('customer') || '').trim();
      const carrier = String(formData.get('carrier') || '').trim();
      const order = getOrderById(orderId);

      if (!order) {
        showToast('请选择有效工单');
        return;
      }
      if (!customer) {
        showToast('请填写客户名称');
        return;
      }
      if (!carrier) {
        showToast('请填写承运商');
        return;
      }
      if (order.status !== '已完成') {
        shipmentFormData = { orderId, customer, carrier };
        shipmentConflictMessage = '工单 ' + e(order.orderNo) + ' 当前状态为"' + e(order.status) + '"，只有已完成的工单才能创建发运单';
        renderCurrentPage();
        return;
      }

      const conflict = findShipmentConflict(orderId);
      if (conflict) {
        shipmentFormData = { orderId, customer, carrier };
        shipmentConflictMessage = conflict;
        renderCurrentPage();
        return;
      }

      state.shipments.unshift({
        id: generateId('SHIP'),
        orderId,
        customer,
        carrier,
        status: '待出库'
      });

      shipmentFormData = null;
      shipmentConflictMessage = null;
      addTimeline(order.orderNo + ' 新增发运单，客户 ' + customer);
      commit('发运单已保存');
    });

    document.getElementById('pageContent')?.addEventListener('click', (event) => {
      const button = event.target.closest('[data-ship-action]');
      if (!button) return;
      const action = button.dataset.shipAction;
      const shipId = button.dataset.shipId;
      const shipment = state.shipments.find((item) => item.id === shipId);
      if (!shipment) {
        showToast('发运单不存在');
        return;
      }
      const order = getOrderById(shipment.orderId);

      if (action === 'dispatch' && shipment.status === '待出库') {
        shipment.status = '运输中';
        addTimeline((order ? order.orderNo : '工单') + ' 发运单 ' + shipment.id + ' 已出库，运输中');
        commit('发运单已出库');
      }

      if (action === 'receive' && shipment.status === '运输中') {
        shipment.status = '已签收';
        addTimeline((order ? order.orderNo : '工单') + ' 发运单 ' + shipment.id + ' 已签收，客户 ' + shipment.customer + ' 确认收货');
        commit('发运单已签收');
      }
    });
  }

  function bindSupplier() {
    const form = document.getElementById('supplierForm');
    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const supplier = String(formData.get('supplier') || '未填写供应商');
      state.supplierRecords.unshift({
        id: generateId('SUP'),
        orderId: formData.get('orderId'),
        supplier,
        material: formData.get('material') || '未填写物料',
        result: formData.get('result') || '待检'
      });
      addTimeline(supplier + ' 来料已登记');
      commit('来料记录已保存');
    });
  }

  function bindEnergy() {
    const form = document.getElementById('energyForm');
    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const power = Number(formData.get('power')) || 0;
      const water = Number(formData.get('water')) || 0;
      const line = String(formData.get('line') || 'SMT-01');
      state.energyRecords.unshift({
        id: generateId('EN'),
        line,
        shift: formData.get('shift') || '白班',
        power,
        water,
        carbon: Math.round(power * 0.56),
        time: nowTime()
      });
      addTimeline(line + ' 新增一条能耗记录');
      commit('能耗记录已保存');
    });
  }

  function bindStation() {
    const form = document.getElementById('stationForm');
    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const code = String(formData.get('code') || 'ST-' + Date.now());
      state.stations.unshift({
        id: generateId('ST'),
        code,
        line: formData.get('line') || 'SMT-01',
        process: formData.get('process') || '未定义工艺',
        owner: formData.get('owner') || '未分配',
        status: formData.get('status') || '待机'
      });
      addTimeline(code + ' 工位信息已保存');
      commit('工位信息已保存');
    });
  }

  function bindCurrentPage() {
    const binders = {
      dashboard: bindCommonDashboard,
      orders: bindOrders,
      report: bindReport,
      quality: bindQuality,
      equipment: bindEquipment,
      inventory: bindInventory,
      planning: bindPlanning,
      workforce: bindWorkforce,
      maintenance: bindMaintenance,
      andon: bindAndon,
      trace: bindTrace,
      document: bindDocument,
      shipping: bindShipping,
      supplier: bindSupplier,
      energy: bindEnergy,
      station: bindStation
    };

    const binder = binders[pageKey];
    if (binder) binder();
  }

  function renderCurrentPage() {
    const container = document.getElementById('pageContent');
    if (!container) return;
    container.innerHTML = renderPageContent();
    bindCurrentPage();
  }

  function injectStyles() {
    if (document.getElementById('mes-app-style')) return;
    const style = document.createElement('style');
    style.id = 'mes-app-style';
    style.textContent = `
      :root {
        --bg: #f3f6fb;
        --panel: #ffffff;
        --border: #dbe1ea;
        --text: #0f172a;
        --subtle: #64748b;
        --primary: #2563eb;
        --primary-soft: #dbeafe;
        --success: #16a34a;
        --warning: #d97706;
        --danger: #dc2626;
        --shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: "Microsoft YaHei", "PingFang SC", sans-serif;
        background: linear-gradient(180deg, #eaf1ff 0%, var(--bg) 220px);
        color: var(--text);
      }
      button, input, select, textarea { font: inherit; }
      a { text-decoration: none; }
      .app-shell {
        min-height: 100vh;
        display: grid;
        grid-template-columns: 290px minmax(0, 1fr);
        gap: 20px;
        padding: 24px;
        max-width: 1600px;
        margin: 0 auto;
      }
      .sidebar,
      .panel,
      .metric-card,
      .mini-card,
      .list-card,
      .page-header {
        background: var(--panel);
        border: 1px solid rgba(219, 225, 234, 0.72);
        border-radius: 18px;
        box-shadow: var(--shadow);
      }
      .sidebar {
        padding: 20px;
        position: sticky;
        top: 24px;
        max-height: calc(100vh - 48px);
        overflow: hidden;
      }
      .sidebar-head h1,
      .page-header h2,
      .panel-head h3 { margin: 0; }
      .sidebar-head p,
      .page-header p,
      .panel-head small,
      .menu-link small,
      .metric-card span,
      .mini-card small,
      .list-card small,
      .timeline-item div,
      .alert-item small { color: var(--subtle); }
      .sidebar-head p,
      .page-header p { line-height: 1.6; }
      .eyebrow {
        display: inline-flex;
        align-items: center;
        padding: 6px 12px;
        border-radius: 999px;
        background: var(--primary-soft);
        color: var(--primary);
        font-weight: 700;
        font-size: 12px;
        margin-bottom: 12px;
      }
      .menu-scroll {
        max-height: calc(100vh - 210px);
        overflow-y: auto;
        padding-right: 6px;
      }
      .menu-group {
        display: grid;
        gap: 10px;
        margin-bottom: 18px;
      }
      .menu-group-title {
        margin: 0;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.08em;
        color: var(--subtle);
      }
      .menu-links {
        display: grid;
        gap: 8px;
      }
      .menu-link {
        display: grid;
        gap: 4px;
        padding: 14px 16px;
        border-radius: 14px;
        border: 1px solid rgba(219, 225, 234, 0.85);
        background: #f8fbff;
        color: var(--text);
        transition: 0.2s ease;
      }
      .menu-link:hover,
      .menu-link.active {
        transform: translateY(-1px);
        border-color: #bfdbfe;
        color: var(--primary);
      }
      .menu-link span { font-weight: 700; }
      .page-shell {
        display: grid;
        gap: 20px;
      }
      .page-header {
        padding: 22px 24px;
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 16px;
      }
      .header-actions,
      .button-row,
      .toolbar-row,
      .filter-row,
      .table-actions {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
      }
      .content-grid,
      .stats-grid,
      .card-grid,
      .form-grid,
      .stack-list {
        display: grid;
        gap: 18px;
      }
      .content-grid { grid-template-columns: 1.2fr 0.9fr; }
      .stats-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      .card-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .panel { padding: 20px; }
      .panel-head {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 12px;
        margin-bottom: 16px;
      }
      .metric-card {
        padding: 18px;
        display: grid;
        gap: 8px;
      }
      .metric-card small,
      .mini-card small,
      .list-card small { font-size: 13px; }
      .metric-card strong { font-size: 28px; }
      .mini-card,
      .list-card,
      .timeline-item,
      .alert-item {
        padding: 16px;
        border: 1px solid var(--border);
        border-radius: 16px;
        background: #fbfdff;
      }
      .row-line,
      .list-top,
      .timeline-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
      }
      .progress {
        height: 10px;
        border-radius: 999px;
        overflow: hidden;
        background: #e7edf7;
        margin-top: 10px;
      }
      .progress div {
        height: 100%;
        background: linear-gradient(90deg, #60a5fa, var(--primary));
      }
      .alert-item { display: grid; gap: 6px; }
      .alert-item.warning { border-color: #fde68a; background: #fffbeb; }
      .alert-item.danger { border-color: #fecaca; background: #fef2f2; }
      .badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 6px 12px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 700;
      }
      .badge.running { background: #dbeafe; color: #1d4ed8; }
      .badge.done { background: #dcfce7; color: #15803d; }
      .badge.pending { background: #eef2ff; color: #4338ca; }
      .badge.warning { background: #fef3c7; color: #a16207; }
      .badge.danger { background: #fee2e2; color: #b91c1c; }
      .badge.idle { background: #e2e8f0; color: #475569; }
      .ghost-btn,
      .primary-btn,
      .small-btn,
      .ghost-link,
      .small-link {
        border: 0;
        border-radius: 12px;
        font-weight: 700;
      }
      .ghost-btn,
      .primary-btn,
      .small-btn {
        cursor: pointer;
        transition: 0.2s ease;
      }
      .ghost-btn,
      .ghost-link,
      .small-btn,
      .small-link {
        background: #eff6ff;
        color: var(--primary);
      }
      .primary-btn {
        background: var(--primary);
        color: #fff;
        padding: 11px 16px;
      }
      .ghost-btn,
      .ghost-link {
        padding: 11px 16px;
      }
      .small-btn,
      .small-link {
        padding: 8px 12px;
        font-size: 13px;
      }
      .small-btn.active { background: #dbeafe; color: #1d4ed8; }
      .table-wrap { overflow: auto; }
      table {
        width: 100%;
        border-collapse: collapse;
        font-size: 14px;
      }
      thead th {
        text-align: left;
        padding: 14px 12px;
        border-bottom: 1px solid var(--border);
        background: #f8fbff;
        color: var(--subtle);
      }
      tbody td {
        padding: 14px 12px;
        border-bottom: 1px solid #eef3f8;
        vertical-align: top;
      }
      .batch-checkbox {
        width: 18px;
        height: 18px;
        cursor: pointer;
      }
      thead th:first-child {
        text-align: center;
      }
      .batch-summary {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 20px;
        padding: 16px 20px;
        background: #f8fbff;
        border: 1px solid var(--border);
        border-radius: 14px;
        margin-top: 16px;
        flex-wrap: wrap;
      }
      .batch-summary-stats {
        display: flex;
        gap: 24px;
        flex-wrap: wrap;
        align-items: center;
      }
      .batch-stat-item {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .batch-stat-item strong {
        font-size: 18px;
        color: var(--text);
      }
      .batch-stat-label {
        font-size: 12px;
        color: var(--subtle);
        font-weight: 600;
      }
      .batch-summary-lines {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        align-items: center;
      }
      .batch-line-tag {
        display: inline-block;
        padding: 3px 10px;
        border-radius: 999px;
        background: var(--primary-soft);
        color: var(--primary);
        font-size: 12px;
        font-weight: 700;
      }
      .batch-actions {
        display: flex;
        gap: 10px;
        flex-shrink: 0;
      }
      button[disabled] {
        opacity: 0.4;
        cursor: not-allowed;
      }
      .form-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .field {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .field.full,
      .full { grid-column: 1 / -1; }
      label {
        font-size: 13px;
        font-weight: 700;
        color: #334155;
      }
      input,
      select,
      textarea {
        width: 100%;
        padding: 12px 14px;
        border: 1px solid var(--border);
        border-radius: 12px;
        outline: none;
      }
      textarea {
        min-height: 88px;
        resize: vertical;
      }
      input:focus,
      select:focus,
      textarea:focus {
        border-color: #93c5fd;
        box-shadow: 0 0 0 4px rgba(147, 197, 253, 0.2);
      }
      .empty {
        padding: 18px;
        border-radius: 14px;
        background: #f8fafc;
        text-align: center;
        color: var(--subtle);
        border: 1px dashed var(--border);
      }
      .toast {
        position: fixed;
        right: 24px;
        bottom: 24px;
        padding: 14px 18px;
        color: #fff;
        background: rgba(15, 23, 42, 0.92);
        border-radius: 14px;
        box-shadow: var(--shadow);
        opacity: 0;
        transform: translateY(10px);
        pointer-events: none;
        transition: 0.25s ease;
      }
      .toast.show {
        opacity: 1;
        transform: translateY(0);
      }
      @media (max-width: 1180px) {
        .app-shell,
        .content-grid,
        .stats-grid,
        .card-grid,
        .form-grid {
          grid-template-columns: 1fr;
        }
        .sidebar {
          position: static;
          max-height: none;
        }
        .menu-scroll {
          max-height: none;
          overflow: visible;
        }
      }
      @media (max-width: 720px) {
        .app-shell { padding: 16px; }
        .page-header,
        .panel-head,
        .row-line,
        .list-top,
        .timeline-item {
          flex-direction: column;
          align-items: flex-start;
        }
      }
    `;
    document.head.appendChild(style);
  }

  injectStyles();
  renderShell();
  renderCurrentPage();
})();
