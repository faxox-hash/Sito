"use client";

import { useState } from "react";
import { classificaBurraco, LABEL_BURRACO, PUNTI_BURRACO } from "@/lib/scoring";
import type { Burraco } from "@/lib/types";
import { nuovoId } from "@/lib/storage";

export default function AggiungiBurraco({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (burraco: Burraco) => void;
}) {
  const [cardCount, setCardCount] = useState(7);
  const [hasWild, setHasWild] = useState(false);
  const [isReale, setIsReale] = useState(false);

  const tipo = classificaBurraco(hasWild, isReale);
  const punti = PUNTI_BURRACO[tipo];

  function conferma() {
    onAdd({
      id: nuovoId(),
      tipo,
      cardCount,
    });
    onClose();
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Chiudi">
          ✕
        </button>
        <h2>Aggiungi burraco</h2>

        <div className="field">
          <label>Numero di carte nella colonna</label>
          <input
            type="number"
            min={7}
            value={cardCount}
            onChange={(e) => setCardCount(Math.max(7, Number(e.target.value) || 7))}
          />
        </div>

        <div className="field">
          <label>Contiene un 2 (pinella) o un jolly usati come "matta"?</label>
          <div className="toggle-row">
            <label>
              <input type="radio" checked={!hasWild} onChange={() => setHasWild(false)} />
              <span>No, è pulito</span>
            </label>
            <label>
              <input type="radio" checked={hasWild} onChange={() => setHasWild(true)} />
              <span>Sì, è sporco</span>
            </label>
          </div>
        </div>

        {!hasWild && (
          <div className="field">
            <label>È una scala reale Re→Asso con il 2 vero al suo posto?</label>
            <div className="toggle-row">
              <label>
                <input type="radio" checked={!isReale} onChange={() => setIsReale(false)} />
                <span>No</span>
              </label>
              <label>
                <input type="radio" checked={isReale} onChange={() => setIsReale(true)} />
                <span>Sì, reale</span>
              </label>
            </div>
          </div>
        )}

        <p style={{ textAlign: "center", fontWeight: 700, fontSize: "1.1rem" }}>
          {LABEL_BURRACO[tipo]} = {punti} punti
        </p>

        <button className="btn btn-primary" onClick={conferma}>
          Aggiungi {punti} punti
        </button>
      </div>
    </div>
  );
}
