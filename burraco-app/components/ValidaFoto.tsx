"use client";

import { useRef, useState } from "react";
import { classificaBurraco, LABEL_BURRACO, PUNTI_BURRACO } from "@/lib/scoring";
import type { AnalisiFoto, Burraco, BurracoRilevato } from "@/lib/types";
import { nuovoId } from "@/lib/storage";

function ridimensionaImmagine(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Lettura foto non riuscita"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Immagine non valida"));
      img.onload = () => {
        const maxLato = 1280;
        const scala = Math.min(1, maxLato / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scala);
        canvas.height = Math.round(img.height * scala);
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas non disponibile"));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export default function ValidaFoto({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (burraco: Burraco) => void;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const [risultato, setRisultato] = useState<BurracoRilevato[] | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function gestisciFile(file: File) {
    setErrore(null);
    setRisultato(null);
    try {
      const dataUrl = await ridimensionaImmagine(file);
      setPreview(dataUrl);
      setLoading(true);
      const res = await fetch("/api/analyze-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Analisi non riuscita");
      }
      const analisi = data as AnalisiFoto;
      setRisultato(analisi.burrachiRilevati || []);
      if (analisi.avvertenze) setErrore(analisi.avvertenze);
    } catch (e: any) {
      setErrore(e?.message || "Qualcosa è andato storto, riprova o inserisci a mano.");
    } finally {
      setLoading(false);
    }
  }

  function aggiungiRilevato(r: BurracoRilevato) {
    const tipo = classificaBurraco(r.hasWild, r.isReale);
    onAdd({ id: nuovoId(), tipo, cardCount: r.cardCount, note: r.descrizione });
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Chiudi">
          ✕
        </button>
        <h2>Valida burraco da foto</h2>

        {!preview && (
          <div className="foto-zone">
            Scatta una foto del tavolo con le combinazioni calate. L&apos;AI cercherà le colonne
            con 7+ carte (burraco) e dirà se sono pulite, sporche o reali.
          </div>
        )}

        {preview && <img src={preview} className="foto-preview" alt="Foto del tavolo" />}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          capture="environment"
          style={{ display: "none" }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) gestisciFile(file);
          }}
        />

        <button className="btn btn-foto" onClick={() => inputRef.current?.click()}>
          {preview ? "Scatta/scegli un'altra foto" : "Scatta o carica una foto"}
        </button>

        {loading && <p className="spinner-text">Analisi della foto in corso…</p>}
        {errore && <div className="errore">{errore}</div>}

        {risultato && risultato.length === 0 && !loading && (
          <p className="note">
            Nessun burraco (7+ carte) riconosciuto con certezza nella foto. Puoi inserirlo a mano.
          </p>
        )}

        {risultato &&
          risultato.map((r, i) => {
            const tipo = classificaBurraco(r.hasWild, r.isReale);
            return (
              <div className="rilevato-card" key={i}>
                <div className="testa">
                  <strong>
                    {LABEL_BURRACO[tipo]} · {PUNTI_BURRACO[tipo]} pt
                  </strong>
                  <span className={`badge ${r.confidence}`}>affidabilità {r.confidence}</span>
                </div>
                <p className="note">{r.descrizione}</p>
                <button className="btn btn-secondary" onClick={() => aggiungiRilevato(r)}>
                  Aggiungi questo burraco
                </button>
              </div>
            );
          })}
      </div>
    </div>
  );
}
