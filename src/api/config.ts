export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || `${BASE_PATH}/api`;

export const IS_API_MOCKING_ENABLED = process.env.NEXT_PUBLIC_API_MOCKING !== "disabled";
