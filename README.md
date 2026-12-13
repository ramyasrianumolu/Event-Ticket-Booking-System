# Event Ticket Booking System

## Project Overview

The Event Ticket Booking System is a full-stack web application that allows users to browse upcoming events, search and filter events, book tickets, and manage their bookings.

Administrators can create and manage events through protected backend APIs.

## Technologies Used

**Backend**
- Python
- FastAPI
- SQLAlchemy
- SQLite
- JWT Authentication

**Frontend**
- React
- HTML5
- CSS3
- JavaScript
- Vite

## Features

- User registration and login
- JWT-based authentication
- Admin-only event creation
- View available events
- Search events by title
- Filter events by category
- Book event tickets
- View personal bookings
- Cancel bookings
- Track booking status
- Manage available seats

## Project Structure

```text
Event Ticket Booking/
│
├── backend/
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   ├── database.py
│   ├── auth.py
│   └── tests.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
│
├── prompts/
├── screenshots/
├── event_booking.db
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd "Event Ticket Booking"
```

### 2. Backend Setup

```bash
python -m venv .venv
```

Activate the virtual environment on Windows:

```powershell
.venv\Scripts\Activate
```

Install the required dependencies:

```bash
pip install fastapi uvicorn sqlalchemy python-jose passlib bcrypt python-multipart
```

Start the backend:

```bash
python -m uvicorn backend.main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

Swagger API Documentation:

`http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Database

The application uses SQLite with SQLAlchemy for database operations.

The database stores user accounts, events, and booking records.

## Testing

The following application functionalities were manually tested:

- User registration and login
- Admin authorization
- Event creation
- Event listing
- Event search and category filtering
- Ticket booking
- My Bookings
- Booking cancellation
- Frontend login and logout

## Payment Integration

Payment gateway integration is not included in the current version. It can be considered as a future enhancement.

## My AI Usage

### AI Tool Used
ChatGPT

### How AI Was Used
- Discussed backend API structure and implementation.
- Received assistance with FastAPI and database debugging.
- Used AI assistance to understand JWT authentication and authorization.
- Received guidance on frontend functionality and API integration.
- Used AI assistance to identify and resolve errors during development.
- Received help preparing project documentation.

### Reflection

AI assistance helped me understand implementation steps, debug errors, and improve my development workflow. I reviewed and tested the application functionality while developing the project. This experience helped me learn how to use AI tools as a development assistant.

## Future Enhancements

- Payment gateway integration
- Email booking confirmations
- Event update and deletion interface
- Improved event management dashboard


## Screenshots

### Homepage - Top
![Homepage Bottom](screenshots/Homepage.Top.png)

### Homepage - Bottom
![Homepage Bottom](screenshots/Homepage.bottom.png)

### Login
![Login](screenshots/login.png)

### My Bookings
![My Bookings](screenshots/Mybookings.png)