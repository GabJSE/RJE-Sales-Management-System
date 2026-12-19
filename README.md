# RJE Sales Management System

A TikTok Shop orders, listings, capital-cost, and settlement management application developed for **RJE Motorparts & Accessories**, a motorcycle parts and accessories business in the Philippines.

The system is designed to simplify daily business operations by centralizing product management, sales transactions, inventory monitoring, financial calculations, reporting, and data management.

---

## Project Overview

The RJE Sales Management System replaces manual spreadsheet-based tracking with a centralized web application.

It enables the business to monitor sales performance, calculate profit, manage motorcycle parts inventory, and maintain organized transaction records.

TikTok supplies multi-product order and settlement records. Legacy manual sales forms, inventory mutations, APIs and reports have been retired; historical database records are preserved.

## Features

### 1. TikTok Product Listings and Capital Costs

* Synchronize TikTok listings, variants, images, prices, and informational stock.
* Manage variant capital cost history and historical order-cost snapshots.
* Review reconciled product profitability where attribution is supported.

### 2. TikTok Orders

* Synchronize orders and inspect product quantities and fulfillment status.
* Preserve historical capital costs; order activity is separate from settlement income.

### 3. Settlements & Profit

* Import actual TikTok finance statements, signed deductions, and adjustments.
* Calculate confirmed settlement profit as actual settlement minus historical capital.
* Keep missing costs and ambiguous allocations unconfirmed.
* Track background sync jobs, retries, and full refreshes.

### 4. Dashboard

* TikTok-only settlement revenue, confirmed profit and matching-population margin.
* TikTok order counts, marketplace stock health, and settlement trends.
* No combined physical-store or manual-sales totals.

### 5. Reports and Analytics

* Filter PHP settlement statements by Manila business dates.
* View daily settlements, reconciliation coverage, and confirmed profit.
* Export TikTok settlements to CSV.

### 6. Authentication and User Management

* Secure login.
* JWT-based authentication.
* Password hashing.
* Role-based access control.
* User account management.

### 7. Business Settings

* Business configuration.
* Currency and display preferences.
* Default business settings.
* User profile management.

### 8. Data Export and Backup

* Export TikTok settlement statements.
* Database backup functionality.
* Backup history and management.

---

## Technology Stack

| Component         | Technology           |
| ----------------- | -------------------- |
| Frontend          | React                |
| Build Tool        | Vite                 |
| Backend           | Node.js              |
| API Framework     | Express.js           |
| Database          | MongoDB Atlas        |
| ODM               | Mongoose             |
| Authentication    | JSON Web Token (JWT) |
| Password Security | bcryptjs             |
| API Communication | REST API             |
| Version Control   | Git and GitHub       |

---

## Project Structure

```text
RJE-Sales-Management-System/
│
└── sales-system/
    │
    ├── backend/
    │   ├── config/
    │   ├── controllers/
    │   ├── middleware/
    │   ├── models/
    │   ├── routes/
    │   ├── scripts/
    │   ├── package.json
    │   └── server.js
    │
    ├── frontend/
    │   ├── public/
    │   ├── src/
    │   │   ├── components/
    │   │   ├── context/
    │   │   ├── pages/
    │   │   ├── services/
    │   │   ├── App.jsx
    │   │   ├── main.jsx
    │   │   └── styles.css
    │   ├── package.json
    │   └── vite.config.js
    │
    └── README.md
```

---

## System Requirements

Before installing, ensure that the following are available:

* Node.js and npm
* MongoDB Atlas account
* Git
* Modern web browser
* Code editor such as Visual Studio Code

---

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/GabJSE/RJE-Sales-Management-System.git
```

Navigate to the project directory:

```bash
cd RJE-Sales-Management-System/sales-system
```

### 2. Backend Installation

Navigate to the backend folder:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the backend directory.

```env
PORT=5000

MONGODB_URI=your_mongodb_atlas_connection_string

JWT_SECRET=your_long_random_secret

JWT_EXPIRES_IN=1d
```

Replace the placeholder values with your actual configuration.

**Important:** Never upload your actual `.env` file, database credentials, or JWT secret to GitHub.

### TikTok Shop OAuth configuration

Phase 1 adds the server-side TikTok Shop authorization flow. Add these values to the
local `sales-system/backend/.env` file; keep the App Secret and encryption key private:

```env
TIKTOK_APP_KEY=your_tiktok_app_key
TIKTOK_SERVICE_ID=7702024011884611348
TIKTOK_APP_SECRET=your_tiktok_app_secret
TIKTOK_REDIRECT_URI=https://your-ngrok-host/api/tiktok/callback
TIKTOK_FRONTEND_REDIRECT_URI=http://localhost:5173/settings/tiktok
TIKTOK_TOKEN_ENCRYPTION_KEY=base64-encoded-32-byte-key
TIKTOK_AUTHORIZATION_URL=https://services.tiktokshop.com/open/authorize
TIKTOK_TOKEN_BASE_URL=https://auth.tiktok-shops.com
TIKTOK_API_BASE_URL=https://open-api.tiktokglobalshop.com
```

Generate `TIKTOK_TOKEN_ENCRYPTION_KEY` with a cryptographically secure random
32-byte value, for example:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

The backend stores only encrypted TikTok access and refresh tokens. The browser
receives connection status but never receives either token or the App Secret.
The OAuth callback is public because TikTok calls it directly; authorization,
status, and disconnect management routes remain protected by the existing JWT
middleware.

### 4. Start the Backend

```bash
npm run dev
```

The backend should run at:

```text
http://localhost:5000
```

### 5. Frontend Installation

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

### 6. Start the Frontend

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:5173
```

### Quick Start on Windows

After installing the backend and frontend dependencies, double-click
`start-rje-system.bat` in the project root. The script starts both development
servers in separate terminal windows and opens the application at
`http://localhost:5173`.

### Mobile and LAN access

The Vite development server listens on the local network. Connect the phone and
computer to the same Wi-Fi network, start the backend and frontend, then open
the computer's LAN address with port `5173` on the phone, for example:

```text
http://192.168.1.74:5173
```

Allow Node.js through Windows Firewall on private networks if the page cannot be
opened. The phone must not use a guest Wi-Fi network that isolates devices.

### Environment variables

Frontend variables are read from `frontend/.env`:

```env
# Leave empty when the frontend and backend share the same origin or when Vite
# proxies /api during local development.
VITE_API_BASE_URL=
VITE_DEV_API_PROXY=http://localhost:5000
VITE_PORT=5173
```

For Vercel Services, leave `VITE_API_BASE_URL` empty so browser API requests use the deployment domain. Other hosting arrangements can set it to an HTTPS backend URL. Do not put MongoDB credentials, JWT secrets, or
other backend secrets in frontend variables.

Backend variables are documented in `backend/.env.example`:

```env
PORT=5000
HOST=0.0.0.0
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/sales_system
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=1h
CORS_ORIGINS=https://sales.example.com
```

`CORS_ORIGINS` accepts a comma-separated list of exact frontend origins. Use
HTTPS origins in production and never commit a real `.env` file.

---

## Business Calculation Logic

Financial totals use signed integer minor units and actual TikTok settlement amounts.

| Metric | Definition |
| --- | --- |
| Settlement revenue | TikTok statement revenue, including reported discounts/refunds |
| Net settlement | Actual TikTok statement settlement amount |
| Product capital | Applicable historical unit costs multiplied by settled quantities |
| Confirmed profit | Reconciled net settlement minus applicable historical capital |
| Confirmed margin | Confirmed profit / net settlement of the same reconciled statements |

Fees, taxes, shipping and adjustments already deducted in settlement are not deducted twice. Missing costs and ambiguous allocations remain unconfirmed. Order activity is not realized settlement profit. External expenses and bank-payout verification are outside this contribution-profit calculation.

Historical snapshots and retired manual records remain stored. No collection deletion or destructive migration is required.

---

## Database

The application uses **MongoDB Atlas** as its cloud database.

Database records include:

* TikTok orders, listings and variant capital-cost history
* TikTok settlements, finance transactions and earnings
* TikTok integration and synchronization metadata
* Archived products, sales and inventory movements (preserved historical data)
* User Accounts
* System Settings
* Backup Logs

Ensure that your MongoDB Atlas network access and database user permissions are configured correctly.

## Online deployment

The Vercel configuration at the repository root defines `frontend` (Vite), `backend` (Express), and an internal `sync-worker` daemon in Singapore. Select the repository root as the Vercel project Root Directory. Both public services use the same domain with `/api` routed to Express. See [the Vercel deployment guide](docs/VERCEL-DEPLOYMENT.md) for environment variables, local `vercel dev --local` checks, worker setup, and release gates.

For an alternative self-managed deployment:

1. Create a MongoDB Atlas database user with only the permissions required by
   this application. Add the backend host's outbound IP address to Atlas
   Network Access; do not expose MongoDB directly to the browser.
2. Deploy `sales-system/backend` to a Node.js service. Set the backend
   variables from `backend/.env.example`, use a long random `JWT_SECRET`, and
   run `npm start`.
3. Deploy `sales-system/frontend` to a static hosting service. Set
   `VITE_API_BASE_URL` to the backend's HTTPS URL before running `npm run build`,
   then publish the `dist` directory.
4. Set the backend `CORS_ORIGINS` to the exact deployed frontend origin,
   including the scheme and port when applicable.
5. Configure HTTPS on both services. The PWA service worker is registered only
   in production and caches the application shell, not authenticated API
   responses or transaction data. The app does not claim offline sales support.

For single-origin hosting, a reverse proxy may serve the frontend and forward
`/api` to the backend. In that setup, leave `VITE_API_BASE_URL` empty and set
`CORS_ORIGINS` to the public frontend origin.

---

## Development Status

**Current Stage:** Development, Testing, and Optimization

The system is being developed and validated through the following phases:

* TikTok Product Listings and Capital Costs
* TikTok Shop Orders and Settlement Synchronization
* Reports
* Dashboard
* TikTok Marketplace Stock Monitoring
* Authentication and User Management
* Business Settings
* Data Export and Backup
* Testing and Optimization
* Deployment

---

## Security

* Passwords are hashed before storage.
* JWT is used for authentication.
* Protected routes enforce access permissions.
* Environment variables store sensitive configuration.
* Backend validation is used for business operations.

---

## Future Improvements

Potential future enhancements include:

* Production deployment.
* Multi-device access.
* Advanced sales analytics.
* Improved bulk import and export.
* Automated backup scheduling.
* Enhanced transaction management.

---

## Developer

**Project:** RJE Sales Management System

**Business:** RJE Motorparts & Accessories

**Location:** Bugallon, Pangasinan, Philippines

**Developer:** Gabriel Jose S. Esperanza

---

## License

This project is currently maintained as a private business application.

All rights reserved unless otherwise specified.
