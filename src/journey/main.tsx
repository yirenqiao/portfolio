import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/bodoni-moda";
import "@fontsource-variable/instrument-sans";
import "../shared/base.css";
import "./journey.css";
import { JourneyPage } from "./JourneyPage";

createRoot(document.getElementById("root")!).render(<StrictMode><JourneyPage /></StrictMode>);
