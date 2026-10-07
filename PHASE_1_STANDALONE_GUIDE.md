# 🚀 Standalone E-Commerce Catalog & Direct WhatsApp Platform
### (Phase 1 Complete Package - Handover & Setup Guide)

> **About this Project:**  
> This is a complete, production-ready, standalone **Catalog & Direct WhatsApp Ordering Platform** designed for wholesale manufacturers, B2B suppliers, and modern direct-to-consumer (D2C) brands.  
> When you copy this folder to another location for a client, follow this guide for instant setup, customization, and deployment.

---

## 🛠️ 1. Tech Stack Overview

| Layer | Technology | Key Details |
| :--- | :--- | :--- |
| **Frontend** | **Next.js (App Router)** | Pure JavaScript (`.js` & `.jsx` only, **no TypeScript**). Server-rendered on demand. |
| **Styling & Theme** | **Tailwind CSS + `theme.css`** | Centralized design tokens in `/frontend/styles/theme.css` for instant color/branding re-skinning. |
| **Backend** | **Node.js / Express** | REST API architecture, CORS enabled, Morgan logger, central error handlers. |
| **Database** | **MongoDB (Mongoose)** | Flexible schema supporting arbitrary attributes and dynamic variant matrices. |
| **Security** | **Bcrypt.js + JWT** | 12-round salted password hashing, 30-day JWT authentication tokens, route guards. |

---

## 🔐 2. Default Admin Credentials & Portal

* **Admin Portal URL:** `http://localhost:3000/admin` (Protected — automatically redirects unauthenticated users to `/admin/login`).
* **Admin Login URL:** `http://localhost:3000/admin/login`
* **Default Email:** `admin@store.com`
* **Default Password:** `Admin@12345`

*(Note: The client can change their password anytime directly from the **Security & Password** tab inside the Admin Dashboard).*

---

## 🌟 3. Key Features & How They Work

### A. Multi-Business Dynamic Attributes & Flexible Variants
You do **not** need to touch the database or backend code to support completely different industries:
* **Footwear & Shoes:** Custom sizes (e.g. `7, 8, 9, 10`) and colors (e.g. `Crimson Red, Stealth Black`).
* **Fashion Apparel:** Sizes (`S, M, L, XL`) and colors (`Sage Green, Charcoal Black`).
* **Fragrances & Attar:** Volume/Weight measurements (`50ml, 100ml`).
* **Automotive Accessories:** Mount types (`Air Vent Clip, Suction Dashboard`) and colors.

> When the customer clicks an option on the Product Details Page, the **price, MRP discount badge, SKU, and stock status** update instantly without reloading the page.

### B. Direct WhatsApp Order Engine (Pre-filled URL)
* Replaces complex cart/payment checkout with a frictionless 1-click **"Order via WhatsApp"** button.
* When clicked, WhatsApp automatically opens with a pre-filled message:
  ```text
  Hello! I would like to order this item:

  🛍️ Air Pulse Retro Sneaker
  📌 Selected Option: Size: 8, Color: Stealth Black
  💰 Price: ₹1499
  🔗 Product Link: http://localhost:3000/product/air-pulse-retro-sneaker

  Please let me know the availability and delivery details.
  ```

### C. Direct Call Helpline Integration
* A dedicated **"Call to Enquire"** button and header/footer helpline links trigger `tel:+91XXXXXXXXXX` directly for instant inquiries and wholesale quotations.

### D. Client-Facing Admin Sidebar Dashboard
Styled cleanly using `theme.css` and built specifically for non-technical merchants:
1. **Overview Dashboard:** Total live products, active categories, direct live store link.
2. **Products Catalog:** View all products, **Edit Product details/pricing/variants**, delete products, and **Add New Product** with dynamic attributes and variant pricing.
3. **Categories Manager:** Add new categories with cover image URLs, **Edit category names/images**, and delete old categories.
4. **Store Customization & Branding:**
   * Store Name, Store Logo image URL, and Tagline.
   * Homepage Hero Banner: Custom Headline, Subtitle, and Badge pill text.
   * Order Receiving: WhatsApp business number, Helpline phone, and Support email.
   * Footer Details: Physical store/warehouse address, "About Us" bio, and Social media links.
   * **Legal & Policy Editor:** Admin can write/paste custom **Privacy Policy** and **Terms & Conditions** text directly from the dashboard (leaving blank uses the built-in professional defaults).
5. **Security & Password:** Update the admin password with current password verification.
6. **Sign Out:** Securely terminates the session and redirects to `/admin/login`.

### E. Legal & Compliance Pages
* **`/privacy-policy`:** Transparent customer data policies, WhatsApp messaging consent, and data protection terms.
* **`/terms-and-conditions`:** Product specifications, WhatsApp order confirmation rules, delivery timelines, and exchange terms.
* Both pages are permanently linked in the website Footer for advertising and business compliance.

---

## 🚀 4. How to Run the Project (Step-by-Step)

### Step 1: Backend Setup
```bash
cd backend
npm install
```
Verify or configure `backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/ecommerce_db
CLIENT_URL=http://localhost:3000
JWT_SECRET=supersecretjwtkey_replace_in_production
```
Seed demo multi-category products and default admin account:
```bash
npm run seed
```
Start backend development server:
```bash
npm run dev
# Server runs at http://localhost:5000
```

---

### Step 2: Frontend Setup
```bash
cd frontend
npm install
```
Verify `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```
Start frontend development server:
```bash
npm run dev
# Website runs at http://localhost:3000
```

---

## 🎨 5. How to Change Colors & Re-Theme (White-Labeling)

To match a new client's brand color, open **`frontend/styles/theme.css`**:
```css
:root {
  /* Change brand primary to any hex code */
  --theme-primary: #2563eb;         /* Main Brand Color */
  --theme-primary-hover: #1d4ed8;
  
  --theme-whatsapp: #25d366;        /* WhatsApp Button */
  --theme-call: #0284c7;            /* Call Button */
}
```
All buttons, badges, links, and sidebar highlights across the store update automatically!

---

## 📁 6. Folder Architecture Summary

```text
ecommerce/
├── backend/
│   ├── config/db.js                  # MongoDB Connection
│   ├── models/
│   │   ├── Admin.js                  # Encrypted Admin Model (Bcrypt + JWT)
│   │   ├── Category.js               # Category Model
│   │   ├── Product.js                # Multi-Business Dynamic Product & Variant Model
│   │   └── StoreSettings.js          # Client Store Branding & Contact Settings
│   ├── controllers/
│   │   ├── adminAuthController.js    # Login, Profile, Password Update
│   │   ├── categoryController.js     # CRUD Categories
│   │   ├── productController.js      # Filtered & Searchable Products
│   │   └── storeSettingsController.js# Public & Admin Settings
│   ├── middlewares/
│   │   ├── authMiddleware.js         # JWT Token Verification Guard
│   │   └── errorMiddleware.js        # 404 & Central Error Handling
│   ├── routes/                       # Express Endpoints
│   ├── seeder.js                     # Realistic Multi-Category Seed Script
│   └── server.js                     # Express Server Entrypoint
│
└── frontend/
    ├── app/
    │   ├── admin/                    # Merchant Admin Dashboard (Sidebar Layout)
    │   │   ├── login/page.js         # Secure Admin Login Screen
    │   │   └── page.js               # Products, Categories, Branding & Security Tabs
    │   ├── products/page.js          # Product Listing & Filtering Page
    │   ├── product/[slug]/page.js    # Product Details & Dynamic Variant Selector
    │   ├── privacy-policy/page.js    # Legal Privacy Policy Page
    │   ├── terms-and-conditions/     # Legal Terms & Conditions Page
    │   ├── layout.js                 # Global Layout (Navbar + Dynamic Settings + Footer)
    │   └── page.js                   # Homepage (Hero, Categories, Highlights)
    ├── components/
    │   ├── Navbar.jsx                # Responsive Navigation with Custom Logo
    │   ├── Footer.jsx                # Footer with Dynamic Address & Legal Links
    │   ├── ProductCard.jsx           # Card with WhatsApp Quick Action & Variant Preview
    │   ├── CategoryCard.jsx          # Category Card with Image Hover Effects
    │   ├── VariantSelector.jsx       # Dynamic Variant Matching Engine
    │   ├── WhatsAppOrderButton.jsx   # Pre-filled WhatsApp Link Generator
    │   └── CallButton.jsx            # Direct Telephone Dialer
    ├── lib/api.js                    # Fetch Client for Backend APIs
    └── styles/theme.css              # Central Theme Tokens & Design Variables
```
