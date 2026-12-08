import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss()],
  base: "/semester-project-2026/",
  build: {
    rollupOptions: {
      input: {
        main: "index.html",
        login: "pages/login.html",
        register: "pages/register.html",
        profilePage: "pages/profilePage.html",
        listingDetailsPage: "pages/listingDetailsPage.html",
      },
    },
  },
});
