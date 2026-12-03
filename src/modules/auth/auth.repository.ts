import { pool } from "../../config/db";
import type { IUser } from "./auth.interface";

const createUser = async (payload: IUser) => {
  const { name, email, password, role } = payload;

  const result = await pool.query(
    `
    INSERT INTO users(name, email, password, role)
    VALUES($1,$2,$3,COALESCE($4, 'attendee'))
    RETURNING *
    `,
    [name, email, password, role],
  );
  delete result.rows[0].password;
  return result.rows[0];
};

const findUserByEmail = async(email:string) => {
  const result = await pool.query(`SELECT * FROM users WHERE email = $1`, [
    email,
  ]);
  return result.rows[0] ?? null
}

export const authRepository = {
  createUser,
  findUserByEmail,
};