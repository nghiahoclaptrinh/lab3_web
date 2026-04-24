const API_URL = 'http://localhost:5555/api/products';

// ============================================================
// AXIOS INSTANCE – cấu hình base URL và headers mặc định
// ============================================================
const api = axios.create({
  baseURL: 'http://localhost:5555',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// ============================================================
// INTERCEPTORS – log mọi request/response tự động
// ============================================================
api.interceptors.request.use(config => {
  const method = config.method.toUpperCase();
  addLog(method, config.url, '...');
  return config;
});

api.interceptors.response.use(
  response => {
    const method = response.config.method.toUpperCase();
    addLog(method, response.config.url, response.status);
    return response;
  },
  error => {
    const method = error.config?.method?.toUpperCase() || 'ERR';
    const status = error.response?.status || 'Network Error';
    addLog(method, error.config?.url || '', status);
    return Promise.reject(error);
  }
);

// ============================================================
// STATE
// ============================================================
let editingId = null;

// ============================================================
// DOM REFERENCES
// ============================================================
const form = document.getElementById('product-form');
const formTitle = document.getElementById('form-title');
const btnSave = document.getElementById('btn-save');
const btnGet = document.getElementById('btn-get');
const btnClear = document.getElementById('btn-clear');
const tableBody = document.getElementById('products-tbody');
const productCount = document.getElementById('product-count');
const baseUrlDisplay = document.getElementById('base-url');

baseUrlDisplay.textContent = 'http://localhost:5555/api/products';

// ============================================================
// 1. GET /api/products – Lấy danh sách sản phẩm
// ============================================================
async function getProducts() {
  btnGet.innerHTML = '<span class="spinner"></span> Đang tải...';
  btnGet.disabled = true;

  try {
    const response = await api.get('/api/products');
    const products = response.data;

    renderTable(products);
    productCount.textContent = products.length;
    showToast(`✅ Đã tải ${products.length} sản phẩm`, 'success');
  } catch (error) {
    showToast('❌ Không thể kết nối tới API. Hãy chắc backend đang chạy!', 'error');
  } finally {
    btnGet.innerHTML = '🔄 Tải danh sách';
    btnGet.disabled = false;
  }
}

// ============================================================
// 2. GET /api/products/{id} – Lấy sản phẩm theo ID
// ============================================================
async function getProductById(id) {
  try {
    const response = await api.get(`/api/products/${id}`);
    fillForm(response.data);
    showToast(`📦 Đang chỉnh sửa sản phẩm ID=${id}`, 'info');
  } catch (error) {
    showToast(`❌ Không tìm thấy sản phẩm ID=${id}`, 'error');
  }
}

// ============================================================
// 3. POST /api/products – Tạo mới sản phẩm
// ============================================================
async function createProduct(data) {
  const response = await api.post('/api/products', data);
  return response.data;
}

// ============================================================
// 4. PUT /api/products/{id} – Cập nhật sản phẩm
// ============================================================
async function updateProduct(id, data) {
  const response = await api.put(`/api/products/${id}`, { ...data, id });
  return response.data;
}

// ============================================================
// 5. DELETE /api/products/{id} – Xóa sản phẩm
// ============================================================
async function deleteProduct(id) {
  await api.delete(`/api/products/${id}`);
}

// ============================================================
// FORM SUBMIT – Xử lý Create hoặc Update
// ============================================================
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const data = {
    name: document.getElementById('name').value.trim(),
    description: document.getElementById('description').value.trim(),
    price: parseFloat(document.getElementById('price').value),
    stock: parseInt(document.getElementById('stock').value),
  };

  btnSave.innerHTML = '<span class="spinner"></span> Đang lưu...';
  btnSave.disabled = true;

  try {
    if (editingId) {
      // --- PUT ---
      await updateProduct(editingId, data);
      showToast(`✅ Cập nhật sản phẩm ID=${editingId} thành công!`, 'success');
    } else {
      // --- POST ---
      const created = await createProduct(data);
      showToast(`✅ Thêm sản phẩm "${created.name}" thành công!`, 'success');
    }

    clearForm();
    await getProducts();
  } catch (error) {
    const msg = error.response?.data?.message || error.message;
    showToast(`❌ Lỗi: ${msg}`, 'error');
  } finally {
    btnSave.innerHTML = editingId ? '💾 Cập nhật' : '➕ Thêm sản phẩm';
    btnSave.disabled = false;
  }
});

// ============================================================
// RENDER TABLE
// ============================================================
function renderTable(products) {
  if (products.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="7">
          <div class="empty-state">
            <div class="icon">📭</div>
            <div>Chưa có sản phẩm nào</div>
          </div>
        </td>
      </tr>`;
    return;
  }

  tableBody.innerHTML = products.map(p => `
    <tr>
      <td class="td-id">#${p.id}</td>
      <td><strong>${escapeHtml(p.name)}</strong></td>
      <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escapeHtml(p.description)}">${escapeHtml(p.description)}</td>
      <td class="td-price">${formatCurrency(p.price)}</td>
      <td class="td-stock">${p.stock}</td>
      <td class="badge-date">${formatDate(p.createdAt)}</td>
      <td>
        <div class="td-actions">
          <button class="btn-secondary" onclick="getProductById(${p.id})" title="Chỉnh sửa">✏️ Sửa</button>
          <button class="btn-danger" onclick="confirmDelete(${p.id}, '${escapeHtml(p.name)}')" title="Xóa">🗑️ Xóa</button>
        </div>
      </td>
    </tr>
  `).join('');
}

// ============================================================
// FILL FORM FOR EDIT
// ============================================================
function fillForm(product) {
  editingId = product.id;
  document.getElementById('name').value = product.name;
  document.getElementById('description').value = product.description;
  document.getElementById('price').value = product.price;
  document.getElementById('stock').value = product.stock;

  formTitle.textContent = `✏️ Chỉnh sửa sản phẩm #${product.id}`;
  btnSave.innerHTML = '💾 Cập nhật';
  btnSave.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
}

// ============================================================
// CLEAR FORM
// ============================================================
function clearForm() {
  editingId = null;
  form.reset();
  formTitle.textContent = '➕ Thêm sản phẩm';
  btnSave.innerHTML = '➕ Thêm sản phẩm';
  btnSave.style.background = '';
}

// ============================================================
// CONFIRM DELETE
// ============================================================
async function confirmDelete(id, name) {
  if (!confirm(`Bạn có chắc muốn xóa sản phẩm "${name}" (ID=${id})?`)) return;

  try {
    await deleteProduct(id);
    showToast(`🗑️ Đã xóa "${name}" thành công`, 'success');
    await getProducts();
  } catch (error) {
    showToast(`❌ Không thể xóa sản phẩm ID=${id}`, 'error');
  }
}

// ============================================================
// LOG PANEL
// ============================================================
function addLog(method, url, status) {
  const panel = document.getElementById('log-entries');
  const time = new Date().toLocaleTimeString('vi-VN');
  const entry = document.createElement('div');
  entry.className = 'log-entry';
  entry.innerHTML = `
    <span class="log-time">[${time}]</span>
    <span class="log-method ${method}">${method}</span>
    <span>${url}</span>
    <span class="log-status">→ ${status}</span>
  `;
  panel.prepend(entry);

  // Giữ tối đa 20 log entries
  while (panel.children.length > 20) {
    panel.removeChild(panel.lastChild);
  }
}

// ============================================================
// TOAST NOTIFICATION
// ============================================================
let toastTimer = null;
function showToast(message, type = 'info') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `show ${type}`;

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}

// ============================================================
// UTILITIES
// ============================================================
function formatCurrency(value) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('vi-VN');
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// Event Listeners
btnGet.addEventListener('click', getProducts);
btnClear.addEventListener('click', clearForm);

// Load dữ liệu khi trang mở
getProducts();
