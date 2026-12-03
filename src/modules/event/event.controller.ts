import type { NextFunction, Request, Response } from "express";
import AppError from "../../middleware/AppError";
import sendResponse from "../../utils/sendResponse";
import { eventService } from "./event.service";

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await eventService.createEventFromDB({
      ...req.body,
      organizer_id: req.user?.id,
    });

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Event create succssfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getAllEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const search =
      typeof req.query.search === "string" ? req.query.search : undefined;

    const result = await eventService.getAllEventFromDB(search);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getSingelEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    console.log(id);
    const result = await eventService.getSingelEventFromDB(id as string);
   
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const result = await eventService.updatEventFromDB(req.body, id as string, req.user?.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const deleteEvent = async (req:Request, res:Response, next:NextFunction) => {
  try {
     const { id } = req.params;
if (!req.user) {
  throw new AppError(401, "Unauthorized access");
}

await eventService.deleteEventFromDB(id as string, req.user.id);

sendResponse(res, {
  statusCode: 200,
  success: true,
  message: "Event deleted successfully",
  data: null,
});
  } catch (error) {
    next(error)
  }
}

export const eventController = {
  createEvent,
  getAllEvent,
  getSingelEvent,
  updateEvent,
  deleteEvent
};
