/*
 * Input rules shared by the booking form and the admin forms. The server
 * applies the same rules again; these only give faster feedback.
 */
export const isName = (value: string) => value.trim().length >= 3 && value.trim().length <= 80;
export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) && value.length <= 120;
export const isPhone = (value: string) => /^\+?[0-9][0-9 ]{7,16}$/.test(value.trim());
export const isPassword = (value: string) => value.length >= 8;
/** A whole number within the given bounds. Takes untrusted input, so the server can use it on a request body. */
export const isIntegerBetween = (value: unknown, min: number, max: number): value is number => typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
