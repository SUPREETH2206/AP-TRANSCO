# AP TRANSCO — Power Theft Intelligence System (PTIS)

A government-grade intelligence platform for monitoring power distribution, detecting anomalies, and coordinating vigilance operations. Deployed as a secure, real-time command center for the State of Andhra Pradesh.

## 🏛️ Project Architecture

A modern monorepo built for high scalability and secure operations:

*   **/frontend**: Vite + React + TypeScript + Tailwind CSS (Vigilance Command Interface)
*   **/backend**: Node.js + Express + TypeScript + MongoDB (Intelligence & Risk Engine)

---

## 🚀 Quick Start (Local Setup)

Follow these steps to get the Intelligence System running on your secure network.

### 1. Prerequisite Checklist
*   **Operating System**: Linux, macOS, or Windows 10/11
*   **Node.js**: v18.x or higher (LTS recommended)
*   **Database**: MongoDB (Local instance or Atlas)

### 2. Deployment Commands
Initialize the entire environment with a single operation:

```powershell
# Install all dependencies (Root + Frontend + Backend)
npm run install:all

# Seed the intelligence database with demo data
npm run seed
```

### 3. Intelligence Dashboard Launch
Start both the Surveillance API and the Vigilance Interface:

```powershell
# Launch the combined development environment
npm run dev
```

*   **Vigilance Interface**: [http://localhost:5173](http://localhost:5173)
*   **Intelligence API**: [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## 🌎 GitHub Publication

Follow these steps to host this Intelligence System on your GitHub account.

### Step 1: Create Repository
Create a new repository on GitHub (e.g., `ap-transco-ptis`). **Do NOT** initialize it with a README, license, or .gitignore (these are already included).

### Step 2: Push to GitHub
Open PowerShell in the root directory and execute:

```powershell
# 1. Initialize local registry
git init

# 2. Stage all project files
git add .

# 3. Create initial operation commit
git commit -m "Initial commit: AP TRANSCO PTIS v1.0.0"

# 4. Push to main branch (Replace <URL> with your repo link)
git branch -M main
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
```

> [!TIP]
> If your Git credentials fail, ensure you have a [GitHub Personal Access Token (PAT)](https://github.com/settings/tokens) configured for your terminal session.

---

## 🔐 Configuration & Security

The system uses environment-driven configuration. A template is provided at the root.

1.  Copy `.env.example` to `backend/.env`.
2.  Configure your `MONGODB_URI` and a secure `JWT_SECRET`.
3.  (Optional) Add your `OPENAI_API_KEY` to enable the Hybrid Vigilance AI Assistant.

```env
# Example backend/.env
MONGODB_URI=mongodb://localhost:27017/ap-transco-ptis
JWT_SECRET=change_me_to_a_long_random_string
PORT=5000
```

---

## 👮 Demo Protocols & Credentials

For the purpose of the Expo demonstration, the following clearance tokens are active:

| Role | Designation | Email | Password |
| :--- | :--- | :--- | :--- |
| **ADMIN** | Executive Oversight | `admin@aptransco.gov.in` | `admin123` |
| **ANALYST** | Vigilance Analyst | `analyst@aptransco.gov.in` | `analyst123` |
| **FIELD** | Field Enforcement | `field@aptransco.gov.in` | `field123` |

---

## 🛠️ Maintenance & Troubleshooting

*   **Simulator Faults**: If telemetry ingestion returns 404, ensure the backend is running and you are calling `/api/telemetry/inject`.
*   **Map Rendering**: Ensure you have an active internet connection for Leaflet/OSM tile loading.
*   **Database Sync**: If "Invalid Credentials" persists, re-run `npm run seed` to reset the authorized personnel records.

---

© 2026 AP TRANSCO · GOVT OF ANDHRA PRADESH · CLASSIFIED INFORMATION
