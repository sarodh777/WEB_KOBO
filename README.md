# WEB_KOBO — ShopNow E-Commerce

A full-stack e-commerce platform built with **React** (frontend) and **Spring Boot** (backend), backed by **MySQL**.

## Features
- 🛍️ Product catalogue with Men / Women / Kids categories
- 🔐 JWT authentication + OTP email verification
- 🛒 Shopping cart + multi-step checkout
- 💳 Card / UPI / Cash on Delivery payments
- 📦 Order history with real-time status
- ⚡ Admin dashboard — product CRUD, order & user management

## Tech Stack
| Layer | Technology |
|---|---|
| Frontend | React 18, React Router, Context API |
| Backend | Spring Boot 3, Spring Security, JPA |
| Database | MySQL 8 |
| Auth | JWT + Gmail OTP |
| Deploy | Railway (backend + DB) |

## Running Locally

### Backend
```bash
cd E-commerce/backend
mvn spring-boot:run
```

### Frontend
```bash
cd E-commerce/frontend
npm install
npm start
```

## Admin Login
- Email: `admin@shopnow.com`
- Password: `admin123`
