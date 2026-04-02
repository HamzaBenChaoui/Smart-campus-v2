# Smart Campus Companion — ENSIASD Taroudant

A full-stack campus management system composed of three sub-projects:

| Sub-project | Stack | Who uses it |
|---|---|---|
| `backend/` | Django 6 + DRF + SQLite | Shared API |
| `admin-panel/` | React + Vite | Admin staff |
| `SmartCampusExpo54/` | React Native + Expo | Students |

---

## Quick Start

### Prerequisites
- Python 3.11+, pip
- Node 18+, npm
- Expo Go app on your phone

---

### 1 — Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
source venv/bin/activate       # macOS/Linux

pip install -r requirements.txt

python manage.py migrate
python manage.py seed_db       # Seeds sample data (buildings, rooms, schedule…)
python manage.py createsuperuser

# Start server (accessible from phone on LAN)
python manage.py runserver 0.0.0.0:8000
```

Default seed credentials:
- Admin → `admin` / `admin123`
- Student → `ibizzikhalid19` / `student123`

---

### 2 — Admin Panel

```bash
cd admin-panel
npm install
npm run dev
# Open http://localhost:5173
```

---

### 3 — Mobile App

```bash
cd SmartCampusExpo54
npm install
```

**Configure the API URL** — open `src/api/config.js` and set your machine's local IP:

```js
// Find your IP with: ipconfig (Windows) or ifconfig (macOS/Linux)
export const BASE_URL = 'http://YOUR_LAN_IP:8000/api'
```

Then run:
```bash
npx expo start
```

Scan the QR code with **Expo Go** on your phone (must be on the same Wi-Fi as your PC).

---

## Project Structure

```
smart campus/
├── backend/                  # Django REST API
│   ├── campus/               # Buildings, Rooms, Schedule models & views
│   ├── users/                # Custom user model (Student/Admin)
│   ├── notifications/        # Push notification endpoints
│   └── core/                 # Settings, URLs
│
├── admin-panel/              # React + Vite admin dashboard
│   └── src/
│       ├── pages/            # Dashboard, Batiments, Salles, Schedule, Annonces…
│       ├── components/       # Layout, Sidebar, Loader, DialogSystem
│       └── api/              # Axios client with JWT interceptor
│
└── SmartCampusExpo54/        # React Native student app
    └── src/
        ├── screens/          # Home, Rooms, Schedule, Announcements, Profile…
        ├── components/       # Card, Input, Button
        ├── constants/        # colors.js, theme.js (design tokens)
        ├── navigation/       # AppNavigator (Stack + Tab)
        └── api/              # client.js, auth.js, rooms.js, schedule.js…
```

---

## API Endpoints (summary)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login/` | Get JWT tokens |
| POST | `/api/auth/register/` | Register a student |
| GET | `/api/buildings/` | List all buildings |
| GET | `/api/rooms/` | List rooms (filter: `?type=TD&status=libre`) |
| GET | `/api/rooms/:id/` | Room detail + today's schedule |
| GET | `/api/schedule/weekly/` | Weekly grid (`?filiere=IL&week=10`) |
| GET | `/api/announcements/` | Announcements (`?filiere=IL`) |
| POST | `/api/notifications/send/` | Send push to students (admin) |

Full API docs: see [`backend/README.md`](backend/README.md)

---

## Team

ENSIASD Taroudant — Mobile Development S4

---

## Recent Modifications (April 2026)

### Notification System Updates
The notification system has been enhanced to support targeted messaging based on **filière + semestre** combinations, consistent with the schedule management system.

#### Backend Changes
- **Model**: `PushNotification` already included `target_filiere` and `target_semestre` fields
- **Serializer**: `SendNotificationSerializer` accepts both `target_filiere` and `target_semestre` parameters
- **View**: `send_notification` filters recipients by both filière and semestre when specified

#### Admin Panel Changes (`admin-panel/src/pages/Notifications.jsx`)
- Added `FILIERE_OPTIONS` and `SEMESTRE_OPTIONS` constants for dropdown selections
- Updated state management: replaced single `audience` with `targetFiliere` and `targetSemestre`
- Modified form UI: 
  - Added separate dropdowns for "Filière cible" and "Semestre cible"
  - Removed single audience selector and chip buttons
- Updated API call: sends `target_filiere` and `target_semestre` parameters
- Enhanced history display: shows both filière and semestre badges in notification history

#### API Usage
```bash
# Send notification to all IL students in S1
POST /api/notifications/send/
{
  "title": "Exam Reminder",
  "message": "Math exam tomorrow",
  "target_filiere": "IL",
  "target_semestre": "S1"
}
```

#### Available Options
- **Filières**: ALL, IL, SDBDIA, MGSI, SITCN
- **Semestres**: ALL, S1, S2, S7, S8, S9, S10

This ensures precise targeting for student communications, matching the granularity of schedule management.
