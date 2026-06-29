import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

const SYSTEM_PROMPT = `Sei un assistente che osserva una foto di un tavolo di Burraco (gioco di carte italiano) e individua i "burraco", cioè le combinazioni calate sul tavolo con 7 o più carte.

Convenzione fisica usata dai giocatori: le combinazioni (gruppi o scale) vengono calate impilate in una colonna leggermente sfalsata; quando una combinazione raggiunge 7 o più carte ed è quindi un "burraco" chiuso, i giocatori spesso girano di 90 gradi (in orizzontale) le carte dalla settima in poi, così la colonna mostra un blocco di carte ruotate in fondo. Usa questo indizio visivo per riconoscere i burraco, ma valuta anche semplicemente il numero di carte impilate in ogni colonna/gruppo.

Per ogni burraco che individui con sufficiente chiarezza, determina:
- cardCount: numero approssimativo di carte nella colonna (minimo 7)
- hasWild: true se nella colonna è visibile un jolly oppure un 2 (le "pinelle", carte matte), false se non se ne vede nessuno (burraco pulito)
- isReale: true SOLO se riconosci una scala dello stesso seme che va dal Re all'Asso includendo anche un 2 naturale non usato come matta, senza alcun jolly/pinella
- confidence: "alta" | "media" | "bassa" in base a quanto sei sicuro della lettura
- descrizione: breve frase in italiano su cosa hai visto e dove (es. "colonna a sinistra, carte rosse, 8 carte con le ultime due ruotate")

Rispondi SOLO con un JSON valido in questo formato esatto, senza markdown e senza testo aggiuntivo:
{"burrachiRilevati": [{"cardCount": number, "hasWild": boolean, "isReale": boolean, "confidence": "alta"|"media"|"bassa", "descrizione": string}], "avvertenze": string | null}

Se la foto è poco chiara, buia, o non mostra chiaramente colonne di carte, restituisci un array vuoto e scrivi in "avvertenze" il motivo, suggerendo di riprovare o inserire i dati a mano. Non inventare burraco se non sei abbastanza sicuro: in caso di dubbio usa confidence "bassa" oppure omettilo.`;

export async function POST(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Manca la chiave ANTHROPIC_API_KEY sul server. Aggiungila nelle variabili d'ambiente di Vercel per usare l'analisi automatica della foto.",
      },
      { status: 500 }
    );
  }

  let image: string | undefined;
  try {
    const body = await req.json();
    image = body?.image;
  } catch {
    return NextResponse.json({ error: "Richiesta non valida" }, { status: 400 });
  }

  if (!image || typeof image !== "string" || !image.startsWith("data:image/")) {
    return NextResponse.json({ error: "Foto mancante o in formato non valido" }, { status: 400 });
  }

  const match = image.match(/^data:(image\/\w+);base64,(.+)$/);
  if (!match) {
    return NextResponse.json({ error: "Formato immagine non riconosciuto" }, { status: 400 });
  }
  const [, mediaType, base64Data] = match;

  const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: { type: "base64", media_type: mediaType, data: base64Data },
              },
              {
                type: "text",
                text: "Analizza questa foto del tavolo da burraco e restituisci il JSON richiesto.",
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json(
        { error: `Errore dal servizio AI (${response.status}): ${errText.slice(0, 300)}` },
        { status: 502 }
      );
    }

    const data = await response.json();
    const text: string = data?.content?.[0]?.text || "";
    const jsonText = text
      .trim()
      .replace(/^```(json)?/i, "")
      .replace(/```$/, "")
      .trim();

    let parsed: any;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      return NextResponse.json(
        { error: "Risposta AI non interpretabile, riprova o inserisci a mano." },
        { status: 502 }
      );
    }

    const burrachiRilevati = Array.isArray(parsed?.burrachiRilevati)
      ? parsed.burrachiRilevati
          .filter((b: any) => b && typeof b.cardCount === "number")
          .map((b: any) => ({
            cardCount: Math.max(7, Math.round(b.cardCount)),
            hasWild: Boolean(b.hasWild),
            isReale: Boolean(b.isReale),
            confidence: ["alta", "media", "bassa"].includes(b.confidence) ? b.confidence : "media",
            descrizione: typeof b.descrizione === "string" ? b.descrizione : "",
          }))
      : [];

    return NextResponse.json({
      burrachiRilevati,
      avvertenze: typeof parsed?.avvertenze === "string" ? parsed.avvertenze : undefined,
    });
  } catch (e: any) {
    return NextResponse.json(
      { error: "Errore di rete durante l'analisi della foto." },
      { status: 502 }
    );
  }
}
