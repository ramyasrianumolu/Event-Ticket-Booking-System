# Test Report – Event Ticket Booking System

## 1. Testing Overview

The Event Ticket Booking System was manually tested using FastAPI Swagger UI and the React frontend.

## 2. Manual Test Results

| Test Case | Expected Result | Status |
|---|---|---|
| User Registration | User account should be created | Passed |
| User Login | User should log in successfully | Passed |
| JWT Authentication | Protected endpoints require authentication | Passed |
| Admin Authorization | Only admin users can access admin operations | Passed |
| Create Event | Admin can create an event | Passed |
| View Events | Available events should be displayed | Passed |
| Search Events | Events can be searched by title | Passed |
| Category Filter | Events can be filtered by category | Passed |
| Book Tickets | Booking should be created and seats reduced | Passed |
| My Bookings | Logged-in user can view their bookings | Passed |
| Cancel Booking | User can cancel their booking | Passed |
| Restore Seats | Available seats should increase after cancellation | Passed |
| Add Seats | Admin can increase event seat availability | Passed |
| Update Event | Admin can update event details | Passed |
| Login / Logout | User can log in and log out through frontend | Passed |
| Delete Event | Admin event deletion | Not yet verified |

## 3. Testing Method

- Backend API testing using FastAPI Swagger UI.
- Frontend functionality testing using a web browser.
- Manual verification of booking and cancellation operations.
- Verification of seat availability updates.
- Manual verification of admin event management features.

## 4. Automated Testing

An automated test suite has not yet been implemented or executed in this project version.

## 5. Conclusion

The implemented core functionalities were manually tested during development. Admin event creation, updating and seat management were also verified through the frontend.

Automated test coverage and additional verification of event deletion remain future improvements.