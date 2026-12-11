import { createBrowserRouter } from "react-router";
import HomePage from "@/pages/HomePage";
import AboutPage from "@/pages/AboutPage";
import GalleryPage from "@/pages/GalleryPage";
import ContactPage from "@/pages/ContactPage";

export const router = createBrowserRouter([
  { path: "/", Component: HomePage },
  { path: "/about", Component: AboutPage },
  { path: "/gallery", Component: GalleryPage },
  { path: "/contact", Component: ContactPage },
  { path: "*", Component: HomePage },
]);
