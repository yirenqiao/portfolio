import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/bodoni-moda";
import "@fontsource-variable/instrument-sans";
import "../shared/base.css";
import "./leak.css";
import { LeakPage } from "./LeakPage";

createRoot(document.getElementById("root")!).render(<StrictMode><LeakPage /></StrictMode>);
