# InvoiceZA

A full-stack invoicing and payment tracking system built for South African SMMEs.

![React](https://img.shields.io/badge/React-18-61dafb?style=flat&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat&logo=node.js)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479a1?style=flat&logo=mysql)
![JWT](https://img.shields.io/badge/Auth-JWT-orange?style=flat)

---

## Overview

InvoiceZA is a SMME-focused invoicing platform that allows small South African businesses to create invoices, track payments, manage clients, generate quotes, and produce SARS-ready tax reports — all from a single dashboard.

Built as a full-stack portfolio project by **Lungile Sibitani**.

---

## Features

### SMME Dashboard
- Secure registration and login with JWT authentication
- Revenue overview with bar chart (last 6 months)
- Stats cards: total invoices, paid, unpaid, overdue

### Invoices
- Create, edit, and delete invoices with auto-numbering (INV-YYYYMM-XXXX)
- VAT 15% automatically calculated
- Filter by All / Paid / Unpaid / Overdue
- Preview invoice before downloading
- Download invoice as PDF (with business logo)
- Email invoice directly to client via Gmail SMTP
- Export all invoices to Excel
- Mark invoice as paid with one click

### Quotes
- Create quotes with auto-numbering (QTE-YYYYMM-XXXX)
- Accept or decline quotes
- Convert accepted quote to invoice with one click
- Expiry date tracking

### Clients
- Full client CRUD (create, read, update, delete)
- Client portal — clients register and log in to view their own invoices
- Clients can download their invoice PDFs from the portal

### SARS Tax Report
- VAT summary for the current SA tax year (March to February)
- Custom date range filter
- VAT201 return periods (2-monthly breakdown)
- Monthly revenue breakdown
- Revenue by client with percentage paid
- Export to PDF and Excel for accountant or SARS submission

### Notifications
- Real-time notification bell with unread count
- Alerts for: quote created, quote converted, invoice created
- Mark individual or all notifications as read
- Auto-polls every 30 seconds

### Theme
- Toggle between dark and light mode
- Smooth transitions across the entire UI

### Business Profile
- Set business name, address, VAT number
- Upload business logo (used on PDF invoices)

---

## Tech Stack

| Layer     | Technology                          |
|-----------|--------------------------------------|
| Frontend  | React 18, React Router, Axios        |
| Styling   | Inline styles with theme system      |
| Charts    | Recharts                             |
| PDF       | jsPDF + jspdf-autotable              |
| Excel     | SheetJS (xlsx)                       |
| Backend   | Node.js, Express.js                  |
| Database  | MySQL 8.0                            |
| Auth      | JWT + bcryptjs                       |
| Email     | Nodemailer (Gmail SMTP)              |

---

## Database Schema

```
users           — SMME accounts
clients         — Clients belonging to each SMME
client_users    — Client portal accounts
invoices        — Invoices with VAT, status, due dates
invoice_items   — Line items per invoice
quotes          — Quotes with expiry and conversion tracking
quote_items     — Line items per quote
notifications   — In-app notification system
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- MySQL 8.0
- Gmail account (for email sending)

### Backend Setup

```bash
cd invoiceza-backend
npm install
```

Create a `.env` file:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=invoiceza
JWT_SECRET=your_jwt_secret
SMTP_USER=your_gmail@gmail.com
SMTP_PASS=your_app_password
NODE_ENV=development
```

Create the database:
```bash
mysql -u root -p < database.sql
```

Start the backend:
```bash
npm run dev
```

### Frontend Setup

```bash
cd invoiceza-frontend
npm install
npm start
```

The app runs at http://localhost:3000  
The API runs at http://localhost:5000

---

## Project Structure

```
invoiceza-backend/
├── config/db.js
├── middleware/auth.js
├── routes/
│   ├── auth.js
│   ├── clients.js
│   ├── invoices.js
│   ├── quotes.js
│   ├── email.js
│   ├── tax.js
│   ├── notifications.js
│   ├── clientAuth.js
│   └── clientInvoices.js
└── server.js

invoiceza-frontend/src/
├── context/
│   ├── AuthContext.js
│   └── ThemeContext.js
├── components/
│   ├── Layout.js
│   ├── NotificationBell.js
│   └── InvoicePreview.js
├── pages/
│   ├── Dashboard.js
│   ├── Invoices.js
│   ├── Quotes.js
│   ├── Clients.js
│   ├── Profile.js
│   ├── TaxReport.js
│   ├── Login.js
│   ├── Register.js
│   ├── ClientLogin.js
│   ├── ClientRegister.js
│   └── ClientDashboard.js
└── utils/
    ├── generatePDF.js
    └── exportExcel.js
```

---

## Author

**Lungile Sibitani**  
Full Stack Developer | National Diploma Computer Science (TUT)  
Email: Lungilehappiness8@gmail.com  
LinkedIn: https://linkedin.com/in/lungilehappiness-006a05244  
Portfolio: https://lungilesibitani.github.io

---

## License

This project is for portfolio and educational purposes.