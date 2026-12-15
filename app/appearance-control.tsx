"use client";

import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import { useEffect, useSyncExternalStore } from "react";
import {
  APPEARANCE_KEY,
  type AppearanceChoice,
  applyStoredTheme,
  normalizeChoice,
} from "@/lib/appearance";

const APPEARANCE_EVENT = "startlist-appearance";

const choices: { value: AppearanceChoice; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

function subscribe(onChange: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onMedia = () => {
    const stored = localStorage.getItem(APPEARANCE_KEY);
    if (normalizeChoice(stored) === "system") applyStoredTheme(stored);
    onChange();
  };
  media.addEventListener("change", onMedia);
  window.addEventListener(APPEARANCE_EVENT, onChange);
  return () => {
    media.removeEventListener("change", onMedia);
    window.removeEventListener(APPEARANCE_EVENT, onChange);
  };
}

function storedChoice(): AppearanceChoice {
  return normalizeChoice(localStorage.getItem(APPEARANCE_KEY));
}

export function AppearanceControl() {
  const choice = useSyncExternalStore(subscribe, storedChoice, () => "system");

  useEffect(() => {
    applyStoredTheme(localStorage.getItem(APPEARANCE_KEY));
  }, [choice]);

  function choose(next: AppearanceChoice) {
    localStorage.setItem(APPEARANCE_KEY, next);
    applyStoredTheme(next);
    window.dispatchEvent(new Event(APPEARANCE_EVENT));
  }

  return (
    <SegmentedControl
      aria-label="Appearance"
      value={choice}
      onValueChange={(next) => {
        if (next === "light" || next === "dark" || next === "system") choose(next);
      }}
    >
      <SegmentedControlIndicator />
      {choices.map((option) => (
        <SegmentedControlItem key={option.value} value={option.value}>
          {option.label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}
