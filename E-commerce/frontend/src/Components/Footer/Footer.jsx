import React from 'react'
import './Footer.css'
import footer_logo from '../Assets/logo_big.png' // Assumed path for the main logo
import instagram_icon from '../Assets/instagram_icon.png'
import pintester_icon from '../Assets/pintester_icon.png'
import whatsapp_icon from '../Assets/whatsapp_icon.png'

const Footer = () => {
    return (
        <div className='footer'>
            {/* 1. Logo Section */}
            <div className="footer-logo">
                <img src={footer_logo} alt="Shopper Logo" />
                <p>SHOPNOW</p>
            </div>

            {/* 2. Navigation Links */}
            <ul className="footer-links">
                <li>Company</li>
                <li>Products</li>
                <li>Offices</li>
                <li>About</li>
                <li>Contact</li>
            </ul>

            {/* 3. Social Media Icons */}
            <div className="footer-social-icon">
                <div className="footer-icons-container">
                    <img src={instagram_icon} alt="Instagram Icon" />
                </div>
                <div className="footer-icons-container">
                    <img src={pintester_icon} alt="Pinterest Icon" />
                </div>
                <div className="footer-icons-container">
                    <img src={whatsapp_icon} alt="WhatsApp Icon" />
                </div>
            </div>

            {/* 4. Copyright Section */}
            <div className="footer-copyright">
                <hr />
                <p>Copyright @ 2026 - All Right Reserved</p>
            </div>
        </div>
    )
}

export default Footer