
import { cookies } from "next/headers";
import { jwtVerify } from "jose";

export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();

    const token = cookieStore.get("careerhub_session")?.value;

    if (!token) {
      return null;
    }

    const secret = process.env.SESSION_SECRET;

    if (!secret) {
      throw new Error("SESSION_SECRET is not configured.");
    }

    const secretKey = new TextEncoder().encode(secret);

    const { payload } = await jwtVerify(token, secretKey, {
  algorithms: ["HS256"],
});

    if (
  typeof payload.sub !== "string" ||
  typeof payload.name !== "string" ||
  (payload.role !== "CANDIDATE" &&
    payload.role !== "RECRUITER")
) {
  return null;
}

    return {
      id: payload.sub,
      name: payload.name as string,
      role: payload.role,
    };
  } catch (error) {
    console.error("Session verification error:", error);
    return null;
  }
}
