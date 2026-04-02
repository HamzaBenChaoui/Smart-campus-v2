# Smart Campus — Backend API

## Stack
- Django 6.0 + Django REST Framework 3.17
- SQLite (dev), JWT auth via `simplejwt`
- camelCase JSON via `djangorestframework-camel-case`
- CORS enabled (all origins)

## Setup

```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_db
python manage.py runserver
```

Admin credentials: `admin` / `admin123`

## API Endpoints

### Auth
```bash
# Register
curl -X POST http://localhost:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"test123","email":"test@ensiasd.ma","firstName":"Test","lastName":"USER","filiere":"IL","semestre":"S8"}'

# Login
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Get current user
curl http://localhost:8000/api/auth/me/ \
  -H "Authorization: Bearer <TOKEN>"
```

### Dashboard (admin only)
```bash
curl http://localhost:8000/api/dashboard/stats/ -H "Authorization: Bearer <TOKEN>"
curl http://localhost:8000/api/dashboard/activity/ -H "Authorization: Bearer <TOKEN>"
curl http://localhost:8000/api/dashboard/occupation/ -H "Authorization: Bearer <TOKEN>"
```

### Buildings
```bash
curl http://localhost:8000/api/buildings/ -H "Authorization: Bearer <TOKEN>"
curl http://localhost:8000/api/buildings/1/ -H "Authorization: Bearer <TOKEN>"
```

### Rooms
```bash
curl "http://localhost:8000/api/rooms/?building=1&type=TD" -H "Authorization: Bearer <TOKEN>"
curl http://localhost:8000/api/rooms/1/ -H "Authorization: Bearer <TOKEN>"
```

### Schedule
```bash
curl "http://localhost:8000/api/schedule/?filiere=IL&week=10" -H "Authorization: Bearer <TOKEN>"
curl "http://localhost:8000/api/schedule/weekly/?filiere=IL&week=10" -H "Authorization: Bearer <TOKEN>"
```

### Announcements
```bash
curl http://localhost:8000/api/announcements/ -H "Authorization: Bearer <TOKEN>"
curl "http://localhost:8000/api/announcements/?filiere=IL" -H "Authorization: Bearer <TOKEN>"
```

### Students (admin only)
```bash
curl http://localhost:8000/api/students/ -H "Authorization: Bearer <TOKEN>"
curl "http://localhost:8000/api/students/?filiere=IL" -H "Authorization: Bearer <TOKEN>"
```

### Notifications (admin only)
```bash
# Send
curl -X POST http://localhost:8000/api/notifications/send/ \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","message":"Hello","targetFiliere":"ALL"}'

# History
curl http://localhost:8000/api/notifications/history/ -H "Authorization: Bearer <TOKEN>"
```
