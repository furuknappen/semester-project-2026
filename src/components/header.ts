import { isLoggedIn, logOut } from "../utils/auth";
import { localStorageUtil } from "../utils/storageUtils";
import sunSrc from "../assets/sun.svg";
import moonSrc from "../assets/moon.svg";

const root = document.documentElement;
const sunIcon = document.getElementById("sun-icon") as HTMLImageElement | null;
const moonIcon = document.getElementById(
  "moon-icon",
) as HTMLImageElement | null;
if (sunIcon) sunIcon.src = sunSrc;
if (moonIcon) moonIcon.src = moonSrc;

const themeBtn = document.querySelector("#theme-btn");

function renderHeader() {
  const hamburgerBtn = document.getElementById(
    "hamburger-menu-btn",
  ) as HTMLButtonElement | null;
  const headerLinks = document.getElementById(
    "header-nav",
  ) as HTMLUListElement | null;

  if (!hamburgerBtn || !headerLinks) return;

  const sidebarToggle = document.getElementById(
    "sidebar-toggle",
  ) as HTMLButtonElement | null;
  if (sidebarToggle && isLoggedIn()) sidebarToggle.hidden = false;

  const homeUrl = import.meta.env.BASE_URL;
  const logo = document.getElementById(
    "logo-anchor",
  ) as HTMLAnchorElement | null;
  if (logo) logo.href = homeUrl;

    const logoFooter = document.getElementById(
    "logo-anchor-footer",
  ) as HTMLAnchorElement | null;
  if (logoFooter) logoFooter.href = homeUrl;
  const homeBtn = document.getElementById(
    "home-btn",
  ) as HTMLAnchorElement | null;
  if (homeBtn) homeBtn.href = homeUrl;

  const isOpen = (): boolean =>
    hamburgerBtn.getAttribute("aria-expanded") === "true";

  const setOpen = (open: boolean): void => {
    hamburgerBtn.setAttribute("aria-expanded", String(open));
    headerLinks.classList.toggle("hidden", !open);
  };

  hamburgerBtn.addEventListener("click", () => {
    setOpen(!isOpen());
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen()) {
      setOpen(false);
      hamburgerBtn.focus();
    }
  });

  // links
  if (isLoggedIn()) {
    const profilepageLi = document.createElement("li");
    const profilePageLink = document.createElement("a");
    profilePageLink.textContent = "Profile";
    profilePageLink.href = `${import.meta.env.BASE_URL}pages/profilePage.html`;
    profilepageLi.append(profilePageLink);
    headerLinks.append(profilepageLi);

    const logOutLi = document.createElement("li");
    const logOutBtn = document.createElement("button");
    logOutBtn.type = "button";
    logOutBtn.textContent = "Log out";
    logOutBtn.addEventListener("click", () => logOut());

    logOutLi.append(logOutBtn);
    headerLinks.append(logOutLi);
  } else {
    const loginLi = document.createElement("li");
    const loginLink = document.createElement("a");
    loginLink.classList.add("focus");
    loginLink.textContent = "Log in";
    loginLink.href = `${import.meta.env.BASE_URL}pages/login.html`;
    loginLi.append(loginLink);
    headerLinks.append(loginLi);
  }

  // color theme
  const savedTheme = localStorageUtil.load<"dark" | "light">("theme");
  const systemDark = window.matchMedia("(prefers-color-scheme:dark)").matches;
  applyTheme(savedTheme ?? (systemDark ? "dark" : "light"));

  themeBtn?.addEventListener("click", () => {
    const next = root.classList.contains("dark") ? "light" : "dark";
    applyTheme(next);
    localStorageUtil.save("theme", next);
  });

  window
    .matchMedia("(prefers-color-scheme:dark)")
    .addEventListener("change", (e) => {
      if (!localStorageUtil.load("theme")) {
        applyTheme(e.matches ? "dark" : "light");
      }
    });

  document.addEventListener("click", (e) => {
    const target = e.target as Node;
    if (
      isOpen() &&
      !headerLinks.contains(target) &&
      !hamburgerBtn.contains(target)
    ) {
      setOpen(false);
    }
  });

  const currentPath = window.location.pathname;
  document
    .querySelectorAll<HTMLAnchorElement>("#header-nav a")
    .forEach((link) => {
      if (new URL(link.href).pathname === currentPath) {
        link.setAttribute("aria-current", "page");
      }
    });

  const backBtn = document.getElementById("back-btn");
  if (!backBtn) {
    return;
  } else {
    backBtn.addEventListener("click", () => history.back());
  }
}

renderHeader();

function applyTheme(theme: "dark" | "light") {
  root.classList.toggle("dark", theme === "dark");

  sunIcon?.classList.toggle("hidden", theme !== "dark");
  moonIcon?.classList.toggle("hidden", theme == "dark");

  themeBtn?.setAttribute(
    "aria-label",
    theme === "dark" ? "Switch to lightmode" : "Switch to dark mode",
  );
}
