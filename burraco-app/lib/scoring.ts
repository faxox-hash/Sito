import type { Burraco, BurracoTipo, RoundTeamEntry, Round } from "./types";

export const PUNTI_BURRACO: Record<BurracoTipo, number> = {
  sporco: 100,
  pulito: 200,
  reale: 300,
};

export const PUNTI_CHIUSURA = 100;

export const VALORE_CARTE = {
  jolly: 30,
  pinella: 20,
  asso: 15,
  figureE10_9_8: 10,
  bassaDa7a3: 5,
} as const;

export const LABEL_BURRACO: Record<BurracoTipo, string> = {
  pulito: "Burraco pulito",
  sporco: "Burraco sporco",
  reale: "Burraco reale",
};

export function classificaBurraco(hasWild: boolean, isReale: boolean): BurracoTipo {
  if (isReale && !hasWild) return "reale";
  return hasWild ? "sporco" : "pulito";
}

export function puntiSingoloBurraco(b: Burraco): number {
  return PUNTI_BURRACO[b.tipo];
}

export function totaleSquadraRound(entry: RoundTeamEntry): number {
  const burrachiTotal = entry.burrachi.reduce((sum, b) => sum + puntiSingoloBurraco(b), 0);
  const chiusuraTotal = entry.chiusura ? PUNTI_CHIUSURA : 0;
  return burrachiTotal + chiusuraTotal + (entry.altriPunti || 0);
}

export function totaliPartita(rounds: Round[]) {
  return rounds.reduce(
    (acc, r) => {
      acc.teamA += totaleSquadraRound(r.teamA);
      acc.teamB += totaleSquadraRound(r.teamB);
      return acc;
    },
    { teamA: 0, teamB: 0 }
  );
}
