"use client";

import { useEffect } from "react";
import { uiActions, uiStore } from "../../store/uiStore";

function ensureUiRoot() {
  let root = document.getElementById("global-ui-root");
  if (!root) {
    root = document.createElement("div");
    root.id = "global-ui-root";
    root.style.position = "fixed";
    root.style.inset = "0";
    root.style.pointerEvents = "none";
    root.style.zIndex = "9999";
    document.body.appendChild(root);
  }
  return root;
}

function render() {
  const root = ensureUiRoot();
  const state = uiStore.getState();
  const toast = state.toast
    ? `<div id="global-toast" style="position:absolute;left:50%;transform:translateX(-50%);bottom:24px;max-width:90vw;background:${
        state.toast.type === "error"
          ? "#ef4444"
          : state.toast.type === "success"
            ? "#16a34a"
            : "#111827"
      };color:white;padding:10px 14px;border-radius:999px;font-size:12px;font-weight:700;box-shadow:0 10px 24px rgba(0,0,0,0.22);pointer-events:auto;">${
        state.toast.message
      }</div>`
    : "";

  const loading = state.loading
    ? `<div id="global-loading" style="position:absolute;inset:0;background:rgba(255,255,255,0.35);backdrop-filter:blur(1px);display:flex;align-items:center;justify-content:center;">
         <div style="background:white;border:1px solid #e5e7eb;border-radius:999px;padding:8px 12px;font-size:12px;font-weight:700;color:#111827;box-shadow:0 8px 22px rgba(0,0,0,0.12);">Chargement...</div>
       </div>`
    : "";

  root.innerHTML = `${loading}${toast}`;
}

export default function UiBindings() {
  useEffect(() => {
    let toastTimer: number | null = null;
    const rerender = () => {
      render();
      const state = uiStore.getState();
      if (toastTimer) {
        window.clearTimeout(toastTimer);
        toastTimer = null;
      }
      if (state.toast) {
        toastTimer = window.setTimeout(() => uiActions.clearToast(), 2600);
      }
    };

    rerender();
    const unsub = uiStore.subscribe(rerender);
    return () => {
      unsub();
      if (toastTimer) window.clearTimeout(toastTimer);
      const root = document.getElementById("global-ui-root");
      if (root) root.remove();
    };
  }, []);

  return null;
}
