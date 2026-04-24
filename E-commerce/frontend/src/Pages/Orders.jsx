import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../Context/AuthContext';
import './CSS/Orders.css';

const API = 'http://localhost:8080/api';

const STATUS_COLORS = {
  PENDING:   { bg: 'rgba(234,179,8,0.12)',  color: '#facc15' },
  PAID:      { bg: 'rgba(34,197,94,0.12)',  color: '#4ade80' },
  SHIPPED:   { bg: 'rgba(59,130,246,0.12)', color: '#60a5fa' },
  DELIVERED: { bg: 'rgba(167,139,250,0.12)',color: '#a78bfa' },
  CANCELLED: { bg: 'rgba(239,68,68,0.12)',  color: '#f87171' },
};

export default function Orders() {
  const { token, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetch(`${API}/orders/my`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(data => { setOrders(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [token, user, navigate]);

  if (loading) return <div className="orders-loading"><div className="spinner" /><p>Loading orders...</p></div>;

  if (orders.length === 0) return (
    <div className="orders-empty">
      <div className="empty-icon">🛍️</div>
      <h2>No orders yet</h2>
      <p>Your order history will appear here.</p>
      <button className="orders-shop-btn" onClick={() => navigate('/')}>Start Shopping</button>
    </div>
  );

  return (
    <div className="orders-root">
      <div className="orders-header">
        <h1>My Orders</h1>
        <span className="orders-count">{orders.length} order{orders.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="orders-list">
        {orders.map(order => {
          const style = STATUS_COLORS[order.status] || {};
          const isOpen = expanded === order.id;
          return (
            <div key={order.id} className={`order-card ${isOpen ? 'open' : ''}`}>
              <div className="order-card-header" onClick={() => setExpanded(isOpen ? null : order.id)}>
                <div className="order-meta">
                  <span className="order-id">Order #{order.id}</span>
                  <span className="order-date">{new Date(order.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}</span>
                </div>
                <div className="order-right">
                  <span className="order-amount">₹{parseFloat(order.totalAmount).toLocaleString('en-IN')}</span>
                  <span className="order-status-badge" style={{ background: style.bg, color: style.color }}>
                    {order.status}
                  </span>
                  <span className="order-chevron">{isOpen ? '▲' : '▼'}</span>
                </div>
              </div>

              {isOpen && (
                <div className="order-details">
                  {/* Items */}
                  <div className="order-items-grid">
                    {(order.items || []).map(item => (
                      <div key={item.id} className="order-item">
                        {item.productImage && <img src={item.productImage} alt={item.productName} className="order-item-img" />}
                        <div className="order-item-info">
                          <p className="item-name">{item.productName}</p>
                          <p className="item-qty">Qty: {item.quantity}</p>
                        </div>
                        <span className="item-price">₹{parseFloat(item.price).toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>

                  {/* Shipping */}
                  <div className="order-shipping">
                    <h4>🚚 Delivery Address</h4>
                    <p>{order.address}, {order.city} - {order.pincode}</p>
                    <p>📞 {order.phone}</p>
                  </div>

                  {/* Totals */}
                  <div className="order-totals">
                    <div className="total-row"><span>Subtotal</span><span>₹{parseFloat(order.totalAmount).toLocaleString('en-IN')}</span></div>
                    <div className="total-row"><span>Shipping</span><span className="free-tag">FREE</span></div>
                    <div className="total-row grand"><span>Total</span><span>₹{parseFloat(order.totalAmount).toLocaleString('en-IN')}</span></div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
