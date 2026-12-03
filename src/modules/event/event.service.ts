import AppError from "../../middleware/AppError";
import type { IEvent } from "./event.interface";
import { eventRepository } from "./event.repository";

const createEventFromDB = async (payload: IEvent) => {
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

  if (
    !title ||
    !description ||
    !category ||
    !date ||
    !location ||
    !organizer_id
  ) {
    throw new AppError(400, "All event fields are required");
  }

  if (!Number.isInteger(total_seats) || total_seats <= 0) {
    throw new AppError(400, "Total seats must be greater than 0");
  }

  if (!Number.isFinite(Number(price)) || Number(price) < 0) {
    throw new AppError(400, "Price cannot be negative");
  }

  if (Number.isNaN(new Date(date).getTime())) {
    throw new AppError(400, "Invalid event date");
  }

  return await eventRepository.createEvent(payload);
};

const getAllEventFromDB = async (search?: string) => {
  return await eventRepository.getAllEvents(search);
};

const getSingelEventFromDB = async (id: string) => {
  const eventId = Number(id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  const event = await eventRepository.getSingleEvent(eventId);

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  return event;
};

const updatEventFromDB = async (
  payload: Partial<IEvent>,
  id: string,
  organizer_id: number,
) => {
  const eventId = Number(id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  const allowedFields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ];

  const providedFields = Object.keys(payload);

  if (
    providedFields.length === 0 ||
    providedFields.some((field) => !allowedFields.includes(field))
  ) {
    throw new AppError(400, "Invalid or empty update body");
  }

  if (
    payload.total_seats !== undefined &&
    (!Number.isInteger(payload.total_seats) || payload.total_seats <= 0)
  ) {
    throw new AppError(400, "Total seats must be greater than 0");
  }

  if (
    payload.price !== undefined &&
    (!Number.isFinite(Number(payload.price)) || Number(payload.price) < 0)
  ) {
    throw new AppError(400, "Price cannot be negative");
  }

  if (
    payload.date !== undefined &&
    Number.isNaN(new Date(payload.date).getTime())
  ) {
    throw new AppError(400, "Invalid event date");
  }

  return await eventRepository.updateEvent(eventId, organizer_id, payload);
};

const deleteEventFromDB = async (id: string, organizer_id: number) => {
  const eventId = Number(id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  return await eventRepository.deleteEvent(eventId, organizer_id);
};

export const eventService = {
  createEventFromDB,
  getAllEventFromDB,
  getSingelEventFromDB,
  updatEventFromDB,
  deleteEventFromDB,
};
