import type { LoginResponse } from "../api/authService";
import { localStorageUtil } from "./storageUtils";

export function getLoggedInUser() {
  return localStorageUtil.load<LoginResponse>("user")?.data ?? null;
}

export function isLoggedIn() {
  return getLoggedInUser() !== null;
}

export function logOut() {
  localStorageUtil.remove("accessToken");
  localStorageUtil.remove("user");
  window.location.href = `${import.meta.env.BASE_URL}pages/login.html`;
}
