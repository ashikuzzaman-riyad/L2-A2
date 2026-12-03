# EventHive – Event & Ticket Booking Platform

## About The Project

EventHive is an Event and Ticket Booking Platform.

Users can create accounts, log in, explore events, book tickets, and cancel their bookings.

Organizers can create, update, and delete their own events.

This project is built using Node.js, Express.js, TypeScript, and PostgreSQL.

## Technologies Used

- Node.js – JavaScript runtime environment.
- Express.js – Backend framework.
- TypeScript – Type-safe JavaScript.
- PostgreSQL – Database.
- JWT – User authentication.
- Bcrypt – Password hashing.
- pg – PostgreSQL database connection.

## Main Features

### 1. Authentication

- User registration.
- User login.
- Password hashing.
- JWT token generation.
- Role-based authentication.
- Two user roles: Attendee and Organizer.

### 2. Event Management

- Create new events.
- Get all events.
- Search events by title and description.
- Get single event details.
- Update own events.
- Delete own events.
- Check event ownership before updating or deleting.

### 3. Booking Management

- Book event tickets.
- Check available seats.
- Prevent users from booking their own events.
- Calculate total ticket price.
- View personal booking history.
- Cancel bookings.
- Restore available seats after cancellation.

### 4. Security

- JWT-based authentication.
- Password hashing with Bcrypt.
- Role-based access control.
- User ownership verification.
- Input validation.
- Error handling.

### 5. Database Management

- PostgreSQL database.
- SQL queries.
- Parameterized queries.
- Database transactions.
- Row locking to prevent booking conflicts.

## Project Structure

- config – Database and environment configuration.
- middleware – Authentication and custom error handling.
- modules – Application features.
  - auth – Registration and login.
  - event – Event management.
  - booking – Ticket booking management.
- types – TypeScript types and interfaces.
- utils – Common utility functions.

## API Features

### Authentication APIs

- Sign Up – Register a new user.
- Login – Log in to an existing account.

### Event APIs

- Create Event – Create a new event.
- Get All Events – View all events.
- Get Single Event – View event details.
- Update Event – Update your own event.
- Delete Event – Delete your own event.

### Booking APIs

- Create Booking – Book tickets for an event.
- Get My Bookings – View your bookings.
- Cancel Booking – Cancel your own booking.

## How Booking Works

1. A user logs in.
2. The user selects an event.
3. The user enters the number of tickets.
4. The system checks available seats.
5. The system calculates the total price.
6. The booking is saved in the database.
7. Available seats are automatically decreased.

If a user cancels a booking, the system restores the available seats.

## Database Transactions

Transactions are used for important operations such as:

- Creating bookings.
- Cancelling bookings.
- Updating events.
- Deleting events.

Transactions help keep database information consistent.

## Error Handling

The project uses a custom AppError class to handle application errors.

Different HTTP status codes are used for different situations.

Examples:

- 400 – Bad Request.
- 401 – Unauthorized.
- 403 – Forbidden.
- 404 – Not Found.
- 409 – Conflict.
- 500 – Internal Server Error.

## API Response Format

All API responses follow a common response structure.

Each response contains:

- success – Indicates whether the request was successful.
- message – A message describing the result.
- data – The requested or created data.

## Project Goal

The main goal of this project is to build a practical backend application using TypeScript, Express.js, PostgreSQL, authentication, authorization, and database transactions.

This project helped me understand real-world backend development concepts and database management.