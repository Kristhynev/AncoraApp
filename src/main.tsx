import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AppRoot } from "@/components/AppRoot";
import { PwaRegister } from "@/components/PwaRegister";
import "@/app/globals.css";

const root = document.getElementById("root");
if (!root) throw new Error("Elemento root não encontrado.");

createRoot(root).render(
  <StrictMode>
    <PwaRegister />
    <AppRoot />
  </StrictMode>,
);
