# EduNexus — School Management System

A full-stack school management system with role-based dashboards for Students, Teachers, and Admins.

---

## Tech Stack

- **Backend**: Node.js, Express.js, MongoDB (Mongoose), JWT Auth, bcryptjs
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Database**: MongoDB

---

## Features

### Students
- Dashboard with score overview and attendance rate
- View scores by subject with grade breakdown
- Browse subjects and topic-by-topic curriculum progress
- Attendance history and per-subject attendance rates

### Teachers
- Dashboard with course overview and attendance stats
- Daily sign-in / attendance tracking
- Manage course topics (add, mark complete)
- Mark student class attendance
- Record and manage student scores

### Admin
- Overview dashboard with key metrics
- Manage students (add, view all)
- Manage teachers (add, view all)
- Manage subjects (create, assign teachers)

---

## Project Structure

```
school-mgmt/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Student.js
│   │   ├── Teacher.js
│   │   ├── Subject.js
│   │   ├── Attendance.js
│   │   └── Score.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── students.js
│   │   ├── teachers.js
│   │   ├── subjects.js
│   │   ├── attendance.js
│   │   ├── scores.js
│   │   └── dashboard.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   ├── seed.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── index.html
    ├── css/
    │   └── style.css
    └── js/
        ├── api.js
        ├── auth.js
        ├── components.js
        ├── student.js
        ├── teacher.js
        ├── admin.js
        └── app.js
```

---

## Setup & Installation

### Prerequisites
- Node.js v16+
- MongoDB (local install or MongoDB Atlas)

### Step 1: Install Dependencies

```bash
cd backend
npm install
```

### Step 2: Configure Environment

```bash
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

### Step 3: Seed the Database

```bash
npm run seed
```

This creates demo data with the following accounts:

| Role    | Email                  | Password     |
|---------|------------------------|--------------|
| Admin   | admin@school.com       | admin123     |
| Teacher | sarah@school.com       | teacher123   |
| Teacher | james@school.com       | teacher123   |
| Teacher | emily@school.com       | teacher123   |
| Student | alice@student.com      | student123   |
| Student | bob@student.com        | student123   |
| Student | carol@student.com      | student123   |

### Step 4: Start the Server

```bash
npm start
# or for development with auto-reload:
npm run dev
```

### Step 5: Open in Browser

Visit: **http://localhost:5000**

---

## API Endpoints

### Auth
- `POST /api/auth/login` — Login
- `POST /api/auth/register` — Register
- `GET  /api/auth/me` — Get current user

### Students
- `GET  /api/students` — List all students
- `POST /api/students` — Create student
- `GET  /api/students/profile` — Current student profile

### Teachers
- `GET  /api/teachers` — List all teachers
- `POST /api/teachers` — Create teacher
- `POST /api/teachers/signin` — Teacher daily sign-in

### Subjects
- `GET  /api/subjects` — List subjects
- `POST /api/subjects` — Create subject
- `POST /api/subjects/:id/topics` — Add topic
- `PUT  /api/subjects/:id/topics/:topicId` — Update topic

### Attendance
- `GET  /api/attendance/my` — Student's own attendance
- `POST /api/attendance/mark` — Mark class attendance (teacher)
- `GET  /api/attendance/teacher/stats` — Teacher attendance stats

### Scores
- `GET  /api/scores/my` — Student's own scores
- `POST /api/scores` — Add score (teacher)
- `GET  /api/scores/student/:id` — Scores for a student

### Dashboard
- `GET  /api/dashboard/student` — Student dashboard data
- `GET  /api/dashboard/teacher` — Teacher dashboard data
- `GET  /api/dashboard/admin` — Admin dashboard data

---

## Customization

- Change school name: Edit "EduNexus" in `frontend/index.html`
- Change colors: Edit CSS variables in `frontend/css/style.css` under `:root`
- Add more classes: Update seed data in `backend/seed.js`

---

## License

MIT — free to use and modify.
