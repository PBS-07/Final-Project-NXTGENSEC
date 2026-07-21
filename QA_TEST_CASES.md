# Quality Assurance (QA) Test Suite Database – NxtQR Platform
**Specialization ID**: NGS-DEV26-GB42  
**Role**: Quality Assurance, Testing & Security Auditor  

---

## 1. Authentication & Session Security (AUTH)

### TC-AUTH-01: Successful Login Verification
- **Priority**: High  
- **Type**: Functional, Positive  
- **Prerequisites**: User registered in database/localStorage (`pbs@nxtqr.com` / `password123`).  
- **Steps**:
  1. Navigate to `/login.html`.
  2. Input `pbs@nxtqr.com` in the Email field.
  3. Input `password123` in the Password field.
  4. Click the "Sign In" button.
- **Expected Result**: Session state `nxtqr-session` is successfully set. User is redirected to `/index.html` dashboard view showing a success toast notification.

### TC-AUTH-02: Invalid Credentials Rejection
- **Priority**: High  
- **Type**: Functional, Negative  
- **Steps**:
  1. Navigate to `/login.html`.
  2. Input `pbs@nxtqr.com` in the Email field.
  3. Input `wrongpassword` in the Password field.
  4. Click the "Sign In" button.
- **Expected Result**: Form submission fails. Red warning validation message is displayed. Session token is NOT created.

### TC-AUTH-03: Empty Credentials Prevention
- **Priority**: Medium  
- **Type**: Functional, Validation  
- **Steps**:
  1. Navigate to `/login.html`.
  2. Leave Email and Password fields empty.
  3. Click "Sign In".
- **Expected Result**: Standard HTML5 validation triggers or UI reports "Fields cannot be blank." Red input bounds are rendered.

---

## 2. Dynamic QR CRUD Lifecycle (CRUD)

### TC-QR-01: Campaign Creation State Sync
- **Priority**: Critical  
- **Type**: Functional, Positive  
- **Steps**:
  1. Navigate to "QR Creator" tab.
  2. Enter Name `Test Campaign` and Website Destination URL `https://google.com`.
  3. Select Custom styles (dot pattern, rounded eyes, linear gradient).
  4. Click "Save Campaign to Workspace".
- **Expected Result**: A new campaign record is pushed to `qrInventory` state with a unique timestamp ID. Item is stored inside `localStorage.getItem('nxtqr-inventory')`. UI switches to "My QR Codes" displaying the card.

### TC-QR-02: Dynamic Redirect Update (Dynamic QR)
- **Priority**: High  
- **Type**: Functional, Positive  
- **Steps**:
  1. Locate the created campaign. Click the "Edit" button.
  2. Change URL Destination from `https://google.com` to `https://yahoo.com`.
  3. Click "Save Campaign to Workspace".
- **Expected Result**: The record matches on `designerState.id`. The destination in storage updates. Re-rendering displays updated values. Previous scan counts remain intact.

### TC-QR-03: Campaign Deletion
- **Priority**: High  
- **Type**: Functional, Positive  
- **Steps**:
  1. Click the "Delete" icon on any campaign.
  2. Confirm delete inside overlay dialog.
- **Expected Result**: Campaign is filtered out of `qrInventory`. `localStorage` updates. Total inventory card updates on dashboard panel.

---

## 3. Brand Assets & Collaborative Workspace (TEAM)

### TC-TEAM-01: Member Invitation & Seat Billing
- **Priority**: Medium  
- **Type**: Functional  
- **Steps**:
  1. Navigate to the "Workspace Members" tab.
  2. Click "Invite Member".
  3. Input Name `Jane Tester` and Email `jane@nxtqr.com`. Set Role to `Org Admin`.
- **Expected Result**: Record added to team array in `status: "pending"`. Seats count on UI updates from `3/10` to `4/10`. Invitation success toast is triggered.

### TC-FILE-01: Brand Asset Upload Simulation
- **Priority**: Medium  
- **Type**: Functional  
- **Steps**:
  1. Navigate to "File Manager" tab.
  2. Click "Upload File" and select a `PDF` file.
- **Expected Result**: Hidden file input trigger receives file descriptors. Object is appended to files state with size parsing. Re-render updates grid list showing correct file extension icon.

---

## 4. Input Sanitization & Security Audits (SEC)

### TC-SEC-01: Cross-Site Scripting (XSS) Prevention
- **Priority**: Critical  
- **Type**: Security, Negative  
- **Steps**:
  1. Open QR Designer.
  2. Input `<script>alert('XSS-Test')</script>` inside the Campaign Name field.
  3. Save the campaign. Go to My QR Codes.
- **Expected Result**: The script does NOT execute in browser context. UI renders literal string `&lt;script&gt;alert('XSS-Test')&lt;/script&gt;` securely as text content.

### TC-SEC-02: SQL Injection Payload Handling
- **Priority**: High  
- **Type**: Security, Negative  
- **Steps**:
  1. Open Login fields.
  2. Input `' OR 1=1; --` in Email field.
- **Expected Result**: Client-side storage lookup escapes query string boundaries or prevents execution. Storage returns null user matches.

---

## 5. System Performance & Limits (PERF)

### TC-PERF-01: API Request Spike Throttling (Rate Limiter)
- **Priority**: High  
- **Type**: Performance, Limit  
- **Steps**:
  1. Simulate 50 redirect requests from a single client node within 500ms.
- **Expected Result**: Request count exceeds standard threshold (e.g. 30 requests/min). System returns HTTP status code `429 Too Many Requests`. Throttling window triggers cooldown delay.
