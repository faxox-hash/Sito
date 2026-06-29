import type { GameState } from "./types";

const STORAGE_KEY = "burraco-scorer-game";

export function nuovoId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function partitaVuota(): GameState {
  return {
    teamAName: "Squadra A",
    teamBName: "Squadra B",
    rounds: [],
  };
}

export function caricaPartita(): GameState {
  if (typeof window === "undefined") return partitaVuota();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return partitaVuota();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.rounds)) return partitaVuota();
    return parsed as GameState;
  } catch {
    return partitaVuota();
  }
}

export function salvaPartita(state: GameState): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
