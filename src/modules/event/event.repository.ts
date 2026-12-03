import { pool } from "../../config/db";
import AppError from "../../middleware/AppError";
import type { IEvent } from "./event.interface";

const createEvent = async (payload: IEvent) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id,
  } = payload;

  const result = await pool.query(
    `INSERT INTO events (
      title, description, category, date, location,
      total_seats, available_seats, price, organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id,
    ],
  );

  return result.rows[0];
};

// Get All Events with optional search
const getAllEvents = async (search?: string) => {
  const result = await pool.query(
    `SELECT * FROM events
     WHERE (
       $1::text IS NULL
       OR title ILIKE '%' || $1 || '%'
       OR description ILIKE '%' || $1 || '%'
     )
     ORDER BY created_at DESC`,
    [search || null],
  );

  return result.rows;
};

// Get Single Event with Organizer Info

const getSingleEvent = async (id: number) => {
  const result = await pool.query(
    `SELECT
      e.*,
      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer
     FROM events AS e
     JOIN users AS u ON e.organizer_id = u.id
     WHERE e.id = $1`,
    [id],
  );

  return result.rows[0] ?? null;
};

// Update Event: use transaction 

const updateEvent = async (
  id: number,
  organizer_id: number,
  payload: Partial<IEvent>,
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find event
    const eventResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [id],
    );

    if (eventResult.rows.length === 0) {
      throw new AppError(404, "Event not found");
    }

    const event = eventResult.rows[0];

    // 2. Check organizer
    if (event.organizer_id !== organizer_id) {
      throw new AppError(403, "You are not allowed to update this event");
    }

    // 3. Check empty payload
    if (Object.keys(payload).length === 0) {
      throw new AppError(400, "At least one field is required");
    }

    // 4. Calculate available seats
    let available_seats = event.available_seats;

    if (payload.total_seats !== undefined) {
      const soldResult = await client.query(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [id],
      );

      const sold = Number(soldResult.rows[0].sold);

      if (payload.total_seats < sold) {
        throw new AppError(
          400,
          "Total seats cannot be less than confirmed tickets sold",
        );
      }

      available_seats = payload.total_seats - sold;
    }

    // 5. Update event
    const result = await client.query(
      `UPDATE events
       SET
         title = COALESCE($1, title),
         description = COALESCE($2, description),
         category = COALESCE($3, category),
         date = COALESCE($4, date),
         location = COALESCE($5, location),
         total_seats = COALESCE($6, total_seats),
         available_seats = $7,
         price = COALESCE($8, price),
         updated_at = NOW()
       WHERE id = $9
       RETURNING *`,
      [
        payload.title ?? null,
        payload.description ?? null,
        payload.category ?? null,
        payload.date ?? null,
        payload.location ?? null,
        payload.total_seats ?? null,
        available_seats,
        payload.price ?? null,
        id,
      ],
    );

    // 6. Commit
    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};


// Delete Event
const deleteEvent = async (id: number, organizer_id: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find event
    const eventResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [id],
    );

    if (eventResult.rowCount === 0) {
      throw new AppError(404, "Event not found");
    }

    // 2. Ownership check
    if (eventResult.rows[0].organizer_id !== organizer_id) {
      throw new AppError(403, "You are not allowed to delete this event");
    }

    // 3. Check confirmed bookings
    const bookingResult = await client.query(
      `SELECT id FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'
       LIMIT 1`,
      [id],
    );

    if (bookingResult.rowCount !== 0) {
      throw new AppError(
        400,
        "Cannot delete event because confirmed bookings exist",
      );
    }

    // 4. Delete event
    await client.query(`DELETE FROM events WHERE id = $1`, [id]);

    await client.query("COMMIT");

    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const eventRepository = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
