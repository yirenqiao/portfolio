import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/bodoni-moda";
import "@fontsource-variable/instrument-sans";
import "../shared/base.css";
import "./home.css";
import { HomePage } from "./HomePage";

createRoot(document.getElementById("root")!).render(<StrictMode><HomePage /></StrictMode>);
