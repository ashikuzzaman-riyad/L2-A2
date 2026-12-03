import type { NextFunction, Request, Response } from "express";
import Jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/env";
import type { Role } from "../types";
import AppError from "./AppError";

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        throw new AppError(401, "Unathorize access");
      }
      

      const token = authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : authHeader;

      if (!token) {
        throw new AppError(401, "Unauthorized access");
      }
      const decode = Jwt.verify(
        token as string,
        config.jwt_secret,
      ) as JwtPayload & {id:number; role: Role}
      req.user = {
        id: decode.id,
        role:decode.role
      }

      if (roles.length && !roles.includes(decode.role)) {
        throw new AppError(403, "unauthroize access");
      }
      next();
    } catch (error) {
      next(error);
    }
  };
};

export default auth;
