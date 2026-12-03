import AppError from "../../middleware/AppError";
import { bookingRepository } from "./booking.repository";

interface CreateBookingPayload {
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
}

const createBookingINtoDB = async (payload: CreateBookingPayload) => {
  const { event_id, attendee_id, tickets_booked } = payload;

  if (!Number.isInteger(event_id) || event_id <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  if (!Number.isInteger(tickets_booked) || tickets_booked <= 0) {
    throw new AppError(400, "Tickets booked must be greater than 0");
  }

  return await bookingRepository.createBooking(payload);
};

const getUserBookingsFromDB = async (attendee_id: number) => {
  return await bookingRepository.getUserBookings(attendee_id);
};

const cancelBookingFromDB = async (booking_id: number, attendee_id: number) => {
  if (!Number.isInteger(booking_id) || booking_id <= 0) {
    throw new AppError(400, "Invalid booking ID");
  }

  return await bookingRepository.cancelBooking(booking_id, attendee_id);
};

export const bookingService = {
  createBookingINtoDB,
  getUserBookingsFromDB,
  cancelBookingFromDB,
};
