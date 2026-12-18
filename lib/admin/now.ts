import { connection } from "next/server";

/** The request time. Waits for a real request, so admin pages never bake a build-time "today". */
export async function requestTime(): Promise<Date> {
  await connection();
  return new Date();
}
