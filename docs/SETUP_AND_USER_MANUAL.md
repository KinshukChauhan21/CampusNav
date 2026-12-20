# CampusNav: Setup, Deployment & User Manual

**Institution:** Galgotias College of Engineering and Technology (GCET), Knowledge Park-II, Greater Noida  
**Course:** Master of Computer Applications (MCA) — 3rd Semester (`Mini Project BMC353`)  
**Academic Session:** 2026–27 | **Group:** B1-G4  
**Project Directory:** `D:\KINSHUK CHAUHAN\MCA\Semester 3\Mini Project\campusnav-gcet`

---

## 1. System Requirements

- **Operating System:** Windows 10/11 (64-bit), macOS Monterey or higher, or Ubuntu Linux 20.04 LTS or higher
- **Runtime Environment:** Node.js `v18.0.0` or higher (tested and verified on Node.js `v24.16.0 LTS`) with `npm`
- **Database Engine:** MongoDB Community Server `7.0+` *(optional — CampusNav features an automatic resilient in-memory fallback store if MongoDB is unavailable)*
- **Supported Web Browsers:** Google Chrome (`110+`), Apple Safari (`iOS 16+` / `macOS 13+`), Mozilla Firefox (`112+`), Microsoft Edge

---

## 2. Installation & Build Procedure

1. Open PowerShell or Command Prompt and navigate to the project directory:
   ```powershell
   cd "D:\KINSHUK CHAUHAN\MCA\Semester 3\Mini Project\campusnav-gcet"
   ```

2. Install all root, client, and server dependencies at once:
   ```powershell
   npm run install:all
   ```
   *(Alternatively, install separately: `npm --prefix server install` and `npm --prefix client install`.)*

3. *(Optional)* Seed MongoDB with calibrated GCET campus locations and walkway network data:
   ```powershell
   npm run seed
   ```

---

## 3. Running the Application Locally

Start both the Express REST API (`http://localhost:5000`) and the Vite + React frontend (`http://localhost:5173`) concurrently from `D:\KINSHUK CHAUHAN\MCA\Semester 3\Mini Project\campusnav-gcet`:

```powershell
cd "D:\KINSHUK CHAUHAN\MCA\Semester 3\Mini Project\campusnav-gcet"
npm run dev
```

Expected console output:
```text
===========================================================
 Starting CampusNav (GCET) Full-Stack Servers...
 Backend Port:  5000 (Express REST API)
 Frontend Port: 5173 (Vite + React)
===========================================================
```

Open your browser to:
- **Web Application (Frontend):** `http://localhost:5173`
- **Backend Health Check:** `http://localhost:5000/api/status`

To run the frontend and backend in separate terminals instead:
- Terminal 1: `cd "D:\KINSHUK CHAUHAN\MCA\Semester 3\Mini Project\campusnav-gcet\server" ; npm start`
- Terminal 2: `cd "D:\KINSHUK CHAUHAN\MCA\Semester 3\Mini Project\campusnav-gcet\client" ; npm run dev`

To build the production frontend bundle (`client/dist`):
```powershell
cd "D:\KINSHUK CHAUHAN\MCA\Semester 3\Mini Project\campusnav-gcet"
npm run client:build
```

---

## 4. Mobile Demonstration via Local Wi-Fi / Hotspot

To demonstrate CampusNav on a smartphone during the External Viva:
1. Ensure both your laptop and smartphone are connected to the same Wi-Fi network (or mobile hotspot).
2. Run `ipconfig` in PowerShell to locate your laptop's active Wi-Fi **IPv4 Address** (for example, `192.168.29.234`).
3. Ensure `npm run dev` is running inside `D:\KINSHUK CHAUHAN\MCA\Semester 3\Mini Project\campusnav-gcet`.
4. Open the QR Modal inside the web app, enter your LAN base URL (`http://<your-ipv4-address>:5173`), or navigate directly on the mobile browser to `http://<your-ipv4-address>:5173`.
5. Scanning a destination QR code deep-links straight to the selected block (e.g., `/?dest=D-BLOCK`) with turn-by-turn navigation and animated avatar guidance.

---

## 5. Smart QR Gate Pass & Administrative Detour Controls

### Smart Visitor Gate Pass (12-Hour Daily Validity)
- Visitors register from the **Gate Pass / Check-In** modal (`VisitorRegistrationModal`) by entering their name, contact info, visit purpose, and destination block.
- Generated passes remain valid for **12 hours per day** with browser-side automatic expiration reset so new sessions do not retain stale prior-day passes.

### Administrative Maintenance Detour Portal
- Click **Admin Portal** in the header and sign in using demo credentials (`admin` / `gcet123` or the 1-click auto-fill option).
- Toggle any campus walkway corridor between **Open** and **Closed / Blocked for Maintenance**.
- The Dijkstra graph engine immediately recalculates routes around closed edges and notifies users of active detours.
- Use **Factory Reset** (`POST /api/reset`) anytime to restore default GCET map nodes and open walkways.
