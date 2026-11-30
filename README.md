<div align="center">

# 🧾 GST Demo Portal

**A full-scale GST portal simulator for hands-on taxation training: registration, returns, IMS, payments and ledgers, all end to end.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-169.58.11.139-2570B0?style=for-the-badge&logo=googlechrome&logoColor=white)](http://169.58.11.139/)

![Java](https://img.shields.io/badge/Java_25-ED8B00?style=flat-square&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot_4.1-6DB33F?style=flat-square&logo=springboot&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=flat-square&logo=leaflet&logoColor=white)

</div>

---

## 📖 Overview

The **GST Demo Portal** recreates the look and workflow of India's Goods & Services Tax portal so accounting and taxation trainees can practise real compliance tasks without touching live government systems. Trainees register a business, file GSTR-1 / GSTR-3B, act on inward invoices in IMS, generate challans, pay through a simulated net-banking gateway, and see every ledger update in real time.

It is one of the three practice portals (GST · Income Tax · E-Way Bill) in the **[Stepway Trainings](https://github.com/lohith895/Stepway_trainings)** suite. Students sign in through the main Stepway portal, which verifies their access before they enter the demo.

> ⚠️ **Educational simulator only.** This project is not affiliated with GSTN or the Government of India. No real filings or payments are made.

---

## ✨ Features

| Module | What trainees can do |
|---|---|
| **Registration** | Multi-step registration wizard, multi-state registration, TRN generation, core and non-core amendments, filing clarifications, application tracking, downloadable registration certificate with QR code |
| **Returns: GSTR-1 / IFF** | Add B2B, B2CL, B2CS, export, CDNR/CDNUR, advance tax/adjustment, ECO-TCS and Sec 9(5) entries; consolidated summary; offline download |
| **Returns: GSTR-2A / 2B** | Supplier-wise B2B view; all **24 statutory GSTR-2B tables** (B2B, ISD, IMPG, ECO, ITC reversed/rejected…) with a drill-down table selector |
| **Returns: GSTR-3B** | Table 3.1, 3.1.1, 3.2, 4, 5 and 5.1 details, auto-populated tax liability, offline upload, filing and view filed returns |
| **IMS (Invoice Management System)** | Accept / reject / keep-pending inward invoices individually or in bulk, GSTR-2B reconciliation, audit trail, complete 3B filing |
| **Annual Return** | Annual return module |
| **Payments** | Create challan (PMT-06) with major/minor tax heads, 14-digit CPIN, **simulated multi-bank net-banking gateway** (login → account → OTP → CIN/BRN), paid-challan receipt as PDF |
| **Electronic Ledgers** | Cash ledger, credit ledger and liability register, updated live after payments and filings |
| **Public Services** | Search taxpayer, search HSN/SAC, verify RFN, notices with replies, GST statistics, news & updates, GST law, interactive India map |
| **Other** | E-Invoice and E-Way Bill pages, email OTP login, numeric captcha, session timeout, pre-seeded demo taxpayers with 6 months of filing history |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    U[Trainee] -->|Sign in| SW[Stepway main portal]
    SW -->|Verified access| FE[React + Vite frontend]
    FE -->|REST /api| BE[Spring Boot 4 backend]
    BE --> DB[(MongoDB<br/>gst_demo_portal)]
    BE -->|OTP mail| SMTP[Gmail SMTP]
    BE -->|Verify student| SWAPI[Stepway API]
    FE -->|Net banking| BANK[Simulated bank gateway]
    BANK -->|CIN / BRN| BE
```

### Backend API (Spring Boot)

| Base path | Responsibility |
|---|---|
| `/api/services` | States & districts, HSN search, RFN verification, notices, registration/TRN, application tracking, amendments, statistics |
| `/api/returns` | GSTR-1 sections (B2B, B2CL, B2CS, EXP…), GSTR-2B tables, GSTR-3B, educational data seeding |
| `/api/ims` | Inward invoices, single and bulk actions, summary, 2B reconciliation, audit logs, 3B completion |
| `/api/payments` | Gateway config, challan create/fetch, payment initiate/verify/webhook, transactions and logs |
| `/api/ledgers/{gstin}` | Cash, credit and liability ledgers |
| `/api/otp` | Email OTP send / verify |
| `/api/student-access` | Verifies the student session against the main Stepway portal |

---

## 📁 Project Structure

```
gst_demo_portal/
├── backend/                     # Spring Boot 4.1 · Java 25 · Maven
│   └── src/main/java/com/gst/portal/
│       ├── controllers/         # Returns, IMS, Payments, Ledgers, OTP, Public services
│       ├── services/            # Tax calculation, returns, IMS, payment gateway, data seeder
│       ├── models/              # Taxpayer, Invoice, ReturnFiling, Challan, Ledger, …
│       ├── repositories/        # Spring Data MongoDB repositories
│       └── config/              # CORS
├── frontend/                    # React 19 · Vite
│   └── src/components/
│       ├── registration/  returns/  payments/  ledgers/
│       ├── services/  search/  dashboard/  einvoice/
│       └── demo-bank/  news/  law/  downloads/  common/
├── start.sh                     # One-command local startup
├── implementation.md            # Net-banking payment design
├── status.md                    # Feature status log
└── Stepway_Deployment_Architecture_Runbook.pdf
```

---

## 🚀 Getting Started

### Prerequisites
- **Java 25** and **Maven**
- **Node.js 20+** and npm
- **MongoDB** running on `localhost:27017`

### Option 1: One command (macOS / Homebrew)

```bash
./start.sh
```

This checks MongoDB, frees ports 8080 and 5173, then starts the backend and frontend together.

### Option 2: Manual

```bash
# Backend: http://localhost:8080
cd backend
mvn spring-boot:run

# Frontend: http://localhost:5173
cd frontend
npm install
npm run dev
```

### Environment variables (backend)

| Variable | Purpose |
|---|---|
| `GMAIL_USERNAME`, `GMAIL_APP_PASSWORD` | SMTP account used to send login OTPs |
| `MAIN_PORTAL_API_URL` | Stepway main portal API used to verify student access (default `http://localhost:8081/api`) |
| `PAYMENT_GATEWAY_MODE` | `SIMULATED` (default) or a real gateway mode |
| `PAYMENT_GATEWAY_API_URL`, `PAYMENT_GATEWAY_MERCHANT_ID`, `PAYMENT_GATEWAY_MERCHANT_KEY`, `PAYMENT_GATEWAY_SHA_SECRET`, `PAYMENT_GATEWAY_SHA_ALGO`, `PAYMENT_GATEWAY_CALLBACK_URL` | Optional real gateway settings |

Demo taxpayers and filing history are seeded automatically on first start.

---

## 🛠️ Tech Stack

- **Backend:** Java 25, Spring Boot 4.1 (Web MVC, Data MongoDB, Mail, RestClient), Lombok, Maven
- **Frontend:** React 19, Vite, Leaflet (interactive map), jsPDF / html2pdf / html2canvas (receipts and certificates), Lucide icons, Oxlint
- **Database:** MongoDB
- **Deployment:** Linux VPS with Nginx reverse proxy, alongside the Stepway, Income Tax and E-Way Bill portals

---

## 👨‍💻 Author

**Appala Lohith Venkata Guptha**, Software Engineer
[Portfolio](https://alohith-portfolio.vercel.app/) · [GitHub](https://github.com/lohith895)
