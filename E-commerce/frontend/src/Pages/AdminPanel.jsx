import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../Context/AuthContext';
import './CSS/AdminPanel.css';

const API = 'http://localhost:8080/api';

export default function AdminPanel() {
  const { token, currentUser: user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [productForm, setProductForm] = useState({ name: '', description: '', category: 'men', price: '', oldPrice: '', image: '', stock: 0, available: true });
  const [editingProduct, setEditingProduct] = useState(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [msg, setMsg] = useState('');

  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const fetchStats = useCallback(async () => {
    try {
      const r = await fetch(`${API}/admin/stats`, { headers });
      if (r.ok) setStats(await r.json());
    } catch (e) { console.error(e); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch(`${API}/products/admin/all`, { headers });
      if (r.ok) setProducts(await r.json());
    } catch (e) { console.error(e); }
    setLoading(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch(`${API}/orders/admin/all`, { headers });
      if (r.ok) setOrders(await r.json());
    } catch (e) { console.error(e); }
    setLoading(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch(`${API}/admin/users`, { headers });
      if (r.ok) setUsers(await r.json());
    } catch (e) { console.error(e); }
    setLoading(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => { if (activeTab === 'dashboard') fetchStats(); }, [activeTab, fetchStats]);
  useEffect(() => { if (activeTab === 'products') fetchProducts(); }, [activeTab, fetchProducts]);
  useEffect(() => { if (activeTab === 'orders') fetchOrders(); }, [activeTab, fetchOrders]);
  useEffect(() => { if (activeTab === 'users') fetchUsers(); }, [activeTab, fetchUsers]);

  const saveProduct = async () => {
    const url = editingProduct ? `${API}/products/admin/${editingProduct.id}` : `${API}/products/admin`;
    const method = editingProduct ? 'PUT' : 'POST';
    const r = await fetch(url, { method, headers, body: JSON.stringify({ ...productForm, price: parseFloat(productForm.price), oldPrice: productForm.oldPrice ? parseFloat(productForm.oldPrice) : null }) });
    if (r.ok) {
      setMsg(editingProduct ? '✅ Product updated!' : '✅ Product created!');
      setShowProductForm(false);
      setEditingProduct(null);
      setProductForm({ name: '', description: '', category: 'men', price: '', oldPrice: '', image: '', stock: 0, available: true });
      fetchProducts();
    }
    setTimeout(() => setMsg(''), 3000);
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    await fetch(`${API}/products/admin/${id}`, { method: 'DELETE', headers });
    setMsg('🗑️ Product deleted');
    fetchProducts();
    setTimeout(() => setMsg(''), 3000);
  };

  const editProduct = (p) => {
    setEditingProduct(p);
    setProductForm({ name: p.name, description: p.description || '', category: p.category, price: p.price, oldPrice: p.oldPrice || '', image: p.image || '', stock: p.stock, available: p.available });
    setShowProductForm(true);
  };

  const updateOrderStatus = async (id, status) => {
    await fetch(`${API}/orders/admin/${id}/status`, { method: 'PATCH', headers, body: JSON.stringify({ status }) });
    fetchOrders();
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    await fetch(`${API}/admin/users/${id}`, { method: 'DELETE', headers });
    fetchUsers();
  };

  if (!user || user.role !== 'ADMIN') {
    return <div className="admin-denied"><h2>🚫 Access Denied</h2><p>Admin only area.</p></div>;
  }

  return (
    <div className="admin-root">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="brand-icon">⚡</span>
          <span>ShopNow Admin</span>
        </div>
        <nav className="admin-nav">
          {[
            { key: 'dashboard', icon: '📊', label: 'Dashboard' },
            { key: 'products', icon: '📦', label: 'Products' },
            { key: 'orders', icon: '🛒', label: 'Orders' },
            { key: 'users', icon: '👥', label: 'Users' },
          ].map(tab => (
            <button key={tab.key} className={`admin-nav-btn ${activeTab === tab.key ? 'active' : ''}`} onClick={() => setActiveTab(tab.key)}>
              <span>{tab.icon}</span> {tab.label}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <p>{user.name}</p>
          <small>{user.email}</small>
        </div>
      </aside>

      {/* Main */}
      <main className="admin-main">
        <header className="admin-header">
          <h1>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h1>
          {msg && <div className="admin-msg">{msg}</div>}
        </header>

        {/* Dashboard */}
        {activeTab === 'dashboard' && stats && (
          <div className="admin-content">
            <div className="stats-grid">
              <div className="stat-card purple"><div className="stat-icon">👥</div><div><h3>{stats.totalUsers}</h3><p>Total Users</p></div></div>
              <div className="stat-card blue"><div className="stat-icon">📦</div><div><h3>{stats.totalProducts}</h3><p>Products</p></div></div>
              <div className="stat-card green"><div className="stat-icon">🛒</div><div><h3>{stats.totalOrders}</h3><p>Total Orders</p></div></div>
              <div className="stat-card orange"><div className="stat-icon">💰</div><div><h3>₹{stats.totalRevenue?.toFixed(2) || '0.00'}</h3><p>Revenue</p></div></div>
            </div>
            <div className="admin-quick-actions">
              <h2>Quick Actions</h2>
              <div className="qa-row">
                <button className="qa-btn" onClick={() => setActiveTab('products')}>➕ Add Product</button>
                <button className="qa-btn" onClick={() => setActiveTab('orders')}>📋 View Orders</button>
                <button className="qa-btn" onClick={() => setActiveTab('users')}>👥 Manage Users</button>
              </div>
            </div>
          </div>
        )}

        {/* Products */}
        {activeTab === 'products' && (
          <div className="admin-content">
            <div className="admin-toolbar">
              <button className="btn-primary" onClick={() => { setEditingProduct(null); setProductForm({ name: '', description: '', category: 'men', price: '', oldPrice: '', image: '', stock: 0, available: true }); setShowProductForm(true); }}>
                ➕ Add Product
              </button>
            </div>

            {showProductForm && (
              <div className="product-form-card">
                <h3>{editingProduct ? 'Edit Product' : 'New Product'}</h3>
                <div className="form-grid">
                  <input className="admin-input" placeholder="Product Name" value={productForm.name} onChange={e => setProductForm({ ...productForm, name: e.target.value })} />
                  <select className="admin-input" value={productForm.category} onChange={e => setProductForm({ ...productForm, category: e.target.value })}>
                    <option value="men">Men</option>
                    <option value="women">Women</option>
                    <option value="kid">Kids</option>
                  </select>
                  <input className="admin-input" placeholder="Price (₹)" type="number" value={productForm.price} onChange={e => setProductForm({ ...productForm, price: e.target.value })} />
                  <input className="admin-input" placeholder="Old Price (₹)" type="number" value={productForm.oldPrice} onChange={e => setProductForm({ ...productForm, oldPrice: e.target.value })} />
                  <input className="admin-input" placeholder="Image URL" value={productForm.image} onChange={e => setProductForm({ ...productForm, image: e.target.value })} />
                  <input className="admin-input" placeholder="Stock" type="number" value={productForm.stock} onChange={e => setProductForm({ ...productForm, stock: parseInt(e.target.value) })} />
                  <textarea className="admin-input" placeholder="Description" rows={3} style={{ gridColumn: '1/-1' }} value={productForm.description} onChange={e => setProductForm({ ...productForm, description: e.target.value })} />
                  <label className="admin-checkbox"><input type="checkbox" checked={productForm.available} onChange={e => setProductForm({ ...productForm, available: e.target.checked })} /> Available</label>
                </div>
                <div className="form-actions">
                  <button className="btn-primary" onClick={saveProduct}>💾 Save</button>
                  <button className="btn-secondary" onClick={() => setShowProductForm(false)}>Cancel</button>
                </div>
              </div>
            )}

            {loading ? <div className="admin-loading">Loading...</div> : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {products.map(p => (
                      <tr key={p.id}>
                        <td>{p.image ? <img src={p.image} alt={p.name} className="product-thumb" /> : '—'}</td>
                        <td>{p.name}</td>
                        <td><span className={`badge badge-${p.category}`}>{p.category}</span></td>
                        <td>₹{p.price}</td>
                        <td>{p.stock}</td>
                        <td><span className={`badge ${p.available ? 'badge-green' : 'badge-red'}`}>{p.available ? 'Active' : 'Hidden'}</span></td>
                        <td>
                          <button className="icon-btn edit" onClick={() => editProduct(p)}>✏️</button>
                          <button className="icon-btn del" onClick={() => deleteProduct(p.id)}>🗑️</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Orders */}
        {activeTab === 'orders' && (
          <div className="admin-content">
            {loading ? <div className="admin-loading">Loading...</div> : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>ID</th><th>Customer</th><th>Amount</th><th>Status</th><th>Date</th><th>Update Status</th></tr></thead>
                  <tbody>
                    {orders.map(o => (
                      <tr key={o.id}>
                        <td>#{o.id}</td>
                        <td>{o.user?.name}<br /><small>{o.user?.email}</small></td>
                        <td>₹{o.totalAmount}</td>
                        <td><span className={`badge badge-status-${o.status.toLowerCase()}`}>{o.status}</span></td>
                        <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                        <td>
                          <select className="admin-select" value={o.status} onChange={e => updateOrderStatus(o.id, e.target.value)}>
                            {['PENDING','PAID','SHIPPED','DELIVERED','CANCELLED'].map(s => <option key={s}>{s}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Users */}
        {activeTab === 'users' && (
          <div className="admin-content">
            {loading ? <div className="admin-loading">Loading...</div> : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Verified</th><th>Joined</th><th>Action</th></tr></thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id}>
                        <td>#{u.id}</td>
                        <td>{u.name}</td>
                        <td>{u.email}</td>
                        <td><span className={`badge ${u.role === 'ADMIN' ? 'badge-purple' : 'badge-blue'}`}>{u.role}</span></td>
                        <td><span className={`badge ${u.verified ? 'badge-green' : 'badge-red'}`}>{u.verified ? '✓' : '✗'}</span></td>
                        <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td>{u.role !== 'ADMIN' && <button className="icon-btn del" onClick={() => deleteUser(u.id)}>🗑️</button>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
