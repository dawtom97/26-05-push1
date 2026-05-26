

"use client";
import { useState, useEffect } from "react";

export default function HomePage() {

  const [status, setStatus] = useState("");
  const [swRegistration, setSwRegistration] = useState(null);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          console.log("Service Worker registered successfully", reg);
          // @ts-ignore
          setSwRegistration(reg);
        })
        .catch((err) => console.error("Service Worker registration failed:", err));
    }
  }, []);

  async function subscribe() {
    if (!("serviceWorker" in navigator)) {
      setStatus("Service Worker nie jest wspierany.");
      return;
    }

    if (!("PushManager" in window)) {
      setStatus("Push API nie jest wspierane.");
      return;
    }

    if (Notification.permission === "denied") {
      setStatus("Zablokowane! Musisz wejść w ustawienia przeglądarki/aplikacji i ręcznie zezwolić.");
      return;
    }

    let permission = Notification.permission;
    if (permission !== "granted") {
      // @ts-ignore
      permission = await Notification.requestPermission();
    }

    if (permission !== "granted") {
      setStatus(`Brak zgody na powiadomienia (Status: ${permission}).`);
      return;
    }

    if (!swRegistration) {
      // Przypisz swRegistration pobierając go bezpośrednio, jeśli state jest pusty (może się zdarzyć w niektórych środowiskach)
      const reg = await navigator.serviceWorker.getRegistration();
      if (!reg) {
         setStatus("Service Worker jeszcze się nie zarejestrował.");
         return;
      }
      // @ts-ignore
      setSwRegistration(reg);
    }

    const swRegToUse = swRegistration || await navigator.serviceWorker.getRegistration();

    try {
      if (!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY) {
        throw new Error("Brak klucza VAPID_PUBLIC_KEY! Zrestartuj serwer (npm run dev).");
      }

      // @ts-ignore
      const subscription = await swRegToUse.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: 
          process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
      
      });

      await fetch("/api/push/subscribe", {
        method: "POST",
        body: JSON.stringify(subscription),
        headers: {
          "Content-Type": "application/json",
        },
      });

      setStatus("Subskrypcja zapisana.");
    } catch (err) {
      console.error(err);
      // @ts-ignore
      setStatus("Błąd: " + err.message);
    }
  }

  async function sendTestPush() {
    const response = await fetch("/api/push/send", {
      method: "POST",
    });

    const data = await response.json();

    setStatus(`Wysłano: ${data.sent}, błędy: ${data.failed}`);
  }

  return (
    <main style={{ padding: 40, fontFamily: "sans-serif" }}>
      <h1>Next.js Web Push Demo</h1>

      <button onClick={subscribe}>
        Włącz powiadomienia
      </button>

      <button onClick={sendTestPush} style={{ marginLeft: 12 }}>
        Wyślij test
      </button>

      <p>{status}</p>
    </main>
  );
}