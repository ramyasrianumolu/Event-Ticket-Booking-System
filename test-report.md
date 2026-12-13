# Test Report – Event Ticket Booking System

## 1. Testing Overview

The Event Ticket Booking System was manually tested using FastAPI Swagger UI and the React frontend.

## 2. Manual Test Results

| Test Case | Expected Result | Status |
|---|---|---|
| User Registration | User account should be created | Passed |
| User Login | User should log in successfully | Passed |
| JWT Authentication | Protected endpoints require authentication | Passed |
| Admin Authorization | Only admin users can create events | Passed |
| Create Event | Admin can create an event | Passed |
| View Events | Available events should be displayed | Passed |
| Search Events | Events can be searched by title | Passed |
| Category Filter | Events can be filtered by category | Passed |
| Book Tickets | Booking should be created and seats reduced | Passed |
| My Bookings | Logged-in user can view their bookings | Passed |
| Cancel Booking | User can cancel their booking | Passed |
| Restore Seats | Available seats should increase after cancellation | Passed |
| Login / Logout | User can log in and log out through frontend | Passed |

## 3. Testing Method

- Backend API testing using FastAPI Swagger UI.
- Frontend functionality testing using a web browser.
- Manual verification of booking and cancellation operations.
- Verification of seat availability updates.

## 4. Automated Testing

An automated test suite has not yet been implemented or executed in this project version.

## 5. Conclusion

The listed core functionalities were manually tested and produced the expected results during development. Automated test coverage remains a future improvement.