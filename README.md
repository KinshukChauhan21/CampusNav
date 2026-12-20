# CampusNav: QR-Based Interactive Campus Navigation Application

### Galgotias College of Engineering and Technology (GCET), Knowledge Park-II, Greater Noida

![Tech Stack](https://img.shields.io/badge/Stack-MERN-blue)
![Frontend](https://img.shields.io/badge/React-19-61DAFB)
![Course](https://img.shields.io/badge/MCA_Mini_Project-BMC353-002B49)
![Session](https://img.shields.io/badge/Session-2026--27-D4AF37)

**CampusNav** is a full-stack MERN interactive pedestrian wayfinding and visitor gate-pass web application developed for **Galgotias College of Engineering and Technology (GCET), Knowledge Park-II, Greater Noida**. It helps first-year students, visiting parents, recruiters, and conference guests navigate academic blocks, administrative offices, and hostels starting from the **Main Entry Gate** without requiring external mapping APIs or mobile app installation.

> **Local Project Directory:** `D:\KINSHUK CHAUHAN\MCA\Semester 3\Mini Project\campusnav-gcet`

---

## Team & Supervision (Group B1-G4)

| Role | Name | University Roll No. / Designation |
| :--- | :--- | :--- |
| **Team Member** | **Kinshuk Chauhan** | `2500970140090` (MCA, Sec B1) |
| **Team Member** | **Kinshuk Khanna** | `2500970140091` (MCA, Sec B1) |
| **Team Member** | **Jay Chahar** | `2500970140078` (MCA, Sec B1) |
| **Project Supervisor** | **Ms. Jyoti Pasi** | Assistant Professor, Dept. of Computer Applications |
| **Head of Department** | **Prof. (Dr.) Vinit Kumar** | Head, Dept. of Computer Applications, GCET |

---

## Key Features

1. **Interactive 2D Campus SVG Map (`800 × 600` viewBox)**
   - Custom high-contrast schematic vector canvas displaying manicured lawns, central fountain roundabout, perimeter roads, and calibrated GCET blocks (`Entry Gate`, `A–E Blocks`, `Cafeteria`, `Boys Hostel`, `Girls Hostel`, `GBS / Central Library`).
   - Interactive pan, drag, zoom controls, custom aerial blueprint toggle, and strict campus-safety exterior-only rendering.

2. **Dijkstra Shortest-Path Graph Engine (`18` Waypoints, `21` Corridors)**
   - Computes optimal shortest pedestrian paths over the GCET walkway topology (`server/src/services/pathfinding.js` & `client/src/utils/campusGraph.js`).
   - Displays total walking distance (meters), estimated walk time (~1.2 m/s), and numbered landmark-based turn-by-turn directions.

3. **Smooth LERP Walking Avatar with Directional Heading**
   - Animates a live pedestrian avatar along the highlighted shortest-path polyline using **Linear Interpolation (LERP)** and trigonometric heading angle rotation (`atan2`).

4. **Multi-Attribute & Purpose-Driven Office Search**
   - Search blocks by code, department, or administrative office/purpose (e.g., searching *"Admission Cell"*, *"ERP"*, or *"Registrar"* resolves directly to **D-Block**).

5. **Smart QR Code Gate Pass & Checkpoint Deep-Linking**
   - Generates downloadable QR codes (`qrcode.react`) and supports in-browser camera QR scanning (`jsqr`).
   - Supports deep-linking query parameters (e.g., `/?dest=D-BLOCK` or `/?dest=GBS`) and single-day **12-hour self-expiring Visitor Gate Passes**.

6. **Dynamic Walkway Maintenance Detour Engine (Admin Portal)**
   - Protected Admin Portal (`admin` / `gcet123`) supports building CRUD, toggling any walkway segment between **Open** and **Blocked for Maintenance** with instant rerouting, and 1-click **Factory Reset**.

7. **Dual-Mode Resilient Persistence Layer**
   - Connects to MongoDB via Mongoose (`server/src/config/db.js`) with an automatic in-memory fallback store so campus navigation, routing, and administration operate with zero downtime even when `mongod` is offline.

---

## Repository Structure

```text
D:\KINSHUK CHAUHAN\MCA\Semester 3\Mini Project\campusnav-gcet\
├── client/                                 # React 19 + Vite + Tailwind CSS Frontend
│   ├── src/
│   │   ├── components/                     # CampusMap, DirectionsPanel, SearchBar, AdminPanel, QRModal, VisitorRegistrationModal, etc.
│   │   ├── utils/                          # api.js (REST client), campusGraph.js (topology)
│   │   └── App.jsx                         # Root state & routing orchestrator
│   └── package.json
├── server/                                 # Node.js + Express + Mongoose Backend
│   ├── src/
│   │   ├── config/db.js                    # Dual-mode MongoDB + In-Memory Store
│   │   ├── controllers/                    # locationController, routeController, visitorController, walkwayController
│   │   ├── models/                         # Location, Walkway, Visitor schemas
│   │   ├── routes/api.js                   # Express REST API endpoints
│   │   ├── services/pathfinding.js         # Dijkstra shortest-path engine
│   │   ├── seed.js & seedData.js           # Calibrated GCET dataset seeder
│   │   └── index.js                        # Express server bootstrap (Port 5000)
│   └── package.json
├── docs/                                   # Submission Documentation & Diagrams
│   ├── CampusNav_Comprehensive_Project_Report.docx
│   ├── CampusNav_Final_Review_2_and_3_Merged.pptx
│   ├── SETUP_AND_USER_MANUAL.md
│   └── diagrams/                           # Architecture, DFD, ER, Dijkstra Flowchart & Live UI Snapshots
├── package.json                            # Root scripts (install:all, dev, seed, client:build)
├── runDev.js                               # Concurrent server + client launcher
└── README.md
```

---

## Prerequisites & Setup Instructions

### 1. Prerequisites
- **Node.js:** `v18.0.0` or higher (tested on `v24.16.0 LTS`)
- **npm:** `v9.0.0` or higher
- **MongoDB:** Community Server `7.0+` *(optional — automatic in-memory fallback activates if MongoDB is unavailable)*

### 2. Navigate & Install Dependencies

```powershell
cd "D:\KINSHUK CHAUHAN\MCA\Semester 3\Mini Project\campusnav-gcet"
npm run install:all
```

### 3. Seed Initial Campus Data *(Optional for MongoDB)*

```powershell
cd "D:\KINSHUK CHAUHAN\MCA\Semester 3\Mini Project\campusnav-gcet"
npm run seed
```

### 4. Run the Application

Start both the backend server (Port `5000`) and Vite frontend (Port `5173`) together from the project root:

```powershell
cd "D:\KINSHUK CHAUHAN\MCA\Semester 3\Mini Project\campusnav-gcet"
npm run dev
```

Or run them in two separate terminals:

```powershell
# Terminal 1 - Express Backend (http://localhost:5000)
cd "D:\KINSHUK CHAUHAN\MCA\Semester 3\Mini Project\campusnav-gcet\server"
npm start

# Terminal 2 - Vite + React Frontend (http://localhost:5173)
cd "D:\KINSHUK CHAUHAN\MCA\Semester 3\Mini Project\campusnav-gcet\client"
npm run dev
```

Once started, open `http://localhost:5173` in your browser. For smartphone demonstration over local Wi-Fi, see [`docs/SETUP_AND_USER_MANUAL.md`](docs/SETUP_AND_USER_MANUAL.md).

---

## REST API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/status` | System health and active database mode (`MongoDB` or `In-Memory Store`) |
| `GET` | `/api/locations` | List all campus blocks (`?category=` and `?search=` filters supported) |
| `GET` | `/api/locations/:code` | Fetch details for a single campus block (e.g., `D-BLOCK`) |
| `POST` | `/api/locations` | Create a new campus location block |
| `PUT` | `/api/locations/:code` | Update location metadata, office tags, or coordinates |
| `DELETE` | `/api/locations/:code` | Delete a campus block |
| `GET` | `/api/walkways` | List all campus walkway edges and junction coordinates |
| `PATCH` | `/api/walkways/:edgeId/toggle` | Toggle a walkway between Open and Blocked for Maintenance |
| `PUT` | `/api/walkways/:edgeId` | Update walkway properties |
| `GET` | `/api/route?from=gate&to=D-BLOCK` | Compute Dijkstra shortest path, distance, ETA, and turn steps |
| `POST` | `/api/visitors` | Register visitor check-in and generate Smart QR Gate Pass |
| `GET` | `/api/visitors` | List registered visitor gate passes |
| `DELETE` | `/api/visitors/:id` | Remove a visitor gate pass entry |
| `POST` | `/api/reset` | Factory reset map blocks and walkways to calibrated GCET defaults |

---

## Submission Documentation (`docs/`)

- **Final Project Report:** [`docs/CampusNav_Comprehensive_Project_Report.docx`](docs/CampusNav_Comprehensive_Project_Report.docx)
- **Final Viva Presentation (PPT):** [`docs/CampusNav_Final_Review_2_and_3_Merged.pptx`](docs/CampusNav_Final_Review_2_and_3_Merged.pptx)
- **Setup & User Manual:** [`docs/SETUP_AND_USER_MANUAL.md`](docs/SETUP_AND_USER_MANUAL.md)
- **System Diagrams & Live Snapshots:** [`docs/diagrams/`](docs/diagrams/)

---

## Admin Demo Credentials

- **Username:** `admin`
- **Password:** `gcet123`  
*(A 1-click auto-fill helper button is available on the Admin Login dialog for demonstration purposes.)*
