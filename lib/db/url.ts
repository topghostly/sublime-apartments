// pg already treats Neon's `sslmode=require` as full certificate checking and warns about a
// future change. Ask for that explicitly so behaviour stays the same and the warning goes.
export const strictSsl = (url: string | undefined) => url?.replace("sslmode=require", "sslmode=verify-full");
