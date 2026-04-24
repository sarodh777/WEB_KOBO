import React from 'react';
import './App.css';
import Navbar from './Components/Navbar/Navbar';
import Footer from './Components/Footer/Footer';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Shop from './Pages/Shop';
import ShopCategory from './Pages/ShopCategory';
import Product from './Pages/Product';
import LoginSignup from './Pages/LoginSignup';
import OTPVerification from './Pages/OTPVerification';
import Cart from './Pages/Cart';
import Checkout from './Pages/Checkout';
import Orders from './Pages/Orders';
import AdminPanel from './Pages/AdminPanel';
import men_banner from './Components/Assets/banner_mens.png';
import women_banner from './Components/Assets/banner_women.png';
import kids_banner from './Components/Assets/banner_kids.png';

function App() {
  return (
    <div>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path='/'           element={<Shop />} />
          <Route path='/mens'       element={<ShopCategory banner={men_banner}   category="men" />} />
          <Route path='/women'      element={<ShopCategory banner={women_banner} category="women" />} />
          <Route path='/kids'       element={<ShopCategory banner={kids_banner}  category="kid" />} />
          <Route path='/product/:productId' element={<Product />} />
          <Route path='/cart'       element={<Cart />} />
          <Route path='/checkout'   element={<Checkout />} />
          <Route path='/orders'     element={<Orders />} />
          <Route path='/login'      element={<LoginSignup />} />
          <Route path='/verify-otp' element={<OTPVerification />} />
          <Route path='/admin'      element={<AdminPanel />} />
        </Routes>
        <Footer />
      </BrowserRouter>
    </div>
  );
}

export default App;
