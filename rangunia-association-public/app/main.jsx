import { createRoot } from "react-dom/client";
import Site from "./site";
import "./globals.css";
import "./admission.css";
const route = window.location.pathname.replace(/^\/+|\/+$/g, "");
createRoot(document.getElementById("root")).render(<Site initial={route} />);
