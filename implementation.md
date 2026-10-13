# GST Portal Net Banking Payment Interface — Implementation Plan

This document details the complete end-to-end implementation architecture, user experience flow, state management, and technical specifications for the authentic **Net Banking Payment Interface** within the GST Demo Portal.

---

## 1. Executive Summary & Goal

To replicate the real-world Indian Goods and Services Tax (GST) payment experience, the portal will provide a comprehensive, multi-bank simulated **Net Banking Gateway**. When a taxpayer generates a tax challan (Form GST PMT-06) and chooses **Net Banking**, the portal transitions to an authentic bank-branded internet banking interface (such as State Bank of India, HDFC Bank, ICICI Bank, or Axis Bank) that executes:
1. Bank Login Authentication
2. Account Selection & Debit Confirmation
3. High-Security Transaction Password (OTP) 2FA Verification
4. Real-time Gateway Clearing & CIN/BRN Generation
5. Seamless Redirection back to the GST Portal displaying the official **Paid PMT-06 Challan Receipt**, updating the **Electronic Cash Ledger** and **Challan History**.

---

## 2. End-to-End Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Taxpayer as Taxpayer / User
    participant GSTP as GST Portal (PaymentsModule)
    participant BankSelect as Bank Selection Grid
    participant NetBank as Simulated Net Banking Gateway
    participant Backend as Backend API / Cash Ledger

    Taxpayer->>GSTP: Fill Major/Minor Tax Heads (CGST, SGST, IGST, Cess)
    Taxpayer->>GSTP: Select Payment Mode: E-Payment > Net Banking
    Taxpayer->>BankSelect: Pick Preferred Bank (SBI, HDFC, ICICI, Axis, etc.)
    Taxpayer->>GSTP: Click "GENERATE CHALLAN & PROCEED TO PAYMENT"
    GSTP->>Backend: Create Challan Record (generates 14-digit CPIN)
    GSTP->>NetBank: Transition to Bank Gateway with CPIN, Amount & Taxpayer details

    rect rgb(240, 245, 255)
        Note over NetBank: Step 1: Bank Login (User ID, Password, Captcha)
        Taxpayer->>NetBank: Authenticate credentials (or 1-click test fill)
    end
    
    rect rgb(240, 255, 240)
        Note over NetBank: Step 2: Account Selection & Payment Summary
        NetBank->>Taxpayer: Display Account No, Available Balance, GSTN Biller Details
        Taxpayer->>NetBank: Confirm Payment
    end

    rect rgb(255, 248, 240)
        Note over NetBank: Step 3: High Security Password (OTP)
        NetBank->>Taxpayer: Send 6-digit OTP to registered mobile number
        Taxpayer->>NetBank: Enter OTP & Click Submit
    end

    rect rgb(245, 240, 255)
        Note over NetBank: Step 4: Bank Clearing & Handshake
        NetBank->>Backend: Authorize payment, generate CIN & BRN
        Backend->>Backend: Credit Electronic Cash Ledger in real-time
        NetBank-->>GSTP: Auto-redirect back with Transaction Status
    end

    rect rgb(235, 255, 235)
        Note over GSTP: Step 5: Official GST PMT-06 Payment Receipt
        GSTP->>Taxpayer: Display PAID Receipt (CPIN, CIN, BRN, Download PDF, View Cash Ledger)
    end
```

---

## 3. Detailed Step-by-Step Flow

### Step 1: GST Portal — Challan Details & Net Banking Selection
- **File**: `frontend/src/components/payments/PaymentsModule.jsx`
- **Actions**:
  1. The user inputs tax liabilities across Major Heads (`CGST`, `SGST`, `IGST`, `CESS`) and Minor Heads (`Tax`, `Interest`, `Penalty`, `Fees`, `Others`).
  2. Under **Payment Modes**, the user clicks **E-Payment**.
  3. Under E-Payment, selects the **Net Banking** radio option.
  4. An authentic **Bank Selection Grid** appears:
     - **Popular Bank Badges**:
       - State Bank of India (`SBI`)
       - HDFC Bank (`HDFC`)
       - ICICI Bank (`ICICI`)
       - Axis Bank (`AXIS`)
       - Punjab National Bank (`PNB`)
       - Bank of Baroda (`BOB`)
       - Canara Bank (`CANARA`)
       - Kotak Mahindra Bank (`KOTAK`)
     - **All Other Banks Dropdown**: Searchable select input listing all 32+ RBI-authorized GST collection banks.
  5. Mandatory Terms & Conditions declaration checkbox:
     > *"I agree to the Terms & Conditions and authorize GSTN to debit my bank account for the stated tax liability."*
  6. Action Button: **GENERATE CHALLAN & PAY**.
  7. When clicked, a 14-digit CPIN (Common Portal Identification Number, e.g., `261048291048`) is generated, and the portal launches the bank gateway.

---

### Step 2: Simulated Net Banking Gateway (`NetBankingGateway.jsx`)

The Net Banking interface is a standalone, full-screen, bank-branded view tailored to the selected bank (e.g. SBI, HDFC, ICICI, Axis), ensuring complete visual authenticity.

#### Phase 2.1: Bank Login Screen
- **Bank Header**:
  - Official bank logo and color theme (e.g., SBI Navy Blue `#183884`, HDFC Blue `#004C8F` & Red `#ED1C24`, ICICI Orange `#F58220`).
  - Secure 256-Bit SSL Encryption padlock badge.
  - Retail & Corporate Internet Banking tag.
- **Transaction Overview Header**:
  - **Merchant / Biller**: *Goods and Services Tax Network (GSTN) / Govt of India*
  - **CPIN**: `2610XXXXXXXXXX`
  - **Payable Amount**: `₹ XX,XXX.00`
- **Authentication Form**:
  - **Username / Customer ID**: Input with virtual keyboard support.
  - **Login Password**: Masked input with show/hide toggle.
  - **Security Captcha**: Dynamic randomized alphanumeric captcha code with audio and reload buttons.
  - **1-Click Quick Demo Login Button**: Automatically populates valid demo credentials (`gst_taxpayer_corp` / `Secure@2026`) for rapid evaluation.
- **Buttons**: `LOGIN` and `CANCEL & RETURN TO GST PORTAL`.

#### Phase 2.2: Account Selection & Payment Confirmation
- **Account Summary Card**:
  - **Debiting Account**: `3892XXXX4019 - Current Account`
  - **Account Holder**: Taxpayer Legal Name / Trade Name (`BHUKYA NAVEEN KUMAR` / `NP ENGINEERING WORKS`)
  - **Available Balance**: `₹ 5,42,800.00`
  - **Branch / IFSC**: `SBIN0004021 - Commercial Branch`
- **Payment Breakdown Card**:
  - **Biller**: *GST Council - Government of India*
  - **CPIN**: `2610XXXXXXXXXX`
  - **Challan Amount**: `₹ XX,XXX.00`
  - **Service Charge**: `₹ 0.00 (Zero Surcharge on GST Payments)`
  - **Total Debited**: `₹ XX,XXX.00`
  - **Remarks**: *Settlement towards GST PMT-06 Liability*
- **Buttons**: `CONFIRM PAYMENT` and `BACK`.

#### Phase 2.3: High Security Password (OTP) Verification
- **2FA Prompt**:
  - *"A High Security Password (OTP) has been sent to your registered mobile number ending with ******9821."*
- **OTP Input**:
  - 6 individual digit input boxes with auto-focus progression.
  - **1-Click Auto-Fill Demo OTP**: A convenient banner displaying `Click here to auto-fill OTP: 739201`.
  - **Resend OTP Timer**: 30-second countdown with active resend capability.
- **Buttons**: `SUBMIT OTP & AUTHORIZE PAYMENT` and `CANCEL`.

#### Phase 2.4: Clearing & Gateway Handshake Animation
- **Processing Modal**:
  - *"Communicating securely with RBI and GSTN Clearing Gateway..."*
  - Authentic banking progress spinner and security tokens.
  - Bank Reference Number (**BRN**) generated (e.g., `BRN83910481`).
  - Challan Identification Number (**CIN**) generated (e.g., `SBIN261048291048121026`).
  - Countdown: *"Redirecting back to GST Portal in 3 seconds..."* with immediate manual redirect option.

---

### Step 3: Redirection & Official GST PMT-06 Payment Receipt
- **File**: `frontend/src/components/payments/PaymentsModule.jsx`
- Upon returning to the GST Portal, the taxpayer is presented with the official **Paid Challan Receipt View**:
  1. **Success Banner**:
     - *"Payment Successful! Amount has been credited to your Electronic Cash Ledger."*
  2. **Official Form GST PMT-06 Receipt Card**:
     - **GSTIN**: `36CBLPB4378Q1ZY`
     - **Taxpayer Name**: Trade Name & Legal Name
     - **CPIN (Common Portal Identification Number)**: `2610XXXXXXXXXX`
     - **CIN (Challan Identification Number)**: `SBIN2610XXXXXXXXXX`
     - **BRN (Bank Reference Number)**: `BRNXXXXXXXX`
     - **Payment Mode**: `Net Banking (State Bank of India)`
     - **Payment Date & Time**: Timestamp in `DD/MM/YYYY HH:mm:ss` format
     - **Status Badge**: `PAID` (Official GST Green Badge)
     - **Total Amount**: Formatted in Indian Rupees (`₹ XX,XXX`) and Indian Currency Words (`Rupees Only`).
     - **Major / Minor Heads Table**: Itemized CGST, SGST, IGST, and Cess breakdown.
  3. **Action Buttons**:
     - **DOWNLOAD CHALLAN RECEIPT (PDF)**: Triggers download of the signed PDF acknowledgement.
     - **VIEW CASH LEDGER**: Direct navigation to [ElectronicCashLedger.jsx](file:///Users/alv/Desktop/gst_demo_portal/frontend/src/components/ledgers/ElectronicCashLedger.jsx), where the newly deposited cash balance is immediately reflected in the ledger balance!
     - **CREATE ANOTHER CHALLAN**: Clears form to initiate a new challan.
     - **Challan History Updated**: Automatically appends the new entry into the **Challan History** tab with status `PAID` and clickable CPIN view.

---

## 4. Multi-Bank Visual Theming

The Net Banking Gateway dynamically adopts the visual identity of the selected bank:

| Bank | Primary Color | Secondary / Accent | Theme Characteristics |
| :--- | :--- | :--- | :--- |
| **State Bank of India (SBI)** | `#183884` (Deep Blue) | `#280071` / `#00A3E0` (Cyan) | Official OnlineSBI style, Keypad toggle, Security tips sidebar |
| **HDFC Bank** | `#004C8F` (HDFC Navy) | `#ED1C24` (HDFC Red) | Official NetBanking layout, Customer ID box, Virtual keyboard |
| **ICICI Bank** | `#9B2020` / `#F58220` (Orange) | `#053C6D` (Navy) | Corporate Orange bar, User ID / Password tabs |
| **Axis Bank** | `#97144D` (Burgundy) | `#FFFFFF` / `#1B365D` | Axis Corporate styling, Clean modern keypad |
| **Generic / Others** | `#1B3F73` (Govt Blue) | `#16A34A` (Green) | Standard RBI-authorized e-Pay gateway style |

---

## 5. Technical Architecture & File Structure

```
frontend/src/
├── components/
│   ├── payments/
│   │   ├── PaymentsModule.jsx       <-- Integrate Net Banking selection & PMT-06 Receipt view
│   │   ├── NetBankingGateway.jsx    <-- [NEW] Multi-step authentic Bank Net Banking Portal
│   │   └── ReasonForChallan.jsx     <-- Reason for Challan selection (existing)
│   └── ledgers/
│       └── ElectronicCashLedger.jsx <-- Reflects credited cash balance in real time
└── services/
    └── api.js                       <-- Handles payChallan & getChallans endpoints
```

### Backend Integration
- **Endpoint**: `POST /api/payments/pay`
  - Body: `{ cpin: "...", bankName: "State Bank of India", paymentMode: "NET_BANKING" }`
  - Action: Updates Challan status to `PAID`, sets `cin` and `brn`, and credits the `ElectronicCashLedger` in database so subsequent queries reflect updated cash reserves.

---

## 6. Implementation Roadmap

1. **Create `NetBankingGateway.jsx`**:
   - Multi-phase state machine: `'login'` $\rightarrow$ `'account_confirm'` $\rightarrow$ `'otp_verify'` $\rightarrow$ `'processing'`.
   - Authentic header, security seals, credentials form with 1-click test fill.
   - Interactive 6-digit OTP verification with countdown timer and quick auto-fill.
   - Bank-specific color palettes and typography.

2. **Enhance `PaymentsModule.jsx`**:
   - Add the visual Bank Selector (popular bank tiles + 32-bank dropdown) under E-Payment $\rightarrow$ Net Banking.
   - Connect the payment button to launch `NetBankingGateway`.
   - Implement the official **Paid PMT-06 Receipt Screen** rendered upon return from the gateway.
   - Ensure the transaction is synced with `Challan History` and the Electronic Cash Ledger.

3. **Verify Build & Test End-to-End**:
   - Compile frontend via `npm run build` (ensure 0 errors).
   - Test complete flow: Create Challan $\rightarrow$ Select Bank $\rightarrow$ Bank Login $\rightarrow$ Confirm Account $\rightarrow$ Enter OTP $\rightarrow$ Processing $\rightarrow$ PMT-06 Receipt $\rightarrow$ Cash Ledger update.
