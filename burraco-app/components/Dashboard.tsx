"use client";

import { useEffect, useState } from "react";
import type { GameState, Round, RoundTeamEntry } from "@/lib/types";
import { totaleSquadraRound, totaliPartita } from "@/lib/scoring";
import { caricaPartita, nuovoId, partitaVuota, salvaPartita } from "@/lib/storage";
import SquadraPanel from "./SquadraPanel";

function entryVuota(): RoundTeamEntry {
  return { burrachi: [], chiusura: false, altriPunti: 0 };
}

export default function Dashboard() {
  const [game, setGame] = useState<GameState>(partitaVuota());
  const [teamA, setTeamA] = useState<RoundTeamEntry>(entryVuota());
  const [teamB, setTeamB] = useState<RoundTeamEntry>(entryVuota());
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    setGame(caricaPartita());
    setPronto(true);
  }, []);

  useEffect(() => {
    if (pronto) salvaPartita(game);
  }, [game, pronto]);

  const totali = totaliPartita(game.rounds);
  const totaleAVivo = totali.teamA + totaleSquadraRound(teamA);
  const totaleBVivo = totali.teamB + totaleSquadraRound(teamB);

  function concludiMano() {
    if (teamA.burrachi.length === 0 && teamB.burrachi.length === 0 && !teamA.chiusura && !teamB.chiusura && teamA.altriPunti === 0 && teamB.altriPunti === 0) {
      return;
    }
    const round: Round = {
      id: nuovoId(),
      timestamp: Date.now(),
      teamA,
      teamB,
    };
    setGame({ ...game, rounds: [...game.rounds, round] });
    setTeamA(entryVuota());
    setTeamB(entryVuota());
  }

  function rimuoviMano(id: string) {
    setGame({ ...game, rounds: game.rounds.filter((r) => r.id !== id) });
  }

  function nuovaPartita() {
    if (!window.confirm("Iniziare una nuova partita? Lo storico attuale verrà azzerato.")) return;
    setGame(partitaVuota());
    setTeamA(entryVuota());
    setTeamB(entryVuota());
  }

  if (!pronto) return null;

  return (
    <div className="app">
      <header className="app-header">
        <h1>🃏 Burraco Scorer</h1>
        <nav>
          <a href="/regole">Regole</a>
        </nav>
      </header>

      <div className="punteggio-totale">
        <div className="punteggio-box">
          <div className="nome">{game.teamAName}</div>
          <div className="valore">{totaleAVivo}</div>
        </div>
        <div className="punteggio-box">
          <div className="nome">{game.teamBName}</div>
          <div className="valore">{totaleBVivo}</div>
        </div>
      </div>

      <div className="squadre-grid">
        <SquadraPanel
          nome={game.teamAName}
          onNomeChange={(v) => setGame({ ...game, teamAName: v })}
          entry={teamA}
          onChange={setTeamA}
        />
        <SquadraPanel
          nome={game.teamBName}
          onNomeChange={(v) => setGame({ ...game, teamBName: v })}
          entry={teamB}
          onChange={setTeamB}
        />
      </div>

      <button className="btn btn-primary" onClick={concludiMano}>
        ✅ Concludi mano e salva
      </button>
      <button className="btn btn-secondary" onClick={nuovaPartita}>
        🔄 Nuova partita
      </button>

      <div className="storico">
        <h2>Storico mani ({game.rounds.length})</h2>
        {game.rounds.length === 0 && <p className="note">Nessuna mano conclusa ancora.</p>}
        {game.rounds
          .slice()
          .reverse()
          .map((r) => (
            <div className="storico-riga" key={r.id}>
              <span>
                {game.teamAName} {totaleSquadraRound(r.teamA)} – {totaleSquadraRound(r.teamB)}{" "}
                {game.teamBName}
              </span>
              <button onClick={() => rimuoviMano(r.id)}>elimina</button>
            </div>
          ))}
      </div>

      <p className="footer-link">
        <a href="/regole">Rivedi tutte le regole del burraco →</a>
      </p>
    </div>
  );
}
