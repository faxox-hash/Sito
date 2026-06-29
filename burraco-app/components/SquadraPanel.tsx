"use client";

import { useState } from "react";
import type { Burraco, RoundTeamEntry } from "@/lib/types";
import { LABEL_BURRACO, PUNTI_BURRACO } from "@/lib/scoring";
import AggiungiBurraco from "./AggiungiBurraco";
import ValidaFoto from "./ValidaFoto";

export default function SquadraPanel({
  nome,
  onNomeChange,
  entry,
  onChange,
}: {
  nome: string;
  onNomeChange: (v: string) => void;
  entry: RoundTeamEntry;
  onChange: (entry: RoundTeamEntry) => void;
}) {
  const [modale, setModale] = useState<"manuale" | "foto" | null>(null);

  function aggiungiBurraco(b: Burraco) {
    onChange({ ...entry, burrachi: [...entry.burrachi, b] });
  }

  function rimuoviBurraco(id: string) {
    onChange({ ...entry, burrachi: entry.burrachi.filter((b) => b.id !== id) });
  }

  return (
    <div className="squadra-panel">
      <input
        className="punteggio-box-input"
        value={nome}
        onChange={(e) => onNomeChange(e.target.value)}
        style={{
          width: "100%",
          border: "none",
          background: "transparent",
          fontWeight: 700,
          fontSize: "0.95rem",
          marginBottom: 8,
          padding: 0,
        }}
      />

      <button className="btn btn-foto" onClick={() => setModale("foto")}>
        📷 Valida da foto
      </button>
      <button className="btn btn-secondary" onClick={() => setModale("manuale")}>
        + Aggiungi burraco a mano
      </button>

      {entry.burrachi.map((b) => (
        <div className={`burraco-pill ${b.tipo}`} key={b.id}>
          <span>
            {LABEL_BURRACO[b.tipo]} · {PUNTI_BURRACO[b.tipo]} pt
          </span>
          <button onClick={() => rimuoviBurraco(b.id)} aria-label="Rimuovi">
            ✕
          </button>
        </div>
      ))}

      <div className="riga">
        <label>
          <input
            type="checkbox"
            checked={entry.chiusura}
            onChange={(e) => onChange({ ...entry, chiusura: e.target.checked })}
          />
          Ha chiuso la mano (+100)
        </label>
      </div>

      <div className="riga">
        <label htmlFor={`altri-${nome}`}>Altri punti (+/-)</label>
        <input
          id={`altri-${nome}`}
          type="number"
          value={entry.altriPunti}
          onChange={(e) => onChange({ ...entry, altriPunti: Number(e.target.value) || 0 })}
        />
      </div>

      {modale === "manuale" && (
        <AggiungiBurraco onClose={() => setModale(null)} onAdd={aggiungiBurraco} />
      )}
      {modale === "foto" && (
        <ValidaFoto onClose={() => setModale(null)} onAdd={aggiungiBurraco} />
      )}
    </div>
  );
}
