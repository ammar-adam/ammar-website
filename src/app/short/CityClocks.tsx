"use client";

import { useEffect, useState } from "react";
import { TERMINAL_COPY } from "@/data/copy";

const cities = TERMINAL_COPY.clocks.map(({ code, label, zone }) => ({
  label,
  code,
  clock: new Intl.DateTimeFormat("en-GB", {
    timeZone: zone,
    hour: "2-digit",
    minute: "2-digit",
  }),
}));

export function CityClocks() {
  const [now, setNow] = useState<Date>();
  useEffect(() => {
    let timer: number;
    function syncTime() {
      setNow(new Date());
      timer = window.setTimeout(syncTime, 60000 - Date.now() % 60000);
    }
    syncTime();
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <ul className="city-clocks" aria-label="Local time in the cities I grew up in">
      {cities.map(({ code, label, clock }) => (
        <li key={code} title={label}>
          <span aria-hidden="true">{code}</span>
          <span className="sr-only">{label}</span>
          <time>{now ? clock.format(now) : "––:––"}</time>
        </li>
      ))}
    </ul>
  );
}
