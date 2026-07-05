/* ============================================================
   SALESVIZ — Sales & Revenue Analysis Dashboard
   Interactive Dashboard with Chart.js, Data Import, Filters
   ============================================================ */

// ── Global State ──
const state = {
  currentPage: 'dashboard',
  dateRange: '7d',
  sortColumn: 'date',
  sortDirection: 'desc',
  searchQuery: '',
  statusFilter: 'all',
  currentTablePage: 1,
  rowsPerPage: 10,
  charts: {},
  data: null,
  sidebarCollapsed: false,
};

// ── Sample Data Generator ──
function generateSampleData(rowCount = 50) {
  const products = [
    'MacBook Pro 14"', 'iPhone 15 Pro', 'AirPods Pro', 'iPad Air',
    'Apple Watch Ultra', 'Sony WH-1000XM5', 'Samsung Galaxy S24',
    'Dell XPS 15', 'LG OLED TV 55"', 'Nintendo Switch OLED',
    'Bose QC45', 'Google Pixel 8', 'Canon EOS R6', 'DJI Mini 4 Pro',
    'Dyson V15', 'Herman Miller Aeron', 'Kindle Paperwhite',
    'Logitech MX Master', 'Razer BlackShark', 'Steam Deck OLED'
  ];

  const customers = [
    'Alice Johnson', 'Bob Smith', 'Charlie Brown', 'Diana Prince',
    'Edward Norton', 'Fiona Apple', 'George Lucas', 'Hannah Montana',
    'Ian McKellen', 'Julia Roberts', 'Kevin Hart', 'Lisa Simpson',
    'Michael Scott', 'Nina Simone', 'Oscar Wilde', 'Patricia Clarkson',
    'Quinn Hughes', 'Rachel Green', 'Steve Rogers', 'Tina Fey'
  ];

  const categories = ['Electronics', 'Accessories', 'Computers', 'Audio', 'Gaming', 'Photography', 'Home'];
  const regions = ['North America', 'Europe', 'Asia Pacific', 'Latin America', 'Middle East', 'Africa'];
  const statuses = ['completed', 'completed', 'completed', 'pending', 'pending', 'cancelled'];

  const data = [];
  const now = new Date();

  for (let i = 0; i < rowCount; i++) {
    const daysAgo = Math.floor(Math.random() * 365);
    const date = new Date(now);
    date.setDate(date.getDate() - daysAgo);

    const productIndex = Math.floor(Math.random() * products.length);
    const product = products[productIndex];
    const category = categories[Math.floor(Math.random() * categories.length)];
    const price = (Math.random() * 2500 + 29).toFixed(2);
    const quantity = Math.floor(Math.random() * 5) + 1;

    data.push({
      id: `ORD-${String(rowCount - i).padStart(4, '0')}`,
      product,
      customer: customers[Math.floor(Math.random() * customers.length)],
      category,
      region: regions[Math.floor(Math.random() * regions.length)],
      date: date.toISOString().split('T')[0],
      amount: parseFloat((price * quantity).toFixed(2)),
      quantity,
      status: statuses[Math.floor(Math.random() * statuses.length)],
    });
  }

  return data.sort((a, b) => new Date(b.date) - new Date(a.date));
}

// ── KPI Computation ──
function computeKPIs(data) {
  const totalRevenue = data.reduce((sum, row) => sum + row.amount, 0);
  const totalSales = data.length;
  const totalOrders = data.filter(r => r.status === 'completed').length;
  const avgOrderValue = totalRevenue / totalSales || 0;

  return {
    revenue: { value: totalRevenue, trend: 12.5, trendDir: 'up' },
    sales: { value: totalSales, trend: 8.2, trendDir: 'up' },
    orders: { value: totalOrders, trend: 5.1, trendDir: 'up' },
    avgOrder: { value: avgOrderValue, trend: -2.3, trendDir: 'down' },
  };
}

// ── Format Helpers ──
function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(value);
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// ── Animate Counter ──
function animateCounter(element, targetValue, prefix = '', suffix = '') {
  const startValue = 0;
  const duration = 1200;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
    const currentValue = Math.floor(startValue + (targetValue - startValue) * eased);

    if (typeof targetValue === 'number' && targetValue >= 1000) {
      element.textContent = prefix + formatNumber(currentValue) + suffix;
    } else {
      element.textContent = prefix + currentValue + suffix;
    }

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      if (typeof targetValue === 'number' && targetValue >= 1000) {
        element.textContent = prefix + formatNumber(targetValue) + suffix;
      } else {
        element.textContent = prefix + targetValue + suffix;
      }
    }
  }

  requestAnimationFrame(update);
}

// ── Chart.js Configuration ──
function getChartDefaults() {
  const style = getComputedStyle(document.documentElement);
  const textColor = style.getPropertyValue('--color-text-muted').trim() || '#94a3b8';
  const gridColor = style.getPropertyValue('--color-divider').trim() || 'rgba(148,163,184,0.08)';

  return {
    textColor,
    gridColor,
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  };
}

// ── Sparkline Charts ──
function createSparkline(canvasId, data, color) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  const gradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 40);
  gradient.addColorStop(0, color.replace(')', ', 0.3)').replace('rgb', 'rgba'));
  gradient.addColorStop(1, color.replace(')', ', 0.0)').replace('rgb', 'rgba'));

  return new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.map((_, i) => i),
      datasets: [{
        data,
        borderColor: color,
        borderWidth: 2,
        fill: true,
        backgroundColor: gradient,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 0,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { enabled: false } },
      scales: {
        x: { display: false },
        y: { display: false },
      },
      animation: { duration: 1000, easing: 'easeOutQuart' },
    },
  });
}

// ── Revenue Trend Chart ──
function createRevenueChart(data) {
  const ctx = document.getElementById('chart-revenue');
  if (!ctx) return;

  const defaults = getChartDefaults();

  // Aggregate by month
  const monthlyData = {};
  data.forEach(row => {
    const month = row.date.substring(0, 7);
    if (!monthlyData[month]) monthlyData[month] = 0;
    monthlyData[month] += row.amount;
  });

  const sortedMonths = Object.keys(monthlyData).sort();
  const labels = sortedMonths.map(m => {
    const [y, mo] = m.split('-');
    return new Date(y, parseInt(mo) - 1).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
  });
  const values = sortedMonths.map(m => Math.round(monthlyData[m]));

  const gradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 280);
  gradient.addColorStop(0, 'rgba(99, 102, 241, 0.25)');
  gradient.addColorStop(1, 'rgba(99, 102, 241, 0)');

  if (state.charts.revenue) state.charts.revenue.destroy();

  state.charts.revenue = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Revenue',
        data: values,
        borderColor: '#6366f1',
        borderWidth: 2.5,
        backgroundColor: gradient,
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#6366f1',
        pointBorderColor: '#1e1b4b',
        pointBorderWidth: 2,
        pointHoverRadius: 7,
        pointHoverBackgroundColor: '#6366f1',
        pointHoverBorderColor: '#fff',
        pointHoverBorderWidth: 2,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { intersect: false, mode: 'index' },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          titleColor: '#f1f5f9',
          bodyColor: '#94a3b8',
          borderColor: 'rgba(148, 163, 184, 0.2)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 10,
          titleFont: { family: defaults.fontFamily, weight: '600', size: 13 },
          bodyFont: { family: defaults.fontFamily, size: 12 },
          callbacks: {
            label: (context) => ` Revenue: ${formatCurrency(context.raw)}`,
          },
        },
      },
      scales: {
        x: {
          grid: { color: defaults.gridColor, drawBorder: false },
          ticks: { color: defaults.textColor, font: { family: defaults.fontFamily, size: 11 } },
        },
        y: {
          grid: { color: defaults.gridColor, drawBorder: false },
          ticks: {
            color: defaults.textColor,
            font: { family: defaults.fontFamily, size: 11 },
            callback: (value) => formatCurrency(value),
          },
        },
      },
      animation: { duration: 800, easing: 'easeOutQuart' },
    },
  });
}

// ── Category Donut Chart ──
function createCategoryChart(data) {
  const ctx = document.getElementById('chart-category');
  if (!ctx) return;

  const defaults = getChartDefaults();

  const categoryData = {};
  data.forEach(row => {
    if (!categoryData[row.category]) categoryData[row.category] = 0;
    categoryData[row.category] += row.amount;
  });

  const labels = Object.keys(categoryData);
  const values = Object.values(categoryData).map(v => Math.round(v));

  const colors = ['#6366f1', '#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  if (state.charts.category) state.charts.category.destroy();

  state.charts.category = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data: values,
        backgroundColor: colors.slice(0, labels.length),
        borderColor: 'transparent',
        borderWidth: 0,
        hoverOffset: 8,
        spacing: 3,
        borderRadius: 4,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '65%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: defaults.textColor,
            font: { family: defaults.fontFamily, size: 11 },
            padding: 12,
            usePointStyle: true,
            pointStyleWidth: 8,
          },
        },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          titleColor: '#f1f5f9',
          bodyColor: '#94a3b8',
          borderColor: 'rgba(148, 163, 184, 0.2)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: (ctx) => ` ${ctx.label}: ${formatCurrency(ctx.raw)}`,
          },
        },
      },
      animation: { animateScale: true, duration: 800 },
    },
  });
}

// ── Top Products Bar Chart ──
function createProductsChart(data) {
  const ctx = document.getElementById('chart-products');
  if (!ctx) return;

  const defaults = getChartDefaults();

  const productData = {};
  data.forEach(row => {
    if (!productData[row.product]) productData[row.product] = 0;
    productData[row.product] += row.amount;
  });

  const sorted = Object.entries(productData)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  const labels = sorted.map(([name]) => name.length > 18 ? name.substring(0, 18) + '…' : name);
  const values = sorted.map(([, val]) => Math.round(val));

  const colors = ['#6366f1', '#818cf8', '#a5b4fc', '#c7d2fe', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe'];

  if (state.charts.products) state.charts.products.destroy();

  state.charts.products = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Revenue',
        data: values,
        backgroundColor: colors,
        borderRadius: 6,
        borderSkipped: false,
        barPercentage: 0.7,
        categoryPercentage: 0.8,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          titleColor: '#f1f5f9',
          bodyColor: '#94a3b8',
          borderColor: 'rgba(148, 163, 184, 0.2)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: (context) => ` Revenue: ${formatCurrency(context.raw)}`,
          },
        },
      },
      scales: {
        x: {
          grid: { color: defaults.gridColor, drawBorder: false },
          ticks: {
            color: defaults.textColor,
            font: { family: defaults.fontFamily, size: 10 },
            callback: (value) => formatCurrency(value),
          },
        },
        y: {
          grid: { display: false },
          ticks: {
            color: defaults.textColor,
            font: { family: defaults.fontFamily, size: 10 },
          },
        },
      },
      animation: { duration: 800, easing: 'easeOutQuart' },
    },
  });
}

// ── Region Chart ──
function createRegionChart(data) {
  const ctx = document.getElementById('chart-region');
  if (!ctx) return;

  const defaults = getChartDefaults();

  const regionData = {};
  data.forEach(row => {
    if (!regionData[row.region]) regionData[row.region] = 0;
    regionData[row.region] += row.amount;
  });

  const labels = Object.keys(regionData);
  const values = Object.values(regionData).map(v => Math.round(v));

  const colors = ['#6366f1', '#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

  if (state.charts.region) state.charts.region.destroy();

  state.charts.region = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Revenue',
        data: values,
        backgroundColor: colors.slice(0, labels.length).map(c => c + 'cc'),
        borderColor: colors.slice(0, labels.length),
        borderWidth: 1.5,
        borderRadius: 8,
        borderSkipped: false,
        barPercentage: 0.6,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          titleColor: '#f1f5f9',
          bodyColor: '#94a3b8',
          borderColor: 'rgba(148, 163, 184, 0.2)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: (context) => ` Revenue: ${formatCurrency(context.raw)}`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            color: defaults.textColor,
            font: { family: defaults.fontFamily, size: 10 },
          },
        },
        y: {
          grid: { color: defaults.gridColor, drawBorder: false },
          ticks: {
            color: defaults.textColor,
            font: { family: defaults.fontFamily, size: 10 },
            callback: (value) => formatCurrency(value),
          },
        },
      },
      animation: { duration: 800, easing: 'easeOutQuart' },
    },
  });
}

// ── Update KPI Display ──
function updateKPIs(data) {
  const kpis = computeKPIs(data);

  // Revenue
  const revenueEl = document.getElementById('kpi-revenue-value');
  animateCounter(revenueEl, Math.round(kpis.revenue.value), '$');

  // Sales
  const salesEl = document.getElementById('kpi-sales-value');
  animateCounter(salesEl, kpis.sales.value);

  // Orders
  const ordersEl = document.getElementById('kpi-orders-value');
  animateCounter(ordersEl, kpis.orders.value);

  // Average Order Value
  const avgEl = document.getElementById('kpi-avg-value');
  animateCounter(avgEl, Math.round(kpis.avgOrder.value), '$');

  // Trends
  updateTrend('kpi-revenue-trend', kpis.revenue);
  updateTrend('kpi-sales-trend', kpis.sales);
  updateTrend('kpi-orders-trend', kpis.orders);
  updateTrend('kpi-avg-trend', kpis.avgOrder);

  // Sparklines
  const sparkData = generateSparklineData(7);
  createSparkline('sparkline-revenue', sparkData.revenue, '#6366f1');
  createSparkline('sparkline-sales', sparkData.sales, '#06b6d4');
  createSparkline('sparkline-orders', sparkData.orders, '#f59e0b');
  createSparkline('sparkline-avg', sparkData.avg, '#8b5cf6');
}

function updateTrend(elementId, kpi) {
  const el = document.getElementById(elementId);
  if (!el) return;

  const isUp = kpi.trendDir === 'up';
  el.className = `kpi-card__trend kpi-card__trend--${isUp ? 'up' : 'down'}`;

  const arrowSvg = isUp
    ? '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 11V3M3 7l4-4 4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    : '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 3v8M3 7l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  el.innerHTML = `${arrowSvg}<span>${isUp ? '+' : ''}${kpi.trend}%</span>`;
}

function generateSparklineData(points) {
  const gen = (base, variance) => Array.from({ length: points }, () =>
    base + (Math.random() - 0.3) * variance
  );

  return {
    revenue: gen(40000, 15000),
    sales: gen(260, 80),
    orders: gen(130, 50),
    avg: gen(300, 40),
  };
}

// ── Data Table ──
function renderTable(data) {
  let filtered = [...data];

  // Search filter
  if (state.searchQuery) {
    const q = state.searchQuery.toLowerCase();
    filtered = filtered.filter(row =>
      row.id.toLowerCase().includes(q) ||
      row.product.toLowerCase().includes(q) ||
      row.customer.toLowerCase().includes(q)
    );
  }

  // Status filter
  if (state.statusFilter !== 'all') {
    filtered = filtered.filter(row => row.status === state.statusFilter);
  }

  // Sort
  filtered.sort((a, b) => {
    let valA = a[state.sortColumn];
    let valB = b[state.sortColumn];

    if (state.sortColumn === 'amount') {
      valA = parseFloat(valA);
      valB = parseFloat(valB);
    } else if (state.sortColumn === 'date') {
      valA = new Date(valA);
      valB = new Date(valB);
    } else {
      valA = String(valA).toLowerCase();
      valB = String(valB).toLowerCase();
    }

    if (valA < valB) return state.sortDirection === 'asc' ? -1 : 1;
    if (valA > valB) return state.sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  // Pagination
  const totalRows = filtered.length;
  const totalPages = Math.ceil(totalRows / state.rowsPerPage);
  const start = (state.currentTablePage - 1) * state.rowsPerPage;
  const end = start + state.rowsPerPage;
  const pageData = filtered.slice(start, end);

  // Render table body
  const tbody = document.getElementById('table-body');
  tbody.innerHTML = pageData.map(row => `
    <tr>
      <td><strong style="color: var(--color-primary);">${row.id}</strong></td>
      <td>${row.product}</td>
      <td>${row.customer}</td>
      <td>${formatDate(row.date)}</td>
      <td style="font-weight: 600; font-variant-numeric: tabular-nums;">${formatCurrency(row.amount)}</td>
      <td>
        <span class="status-badge status-badge--${row.status}">
          <span class="status-badge__dot"></span>
          ${row.status.charAt(0).toUpperCase() + row.status.slice(1)}
        </span>
      </td>
    </tr>
  `).join('');

  // Table info
  document.getElementById('table-info').textContent =
    `Showing ${totalRows ? start + 1 : 0}-${Math.min(end, totalRows)} of ${totalRows} entries`;

  // Pagination
  renderPagination(totalPages);

  // Sort indicators
  document.querySelectorAll('.data-table th.sortable').forEach(th => {
    th.classList.remove('sort-asc', 'sort-desc');
    if (th.dataset.sort === state.sortColumn) {
      th.classList.add(state.sortDirection === 'asc' ? 'sort-asc' : 'sort-desc');
    }
  });
}

function renderPagination(totalPages) {
  const container = document.getElementById('pagination');
  if (!container) return;

  let html = '';

  // Previous button
  html += `<button class="pagination__btn" ${state.currentTablePage <= 1 ? 'disabled' : ''} 
    onclick="goToPage(${state.currentTablePage - 1})">&lt;</button>`;

  // Page numbers
  const maxVisible = 5;
  let startPage = Math.max(1, state.currentTablePage - Math.floor(maxVisible / 2));
  let endPage = Math.min(totalPages, startPage + maxVisible - 1);

  if (endPage - startPage < maxVisible - 1) {
    startPage = Math.max(1, endPage - maxVisible + 1);
  }

  if (startPage > 1) {
    html += `<button class="pagination__btn" onclick="goToPage(1)">1</button>`;
    if (startPage > 2) html += `<span style="color: var(--color-text-muted); padding: 0 4px;">…</span>`;
  }

  for (let i = startPage; i <= endPage; i++) {
    html += `<button class="pagination__btn ${i === state.currentTablePage ? 'active' : ''}" 
      onclick="goToPage(${i})">${i}</button>`;
  }

  if (endPage < totalPages) {
    if (endPage < totalPages - 1) html += `<span style="color: var(--color-text-muted); padding: 0 4px;">…</span>`;
    html += `<button class="pagination__btn" onclick="goToPage(${totalPages})">${totalPages}</button>`;
  }

  // Next button
  html += `<button class="pagination__btn" ${state.currentTablePage >= totalPages ? 'disabled' : ''} 
    onclick="goToPage(${state.currentTablePage + 1})">&gt;</button>`;

  container.innerHTML = html;
}

// ── Pagination Navigation (global) ──
window.goToPage = function (page) {
  state.currentTablePage = page;
  renderTable(state.data);
};

// ── Initialize Dashboard ──
function initDashboard(data) {
  state.data = data;
  updateKPIs(data);
  createRevenueChart(data);
  createCategoryChart(data);
  createProductsChart(data);
  createRegionChart(data);
  renderTable(data);
}

// ── File Import ──
function handleFile(file) {
  if (!file) return;

  const extension = file.name.split('.').pop().toLowerCase();

  if (extension === 'csv') {
    parseCSV(file);
  } else if (extension === 'xlsx' || extension === 'xls') {
    parseExcel(file);
  } else if (extension === 'json') {
    parseJSON(file);
  } else {
    showToast('Unsupported file format. Please use CSV, Excel, or JSON.', 'error');
  }
}

function parseCSV(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const text = e.target.result;
    const rows = text.split('\n').filter(r => r.trim());
    const headers = rows[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));

    const data = rows.slice(1).map(row => {
      const values = row.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
      const obj = {};
      headers.forEach((h, i) => {
        obj[h] = values[i] || '';
      });
      return obj;
    });

    showPreview(file.name, headers, data);
  };
  reader.readAsText(file);
}

function parseExcel(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const workbook = XLSX.read(e.target.result, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(sheet);

      if (jsonData.length === 0) {
        showToast('The Excel file appears to be empty.', 'error');
        return;
      }

      const headers = Object.keys(jsonData[0]);
      showPreview(file.name, headers, jsonData);
    } catch (err) {
      showToast('Error reading Excel file: ' + err.message, 'error');
    }
  };
  reader.readAsArrayBuffer(file);
}

function parseJSON(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      let data = JSON.parse(e.target.result);
      if (!Array.isArray(data)) {
        if (data.data && Array.isArray(data.data)) data = data.data;
        else {
          showToast('JSON file must contain an array of objects.', 'error');
          return;
        }
      }

      if (data.length === 0) {
        showToast('The JSON file is empty.', 'error');
        return;
      }

      const headers = Object.keys(data[0]);
      showPreview(file.name, headers, data);
    } catch (err) {
      showToast('Error parsing JSON: ' + err.message, 'error');
    }
  };
  reader.readAsText(file);
}

function showPreview(filename, headers, data) {
  const preview = document.getElementById('import-preview');
  preview.style.display = 'block';

  document.getElementById('preview-filename').textContent = filename;

  // Table header
  const thead = document.getElementById('preview-thead');
  thead.innerHTML = `<tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>`;

  // Table body (first 20 rows)
  const tbody = document.getElementById('preview-tbody');
  tbody.innerHTML = data.slice(0, 20).map(row => {
    return `<tr>${headers.map(h => `<td>${row[h] || ''}</td>`).join('')}</tr>`;
  }).join('');

  // Stats
  const stats = document.getElementById('import-stats');
  stats.innerHTML = `
    <span class="stat-pill">${data.length} rows</span>
    <span class="stat-pill">${headers.length} columns</span>
    <span class="stat-pill">${filename.split('.').pop().toUpperCase()} format</span>
  `;

  // Store for applying
  preview._importData = data;
  preview._importHeaders = headers;

  showToast(`File loaded: ${data.length} rows found.`, 'success');
}

// ── Apply Import Data ──
function applyImportData() {
  const preview = document.getElementById('import-preview');
  const importData = preview._importData;

  if (!importData || importData.length === 0) {
    showToast('No data to apply.', 'error');
    return;
  }

  // Map imported data to our schema
  const mapped = importData.map((row, i) => ({
    id: row.id || row.order_id || row['Order ID'] || `IMP-${String(i + 1).padStart(4, '0')}`,
    product: row.product || row.Product || row.item || row.name || 'Unknown Product',
    customer: row.customer || row.Customer || row.client || row.buyer || 'Unknown Customer',
    category: row.category || row.Category || row.type || 'General',
    region: row.region || row.Region || row.area || row.location || 'Unknown',
    date: row.date || row.Date || row.order_date || new Date().toISOString().split('T')[0],
    amount: parseFloat(row.amount || row.Amount || row.total || row.revenue || row.price || 0),
    quantity: parseInt(row.quantity || row.Quantity || row.qty || 1),
    status: (row.status || row.Status || 'completed').toLowerCase(),
  }));

  // Navigate to dashboard and reinitialize
  navigateTo('dashboard');
  initDashboard(mapped);
  showToast(`Dashboard updated with ${mapped.length} records!`, 'success');
}

// ── Toast Notifications ──
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// ── Navigation ──
function navigateTo(page) {
  state.currentPage = page;

  // Update nav
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.toggle('nav-item--active', item.dataset.page === page);
  });

  // Update pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

  const pageMap = {
    dashboard: 'page-dashboard',
    analytics: 'page-dashboard', // Shares dashboard for now
    products: 'page-dashboard',
    import: 'page-import',
  };

  const targetPage = document.getElementById(pageMap[page]);
  if (targetPage) targetPage.classList.add('active');

  // Update title
  const titles = {
    dashboard: ['Sales Dashboard', 'Real-time overview of your sales performance'],
    analytics: ['Analytics', 'Deep dive into your data trends'],
    products: ['Products', 'Product performance and inventory'],
    import: ['Import Data', 'Upload your sales data files'],
  };

  const [title, subtitle] = titles[page] || titles.dashboard;
  document.getElementById('page-title').textContent = title;
  document.getElementById('page-subtitle').textContent = subtitle;

  // Close mobile sidebar
  document.getElementById('sidebar').classList.remove('mobile-open');
  document.querySelector('.sidebar-overlay')?.classList.remove('active');
}

// ── Export Data ──
function exportData() {
  if (!state.data || state.data.length === 0) {
    showToast('No data to export.', 'error');
    return;
  }

  const headers = ['id', 'product', 'customer', 'category', 'region', 'date', 'amount', 'quantity', 'status'];
  const csvContent = [
    headers.join(','),
    ...state.data.map(row => headers.map(h => `"${row[h]}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `salesviz_export_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);

  showToast('Data exported successfully!', 'success');
}

// ── Chart Type Switcher ──
function switchRevenueChartType(type) {
  if (!state.data) return;

  const ctx = document.getElementById('chart-revenue');
  if (state.charts.revenue) state.charts.revenue.destroy();

  const defaults = getChartDefaults();

  const monthlyData = {};
  state.data.forEach(row => {
    const month = row.date.substring(0, 7);
    if (!monthlyData[month]) monthlyData[month] = 0;
    monthlyData[month] += row.amount;
  });

  const sortedMonths = Object.keys(monthlyData).sort();
  const labels = sortedMonths.map(m => {
    const [y, mo] = m.split('-');
    return new Date(y, parseInt(mo) - 1).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
  });
  const values = sortedMonths.map(m => Math.round(monthlyData[m]));

  const gradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 280);
  gradient.addColorStop(0, 'rgba(99, 102, 241, 0.25)');
  gradient.addColorStop(1, 'rgba(99, 102, 241, 0)');

  const chartType = type === 'area' ? 'line' : type;

  state.charts.revenue = new Chart(ctx, {
    type: chartType,
    data: {
      labels,
      datasets: [{
        label: 'Revenue',
        data: values,
        borderColor: '#6366f1',
        borderWidth: type === 'bar' ? 0 : 2.5,
        backgroundColor: type === 'bar' ? '#6366f1cc' : gradient,
        fill: type !== 'bar',
        tension: 0.4,
        pointRadius: type === 'bar' ? 0 : 4,
        pointBackgroundColor: '#6366f1',
        borderRadius: type === 'bar' ? 8 : 0,
        barPercentage: 0.6,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { intersect: false, mode: 'index' },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          titleColor: '#f1f5f9',
          bodyColor: '#94a3b8',
          borderColor: 'rgba(148, 163, 184, 0.2)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: (context) => ` Revenue: ${formatCurrency(context.raw)}`,
          },
        },
      },
      scales: {
        x: {
          grid: { color: defaults.gridColor, drawBorder: false },
          ticks: { color: defaults.textColor, font: { family: defaults.fontFamily, size: 11 } },
        },
        y: {
          grid: { color: defaults.gridColor, drawBorder: false },
          ticks: {
            color: defaults.textColor,
            font: { family: defaults.fontFamily, size: 11 },
            callback: (value) => formatCurrency(value),
          },
        },
      },
      animation: { duration: 600, easing: 'easeOutQuart' },
    },
  });
}

function switchRegionChartType(type) {
  if (!state.data) return;

  const ctx = document.getElementById('chart-region');
  if (state.charts.region) state.charts.region.destroy();

  const defaults = getChartDefaults();

  const regionData = {};
  state.data.forEach(row => {
    if (!regionData[row.region]) regionData[row.region] = 0;
    regionData[row.region] += row.amount;
  });

  const labels = Object.keys(regionData);
  const values = Object.values(regionData).map(v => Math.round(v));
  const colors = ['#6366f1', '#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

  const config = {
    type,
    data: {
      labels,
      datasets: [{
        label: 'Revenue',
        data: values,
        backgroundColor: colors.slice(0, labels.length).map(c => c + (type === 'bar' ? 'cc' : '99')),
        borderColor: colors.slice(0, labels.length),
        borderWidth: 1.5,
        borderRadius: type === 'bar' ? 8 : 0,
        barPercentage: 0.6,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: type !== 'bar',
          position: 'bottom',
          labels: {
            color: defaults.textColor,
            font: { family: defaults.fontFamily, size: 11 },
            padding: 12,
            usePointStyle: true,
          },
        },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          titleColor: '#f1f5f9',
          bodyColor: '#94a3b8',
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: (context) => ` Revenue: ${formatCurrency(context.raw)}`,
          },
        },
      },
      animation: { duration: 600 },
    },
  };

  if (type === 'bar') {
    config.options.scales = {
      x: {
        grid: { display: false },
        ticks: { color: defaults.textColor, font: { family: defaults.fontFamily, size: 10 } },
      },
      y: {
        grid: { color: defaults.gridColor, drawBorder: false },
        ticks: {
          color: defaults.textColor,
          font: { family: defaults.fontFamily, size: 10 },
          callback: (value) => formatCurrency(value),
        },
      },
    };
  } else if (type === 'radar') {
    config.options.scales = {
      r: {
        grid: { color: defaults.gridColor },
        angleLines: { color: defaults.gridColor },
        pointLabels: { color: defaults.textColor, font: { family: defaults.fontFamily, size: 11 } },
        ticks: { display: false },
      },
    };
    config.data.datasets[0].fill = true;
    config.data.datasets[0].backgroundColor = 'rgba(99, 102, 241, 0.2)';
    config.data.datasets[0].borderColor = '#6366f1';
    config.data.datasets[0].pointBackgroundColor = '#6366f1';
  }

  state.charts.region = new Chart(ctx, config);
}

// ── Date Range Filter ──
function filterByDateRange(range) {
  if (!state.data) return;

  state.dateRange = range;
  const now = new Date();
  let filteredData = [...state.data];

  const daysMap = { '7d': 7, '30d': 30, '90d': 90, '1y': 365, 'all': 99999 };
  const days = daysMap[range] || 99999;

  const cutoff = new Date(now);
  cutoff.setDate(cutoff.getDate() - days);

  filteredData = state.data.filter(row => new Date(row.date) >= cutoff);

  if (filteredData.length === 0) {
    filteredData = state.data; // Fallback to all data if filter too restrictive
    showToast('No data in selected range, showing all data.', 'info');
  }

  updateKPIs(filteredData);
  createRevenueChart(filteredData);
  createCategoryChart(filteredData);
  createProductsChart(filteredData);
  createRegionChart(filteredData);
  renderTable(filteredData);
}

// ── Event Listeners ──
document.addEventListener('DOMContentLoaded', () => {
  // Initialize with sample data
  const sampleData = generateSampleData(200);
  initDashboard(sampleData);

  // Sidebar toggle
  const sidebarToggle = document.getElementById('sidebar-toggle');
  sidebarToggle?.addEventListener('click', () => {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('collapsed');
    state.sidebarCollapsed = !state.sidebarCollapsed;
  });

  // Mobile menu
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  mobileMenuBtn?.addEventListener('click', () => {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('mobile-open');

    // Create overlay if not exists
    let overlay = document.querySelector('.sidebar-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'sidebar-overlay';
      document.body.appendChild(overlay);
      overlay.addEventListener('click', () => {
        sidebar.classList.remove('mobile-open');
        overlay.classList.remove('active');
      });
    }
    overlay.classList.toggle('active');
  });

  // Navigation
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo(item.dataset.page);
    });
  });

  // Theme toggle
  const themeToggle = document.getElementById('theme-toggle');
  themeToggle?.addEventListener('click', () => {
    const html = document.documentElement;
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);

    // Recreate charts with new theme colors
    if (state.data) {
      setTimeout(() => {
        createRevenueChart(state.data);
        createCategoryChart(state.data);
        createProductsChart(state.data);
        createRegionChart(state.data);
      }, 100);
    }
  });

  // Load saved theme
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) {
    document.documentElement.setAttribute('data-theme', savedTheme);
  }

  // Date filter
  document.querySelectorAll('.date-filter__btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.date-filter__btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filterByDateRange(btn.dataset.range);
    });
  });

  // Export
  document.getElementById('export-btn')?.addEventListener('click', exportData);

  // Revenue chart type switcher
  document.getElementById('revenue-chart-type')?.addEventListener('change', (e) => {
    switchRevenueChartType(e.target.value);
  });

  // Region chart type switcher
  document.getElementById('region-chart-type')?.addEventListener('change', (e) => {
    switchRegionChartType(e.target.value);
  });

  // Table sort
  document.querySelectorAll('.data-table th.sortable').forEach(th => {
    th.addEventListener('click', () => {
      const column = th.dataset.sort;
      if (state.sortColumn === column) {
        state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
      } else {
        state.sortColumn = column;
        state.sortDirection = 'asc';
      }
      state.currentTablePage = 1;
      renderTable(state.data);
    });
  });

  // Search
  const searchInput = document.getElementById('search-input');
  searchInput?.addEventListener('input', debounce((e) => {
    state.searchQuery = e.target.value;
    state.currentTablePage = 1;
    renderTable(state.data);
  }, 300));

  // Status filter
  document.getElementById('status-filter')?.addEventListener('change', (e) => {
    state.statusFilter = e.target.value;
    state.currentTablePage = 1;
    renderTable(state.data);
  });

  // File import - drag & drop
  const importCard = document.getElementById('import-card');
  if (importCard) {
    ['dragenter', 'dragover'].forEach(event => {
      importCard.addEventListener(event, (e) => {
        e.preventDefault();
        importCard.classList.add('drag-over');
      });
    });

    ['dragleave', 'drop'].forEach(event => {
      importCard.addEventListener(event, (e) => {
        e.preventDefault();
        importCard.classList.remove('drag-over');
      });
    });

    importCard.addEventListener('drop', (e) => {
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    });

    importCard.addEventListener('click', () => {
      document.getElementById('file-input')?.click();
    });
  }

  // Browse button
  document.getElementById('browse-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('file-input')?.click();
  });

  // File input change
  document.getElementById('file-input')?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) handleFile(file);
  });

  // Clear import
  document.getElementById('clear-import')?.addEventListener('click', () => {
    document.getElementById('import-preview').style.display = 'none';
    document.getElementById('file-input').value = '';
  });

  // Apply import
  document.getElementById('apply-import')?.addEventListener('click', applyImportData);

  // Sample data buttons
  document.getElementById('load-sample-small')?.addEventListener('click', () => {
    const data = generateSampleData(50);
    navigateTo('dashboard');
    initDashboard(data);
    showToast('Small dataset loaded (50 rows)', 'success');
  });

  document.getElementById('load-sample-medium')?.addEventListener('click', () => {
    const data = generateSampleData(200);
    navigateTo('dashboard');
    initDashboard(data);
    showToast('Medium dataset loaded (200 rows)', 'success');
  });

  document.getElementById('load-sample-large')?.addEventListener('click', () => {
    const data = generateSampleData(1000);
    navigateTo('dashboard');
    initDashboard(data);
    showToast('Large dataset loaded (1000 rows)', 'success');
  });
});

// ── Utility: Debounce ──
function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}
