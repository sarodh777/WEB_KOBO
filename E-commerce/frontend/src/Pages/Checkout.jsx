import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShopContext } from '../Context/ShopContext';
import { AuthContext } from '../Context/AuthContext';
import './CSS/Checkout.css';

const API = 'http://localhost:8080/api';

export default function Checkout() {
  const { cartItems, getTotalCartAmount, clearCart, all_product } = useContext(ShopContext);
  const { token, currentUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1=address, 2=payment, 3=success
  const [address, setAddress] = useState({ address: '', city: '', pincode: '', phone: '' });
  const [payMethod, setPayMethod] = useState('CARD');
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '' });
  const [upi, setUpi] = useState('');
  const [processing, setProcessing] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [txnId, setTxnId] = useState('');
  const [error, setError] = useState('');

  const total = getTotalCartAmount ? getTotalCartAmount() : 0;

  // Build cart items summary for display
  const cartSummaryItems = all_product
    ? all_product.filter(p => cartItems[p.id] > 0).map(p => ({
        ...p, qty: cartItems[p.id]
      }))
    : [];

  const placeOrder = async () => {
    if (!currentUser) { navigate('/login'); return; }
    setProcessing(true);
    setError('');
    try {
      // Build items map: productId -> quantity
      const items = {};
      Object.entries(cartItems || {}).forEach(([id, qty]) => {
        if (qty > 0) items[id] = qty;
      });

      const orderRes = await fetch(`${API}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ items, ...address }),
      });

      if (!orderRes.ok) {
        const err = await orderRes.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to place order');
      }
      const order = await orderRes.json();
      setOrderId(order.id);

      // Process payment
      const payRes = await fetch(`${API}/payments/order/${order.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          method: payMethod,
          cardNumber: payMethod === 'CARD' ? card.number : null,
          cardExpiry: payMethod === 'CARD' ? card.expiry : null,
          cardCvv: payMethod === 'CARD' ? card.cvv : null,
          upiId: payMethod === 'UPI' ? upi : null,
        }),
      });

      const payment = await payRes.json();
      if (payment.status === 'SUCCESS') {
        setTxnId(payment.transactionId);
        if (clearCart) clearCart();
        setStep(3);
      } else {
        setError('Payment failed. Please check your details and try again.');
      }
    } catch (e) {
      setError(e.message || 'Something went wrong. Please try again.');
    }
    setProcessing(false);
  };

  return (
    <div className="checkout-root">
      {/* Progress bar */}
      <div className="checkout-progress">
        {['Delivery', 'Payment', 'Confirmation'].map((s, i) => (
          <div key={i} className={`progress-step ${step > i + 1 ? 'done' : step === i + 1 ? 'active' : ''}`}>
            <div className="step-circle">{step > i + 1 ? '✓' : i + 1}</div>
            <span>{s}</span>
          </div>
        ))}
      </div>

      <div className="checkout-body">
        {/* Left panel */}
        <div className="checkout-left">

          {/* Step 1: Address */}
          {step === 1 && (
            <div className="checkout-card">
              <h2>🏠 Delivery Address</h2>
              <div className="form-group">
                <label>Full Address</label>
                <input className="checkout-input" placeholder="House no, Street, Area"
                  value={address.address} onChange={e => setAddress({ ...address, address: e.target.value })} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>City</label>
                  <input className="checkout-input" placeholder="City"
                    value={address.city} onChange={e => setAddress({ ...address, city: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Pincode</label>
                  <input className="checkout-input" placeholder="Pincode"
                    value={address.pincode} onChange={e => setAddress({ ...address, pincode: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input className="checkout-input" placeholder="10-digit mobile number"
                  value={address.phone} onChange={e => setAddress({ ...address, phone: e.target.value })} />
              </div>
              <button className="checkout-btn"
                onClick={() => setStep(2)}
                disabled={!address.address || !address.city || !address.pincode || !address.phone}>
                Continue to Payment →
              </button>
            </div>
          )}

          {/* Step 2: Payment */}
          {step === 2 && (
            <div className="checkout-card">
              <h2>💳 Payment Method</h2>
              <div className="pay-methods">
                {[
                  { key: 'CARD', label: '💳 Credit / Debit Card' },
                  { key: 'UPI',  label: '📱 UPI Payment' },
                  { key: 'COD',  label: '🚚 Cash on Delivery' },
                ].map(m => (
                  <button key={m.key}
                    className={`pay-method-btn ${payMethod === m.key ? 'selected' : ''}`}
                    onClick={() => setPayMethod(m.key)}>
                    {m.label}
                  </button>
                ))}
              </div>

              {payMethod === 'CARD' && (
                <div className="card-form">
                  <div className="form-group">
                    <label>Card Number</label>
                    <input className="checkout-input" placeholder="1234 5678 9012 3456"
                      maxLength={19} value={card.number}
                      onChange={e => setCard({ ...card, number: e.target.value })} />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Expiry Date</label>
                      <input className="checkout-input" placeholder="MM/YY"
                        value={card.expiry} onChange={e => setCard({ ...card, expiry: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>CVV</label>
                      <input className="checkout-input" placeholder="•••" maxLength={4} type="password"
                        value={card.cvv} onChange={e => setCard({ ...card, cvv: e.target.value })} />
                    </div>
                  </div>
                </div>
              )}

              {payMethod === 'UPI' && (
                <div className="form-group">
                  <label>UPI ID</label>
                  <input className="checkout-input" placeholder="name@paytm / name@upi"
                    value={upi} onChange={e => setUpi(e.target.value)} />
                </div>
              )}

              {payMethod === 'COD' && (
                <div className="cod-note">
                  <p>💵 Pay <strong>₹{total}</strong> in cash when your order is delivered. No online payment required.</p>
                </div>
              )}

              {error && <div className="checkout-error">⚠️ {error}</div>}

              <div className="form-row" style={{ marginTop: '1.25rem' }}>
                <button className="checkout-btn secondary" onClick={() => setStep(1)}>← Back</button>
                <button className="checkout-btn" onClick={placeOrder} disabled={processing}>
                  {processing ? '⏳ Processing...' : `Pay ₹${total}`}
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Success */}
          {step === 3 && (
            <div className="checkout-card success-card">
              <div className="success-icon">🎉</div>
              <h2>Order Placed Successfully!</h2>
              <p>Order ID: <strong>#{orderId}</strong></p>
              {txnId && <p>Transaction ID: <strong>{txnId}</strong></p>}
              <p className="success-sub">A confirmation email will be sent shortly.</p>
              <button className="checkout-btn" style={{ marginBottom: '0.75rem' }} onClick={() => navigate('/')}>
                🛍️ Continue Shopping
              </button>
              <button className="checkout-btn secondary" onClick={() => navigate('/orders')}>
                📋 View My Orders
              </button>
            </div>
          )}
        </div>

        {/* Order Summary Sidebar */}
        {step !== 3 && (
          <div className="order-summary">
            <h3>🛒 Order Summary</h3>
            <div className="summary-items">
              {cartSummaryItems.map(p => (
                <div key={p.id} className="summary-product-row">
                  <span className="summary-product-name">{p.name} <span className="summary-qty">×{p.qty}</span></span>
                  <span>₹{p.new_price * p.qty}</span>
                </div>
              ))}
              <div className="summary-divider" />
              <div className="summary-row"><span>Subtotal</span><span>₹{total}</span></div>
              <div className="summary-row"><span>Shipping</span><span className="free">FREE</span></div>
              <div className="summary-row total"><span>Total</span><span>₹{total}</span></div>
            </div>
            <div className="secure-badge">🔒 100% Secure Checkout</div>
          </div>
        )}
      </div>
    </div>
  );
}
