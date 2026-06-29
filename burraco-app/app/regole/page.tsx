export const metadata = { title: "Regole del Burraco · Burraco Scorer" };

export default function Regole() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>📖 Regole del Burraco</h1>
        <nav>
          <a href="/">Dashboard</a>
        </nav>
      </header>

      <div className="regole">
        <h2>L&apos;obiettivo</h2>
        <p>
          Il Burraco si gioca di solito in coppie (2 contro 2) o anche a 3-4 giocatori singoli, con
          due mazzi da 54 carte (52 + 2 jolly) uniti, quindi 108 carte in tutto. Si vince
          raggiungendo un punteggio prefissato a fine partita (tipicamente 1.500, 2.000 o un
          numero di mani stabilito prima di iniziare).
        </p>

        <h2>Le carte matte ("pinelle")</h2>
        <p>
          I 2 di ogni seme e i 2 jolly sono carte matte: possono sostituire qualsiasi carta in una
          combinazione. Una combinazione che contiene almeno una carta matta si dice{" "}
          <strong>sporca</strong>; se non ne contiene nessuna si dice <strong>pulita</strong>.
        </p>

        <h2>Le combinazioni valide</h2>
        <ul>
          <li>
            <strong>Combinazione (tris/gruppo):</strong> almeno 3 carte dello stesso valore, di
            seme diverso.
          </li>
          <li>
            <strong>Sequenza (scala):</strong> almeno 3 carte dello stesso seme in ordine di
            valore consecutivo.
          </li>
          <li>
            In entrambi i casi, una combinazione può contenere al massimo lo stesso numero di
            carte matte rispetto a quelle "vere" già calate (regola comune: le matte non possono
            essere maggioranza).
          </li>
        </ul>

        <h2>Il burraco</h2>
        <p>
          Quando una combinazione raggiunge <strong>7 o più carte</strong> diventa un{" "}
          <strong>burraco</strong>, e viene chiuso fisicamente girando di taglio (in orizzontale)
          le carte dalla settima in poi, così resta visibile a tutti che quella colonna è completa.
          Un burraco può continuare a crescere anche dopo essere stato chiuso.
        </p>

        <table>
          <thead>
            <tr>
              <th>Tipo di burraco</th>
              <th>Condizione</th>
              <th>Punti</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Burraco pulito</td>
              <td>7+ carte, nessun jolly/2 usato come matta</td>
              <td>200</td>
            </tr>
            <tr>
              <td>Burraco sporco</td>
              <td>7+ carte, con almeno un jolly o 2 usato come matta</td>
              <td>100</td>
            </tr>
            <tr>
              <td>Burraco reale</td>
              <td>
                Scala dello stesso seme dal Re all&apos;Asso che include anche il 2 naturale (non
                usato come matta), senza jolly/pinelle
              </td>
              <td>300</td>
            </tr>
          </tbody>
        </table>

        <h2>Punteggio delle carte</h2>
        <p>
          Oltre al bonus del burraco, ogni carta calata sul tavolo (in qualsiasi combinazione, non
          solo nei burraco) vale dei punti che si somma al totale di fine mano:
        </p>
        <table>
          <thead>
            <tr>
              <th>Carta</th>
              <th>Valore</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Jolly</td>
              <td>30</td>
            </tr>
            <tr>
              <td>2 (pinella)</td>
              <td>20</td>
            </tr>
            <tr>
              <td>Asso</td>
              <td>15</td>
            </tr>
            <tr>
              <td>Re, Donna, Fante, 10, 9, 8</td>
              <td>10</td>
            </tr>
            <tr>
              <td>7, 6, 5, 4, 3</td>
              <td>5</td>
            </tr>
          </tbody>
        </table>

        <h2>Chiusura della mano</h2>
        <p>
          Una coppia/giocatore può "chiudere" la mano quando si libera di tutte le carte (l&apos;
          ultima scartandola oppure calandola), a condizione di aver calato almeno un burraco. Chi
          chiude ottiene un bonus di <strong>100 punti</strong>.
        </p>
        <p>
          Le carte rimaste in mano agli altri giocatori a fine mano vengono contate con gli stessi
          valori della tabella sopra, ma <strong>sottratte</strong> (sono un malus) dal punteggio
          di chi le ha ancora in mano.
        </p>

        <h2>Pescata e mazzetto</h2>
        <p>
          Ad ogni turno si pesca una carta dal mazzo (o si prende l&apos;intero mazzetto degli
          scarti, se l&apos;ultima carta scartata è utile e si rispettano le regole per prenderlo),
          poi si possono calare combinazioni e infine si scarta una carta per chiudere il turno. Il
          giocatore che pesca l&apos;ultima carta del mazzo, se nessuno ha chiuso, conclude la mano
          con la pescata: si contano i punti calati sul tavolo.
        </p>

        <h2>Come funziona questa app</h2>
        <p>
          Per ogni mano puoi registrare, per squadra: i <strong>burraco</strong> calati (pulito
          200 / sporco 100 / reale 300 — riconosciuti automaticamente da una foto oppure inseriti a
          mano), se la squadra ha <strong>chiuso</strong> la mano (+100), e un campo{" "}
          <strong>"altri punti"</strong> dove puoi aggiungere a mano il valore delle combinazioni
          aperte (3-6 carte) calate e sottrarre il malus delle carte rimaste in mano, secondo le
          tabelle qui sopra. L&apos;app somma tutto in automatico mano dopo mano.
        </p>
      </div>

      <p className="footer-link">
        <a href="/">← Torna alla Dashboard</a>
      </p>
    </div>
  );
}
