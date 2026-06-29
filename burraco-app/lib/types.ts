export type BurracoTipo = "sporco" | "pulito" | "reale";

export interface Burraco {
  id: string;
  tipo: BurracoTipo;
  cardCount: number;
  note?: string;
}

export interface RoundTeamEntry {
  burrachi: Burraco[];
  chiusura: boolean;
  altriPunti: number;
}

export interface Round {
  id: string;
  timestamp: number;
  teamA: RoundTeamEntry;
  teamB: RoundTeamEntry;
}

export interface GameState {
  teamAName: string;
  teamBName: string;
  rounds: Round[];
}

export interface BurracoRilevato {
  cardCount: number;
  hasWild: boolean;
  isReale: boolean;
  confidence: "alta" | "media" | "bassa";
  descrizione: string;
}

export interface AnalisiFoto {
  burrachiRilevati: BurracoRilevato[];
  avvertenze?: string;
}
