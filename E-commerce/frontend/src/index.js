import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import ShopContextProvider from './Context/ShopContext';
import AuthProvider from './Context/AuthContext';

const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID || '';
const hasRealGoogleClientId =
  GOOGLE_CLIENT_ID.length > 0 && !GOOGLE_CLIENT_ID.startsWith('YOUR_');

const CoreApp = (
  <AuthProvider>
    <ShopContextProvider>
      <App />
    </ShopContextProvider>
  </AuthProvider>
);

const root = ReactDOM.createRoot(document.getElementById('root'));

if (hasRealGoogleClientId) {
  // Only wrap with GoogleOAuthProvider when a real client ID is configured.
  // @react-oauth/google 0.13.x is NOT compatible with React 19 — it will
  // crash silently and produce a blank page if loaded unconditionally.
  import('@react-oauth/google').then(({ GoogleOAuthProvider }) => {
    root.render(
      <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
        {CoreApp}
      </GoogleOAuthProvider>
    );
  });
} else {
  // No valid Google Client ID — render without Google OAuth wrapper.
  root.render(CoreApp);
}