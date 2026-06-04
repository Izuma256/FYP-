// Use environment variable for API URL or fallback to local network IP
export const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://172.20.10.8:5001";


/** Set EXPO_PUBLIC_WORKOUT_PREVIEW=true in .env to preview all workouts and show fetch debug info */
export const WORKOUT_PREVIEW_MODE =
  process.env.EXPO_PUBLIC_WORKOUT_PREVIEW === "true";

export const CLOUDINARY_CLOUD_NAME =
  process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME || "dad19nox9";

