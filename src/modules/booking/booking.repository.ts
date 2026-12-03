import { pool } from "../../config/db";
import AppError from "../../middleware/AppError";
import type { CreateBookingPayload } from "./booking.interface";



const createBooking = async (payload: CreateBookingPayload) => {
  const { event_id, attendee_id, tickets_booked } = payload;

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find and lock event
    const eventResult = await client.query(
      `SELECT * FROM events
       WHERE id = $1
       FOR UPDATE`,
      [event_id],
    );

    if (eventResult.rowCount === 0) {
      throw new AppError(404, "Event not found");
    }

    const event = eventResult.rows[0];

    // 2. Prevent organizer from booking own event
    if (Number(event.organizer_id) === attendee_id) {
      throw new AppError(403, "You cannot book your own event");
    }

    // 3. Check event date
    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(400, "This event has already passed");
    }

    // 4. Check available seats
    if (Number(event.available_seats) < tickets_booked) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    // 5. Decrease available seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1::INTEGER,
           updated_at = NOW()
       WHERE id = $2`,
      [tickets_booked, event_id],
    );

    // 6. Calculate price and create booking
    const result = await client.query(
      `INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        total_price,
        status
      )
      VALUES (
        $1,
        $2,
        $3,
        $3::INTEGER * $4::NUMERIC,
        'confirmed'
      )
      RETURNING *`,
      [event_id, attendee_id, tickets_booked, event.price],
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// Get only logged-in user's bookings
const getUserBookings = async (attendee_id: number) => {
  const result = await pool.query(
    `SELECT
      b.id,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
      ) AS event,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at
    FROM bookings AS b
    JOIN events AS e
      ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC`,
    [attendee_id],
  );

  return result.rows;
};

// Cancel booking
const cancelBooking = async (booking_id: number, attendee_id: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find booking and lock it
    const bookingResult = await client.query(
      `SELECT
        b.*,
        e.date AS event_date
      FROM bookings AS b
      JOIN events AS e
        ON b.event_id = e.id
      WHERE b.id = $1
      FOR UPDATE OF b, e`,
      [booking_id],
    );

    // 2. Check booking exists
    if (bookingResult.rowCount === 0) {
      throw new AppError(404, "Booking not found");
    }

    const booking = bookingResult.rows[0];

    // 3. Check owner
    if (Number(booking.attendee_id) !== attendee_id) {
      throw new AppError(403, "You are not allowed to cancel this booking");
    }

    // 4. Check already cancelled
    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }

    // 5. Check event date
    if (new Date(booking.event_date).getTime() <= Date.now()) {
      throw new AppError(400, "Cannot cancel booking after event has started");
    }

    // 6. Update booking status
    const result = await client.query(
      `UPDATE bookings
       SET status = 'cancelled',
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [booking_id],
    );

    // 7. Restore available seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1::INTEGER,
           updated_at = NOW()
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id],
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingRepository = {
  createBooking,
  getUserBookings,
  cancelBooking,
};
