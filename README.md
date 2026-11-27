# KeepTrackAI — Intelligent Proctored Class Platform

KeepTrackAI is an AI-powered educational assessment, PDF-grounded worksheet generator, and live webcam proctoring platform built with React, TypeScript, Vite, and TensorFlow.js.

---

## How to Run on Any Computer

### Prerequisites
- **Node.js (v18 or newer)** — Download from [https://nodejs.org/](https://nodejs.org/)

### Option 1: One-Click Launch (Windows)
1. Double-click **`start_keeptrackai.bat`** in this folder.
2. On the first run, it automatically installs dependencies (`npm install`) and opens **`http://localhost:5173`** in your browser.

### Option 2: Mac / Linux / Terminal Launch
Open a terminal inside the project folder and run:
```bash
npm install
npm run dev
```
Then open **`http://localhost:5173`** in your browser.

*(Or run `bash start.sh` on macOS/Linux.)*

---

## Demo Login Credentials

Use the **Fill** buttons on the login screen or sign in manually with:

| Role | Email | Password |
|---|---|---|
| **Teacher 1 (Dr. Sarah Connor)** | `teacher@keeptrack.ai` | `password123` |
| **Teacher 2 (Prof. Walter White)** | `teacher2@keeptrack.ai` | `password123` |
| **Student (Alex Rivera)** | `student@keeptrack.ai` | `password123` |

---

## Key Features
- **PDF-Grounded AI Worksheet Engine:** Upload any course PDF (`+ Upload PDF`). KeepTrackAI extracts the text page-by-page using PDF.js and generates **5, 10, 15, or 20** questions in **Mixed**, **Multiple Choice Only**, **Short Answer Only**, or **Practical Lab** format strictly grounded in the selected PDF(s).
- **Teacher Class Isolation & Live Proctor Feed:** Teachers see only their own classes, monitor live student webcam status and integrity scores, and can toggle **Disable Tab Switching** per worksheet.
- **Client-Side AI Proctoring:** Uses BlazeFace (face presence) and COCO-SSD (phone detection) directly in the browser.
