import bcrypt from "bcryptjs";
import Jwt from "jsonwebtoken";
import { pool } from "../../config/db";
import config from "../../config/env";
import AppError from "../../middleware/AppError";
import type { IUser, LoginUser } from "./auth.interface";
import { authRepository } from "./auth.repository";

const signupUserIntoDB = async (payload: IUser) => {
  const { name, email, password, role } = payload;
  if (!name || !email || !password) {
    throw new AppError(400, "Name, email and password are required!");
  }
  if (role && !["attendee", "organizer"].includes(role)) {
    throw new AppError(400, "Invalid user role");
  }

  const existingUser = await authRepository.findUserByEmail(email);

  if (existingUser) {
    throw new AppError(409, "Email already registered");
  }

  const hashPassword = await bcrypt.hash(password, 10);

  const result = await authRepository.createUser({
    ...payload,
    password: hashPassword,
    role: role ?? "attendee",
  });
  return result;
};

const loginUserIntoDb = async (payload: LoginUser) => {
  const { email, password } = payload;

  if (!email || !password) {
    throw new AppError(400, "Email and password are required");
  }

  const user = await authRepository.findUserByEmail(email);

  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const isPasswordMatched = await bcrypt.compare(password, user.password);
  if (!isPasswordMatched) {
    throw new AppError(401, "Invalid email or password");
  }

  // genarate jwt
  const jwtPayload = {
    id: user.id,
    role: user.role,
  };
   const token = Jwt.sign(jwtPayload, config.jwt_secret, {
     expiresIn: "7d",
   });

 

 

  delete user.password;
  return { token, user };
};;
export const authService = {
  signupUserIntoDB,
  loginUserIntoDb,
};
