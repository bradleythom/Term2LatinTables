import { useState, useMemo, useEffect, useCallback, useRef } from "react";

// ─── VERB DATA ───
// forms: [1st s., 2nd s., 3rd s., 1st pl., 2nd pl., 3rd pl.]
const CONJ_WORDS = [
  // 1st Conjugation
  { word: "amo", inf: "amare", perf: "amavi", meaning: "to love", conj: "1st",
    present: ["amo","amas","amat","amamus","amatis","amant"],
    imperfect: ["amabam","amabas","amabat","amabamus","amabatis","amabant"],
    perfect: ["amavi","amavisti","amavit","amavimus","amavistis","amaverunt"] },
  { word: "do", inf: "dare", perf: "dedi", meaning: "to give", conj: "1st",
    present: ["do","das","dat","damus","datis","dant"],
    imperfect: ["dabam","dabas","dabat","dabamus","dabatis","dabant"],
    perfect: ["dedi","dedisti","dedit","dedimus","dedistis","dederunt"] },
  { word: "voco", inf: "vocare", perf: "vocavi", meaning: "to call", conj: "1st",
    present: ["voco","vocas","vocat","vocamus","vocatis","vocant"],
    imperfect: ["vocabam","vocabas","vocabat","vocabamus","vocabatis","vocabant"],
    perfect: ["vocavi","vocavisti","vocavit","vocavimus","vocavistis","vocaverunt"] },
  { word: "specto", inf: "spectare", perf: "spectavi", meaning: "to watch", conj: "1st",
    present: ["specto","spectas","spectat","spectamus","spectatis","spectant"],
    imperfect: ["spectabam","spectabas","spectabat","spectabamus","spectabatis","spectabant"],
    perfect: ["spectavi","spectavisti","spectavit","spectavimus","spectavistis","spectaverunt"] },
  { word: "ambulo", inf: "ambulare", perf: "ambulavi", meaning: "to walk", conj: "1st",
    present: ["ambulo","ambulas","ambulat","ambulamus","ambulatis","ambulant"],
    imperfect: ["ambulabam","ambulabas","ambulabat","ambulabamus","ambulabatis","ambulabant"],
    perfect: ["ambulavi","ambulavisti","ambulavit","ambulavimus","ambulavistis","ambulaverunt"] },
  { word: "festino", inf: "festinare", perf: "festinavi", meaning: "to hurry", conj: "1st",
    present: ["festino","festinas","festinat","festinamus","festinatis","festinant"],
    imperfect: ["festinabam","festinabas","festinabat","festinabamus","festinabatis","festinabant"],
    perfect: ["festinavi","festinavisti","festinavit","festinavimus","festinavistis","festinaverunt"] },
  { word: "supero", inf: "superare", perf: "superavi", meaning: "to overcome", conj: "1st",
    present: ["supero","superas","superat","superamus","superatis","superant"],
    imperfect: ["superabam","superabas","superabat","superabamus","superabatis","superabant"],
    perfect: ["superavi","superavisti","superavit","superavimus","superavistis","superaverunt"] },
  // 2nd Conjugation
  { word: "video", inf: "videre", perf: "vidi", meaning: "to see", conj: "2nd",
    present: ["video","vides","videt","videmus","videtis","vident"],
    imperfect: ["videbam","videbas","videbat","videbamus","videbatis","videbant"],
    perfect: ["vidi","vidisti","vidit","vidimus","vidistis","viderunt"] },
  { word: "habeo", inf: "habere", perf: "habui", meaning: "to have", conj: "2nd",
    present: ["habeo","habes","habet","habemus","habetis","habent"],
    imperfect: ["habebam","habebas","habebat","habebamus","habebatis","habebant"],
    perfect: ["habui","habuisti","habuit","habuimus","habuistis","habuerunt"] },
  { word: "maneo", inf: "manere", perf: "mansi", meaning: "to stay", conj: "2nd",
    present: ["maneo","manes","manet","manemus","manetis","manent"],
    imperfect: ["manebam","manebas","manebat","manebamus","manebatis","manebant"],
    perfect: ["mansi","mansisti","mansit","mansimus","mansistis","manserunt"] },
  // 3rd Conjugation
  { word: "ago", inf: "agere", perf: "egi", meaning: "to do", conj: "3rd",
    present: ["ago","agis","agit","agimus","agitis","agunt"],
    imperfect: ["agebam","agebas","agebat","agebamus","agebatis","agebant"],
    perfect: ["egi","egisti","egit","egimus","egistis","egerunt"] },
  { word: "scribo", inf: "scribere", perf: "scripsi", meaning: "to write", conj: "3rd",
    present: ["scribo","scribis","scribit","scribimus","scribitis","scribunt"],
    imperfect: ["scribebam","scribebas","scribebat","scribebamus","scribebatis","scribebant"],
    perfect: ["scripsi","scripsisti","scripsit","scripsimus","scripsistis","scripserunt"] },
  // 3rd-io Conjugation
  { word: "capio", inf: "capere", perf: "cepi", meaning: "to take", conj: "3rd-io",
    present: ["capio","capis","capit","capimus","capitis","capiunt"],
    imperfect: ["capiebam","capiebas","capiebat","capiebamus","capiebatis","capiebant"],
    perfect: ["cepi","cepisti","cepit","cepimus","cepistis","ceperunt"] },
  // 4th Conjugation
  { word: "audio", inf: "audire", perf: "audivi", meaning: "to hear", conj: "4th",
    present: ["audio","audis","audit","audimus","auditis","audiunt"],
    imperfect: ["audiebam","audiebas","audiebat","audiebamus","audiebatis","audiebant"],
    perfect: ["audivi","audivisti","audivit","audivimus","audivistis","audiverunt"] },
  { word: "venio", inf: "venire", perf: "veni", meaning: "to come", conj: "4th",
    present: ["venio","venis","venit","venimus","venitis","veniunt"],
    imperfect: ["veniebam","veniebas","veniebat","veniebamus","veniebatis","veniebant"],
    perfect: ["veni","venisti","venit","venimus","venistis","venerunt"] },
];

// ─── NOUN DATA (with dative) ───
// forms: [nom.s, acc.s, gen.s, dat.s, abl.s, nom.pl, acc.pl, gen.pl, dat.pl, abl.pl]
const DECL_WORDS = [
  // 1st Declension
  { word: "villa", gen: "villae", gender: "F.", decl: "1st", meaning: "house",
    forms: ["villa","villam","villae","villae","villa","villae","villas","villarum","villis","villis"] },
  { word: "puella", gen: "puellae", gender: "F.", decl: "1st", meaning: "girl",
    forms: ["puella","puellam","puellae","puellae","puella","puellae","puellas","puellarum","puellis","puellis"] },
  { word: "femina", gen: "feminae", gender: "F.", decl: "1st", meaning: "woman",
    forms: ["femina","feminam","feminae","feminae","femina","feminae","feminas","feminarum","feminis","feminis"] },
  { word: "turba", gen: "turbae", gender: "F.", decl: "1st", meaning: "crowd",
    forms: ["turba","turbam","turbae","turbae","turba","turbae","turbas","turbarum","turbis","turbis"] },
  { word: "pecunia", gen: "pecuniae", gender: "F.", decl: "1st", meaning: "money",
    forms: ["pecunia","pecuniam","pecuniae","pecuniae","pecunia","pecuniae","pecunias","pecuniarum","pecuniis","pecuniis"] },
  { word: "fabula", gen: "fabulae", gender: "F.", decl: "1st", meaning: "story",
    forms: ["fabula","fabulam","fabulae","fabulae","fabula","fabulae","fabulas","fabularum","fabulis","fabulis"] },
  // 2nd Declension
  { word: "amicus", gen: "amici", gender: "M.", decl: "2nd", meaning: "friend",
    forms: ["amicus","amicum","amici","amico","amico","amici","amicos","amicorum","amicis","amicis"] },
  { word: "servus", gen: "servi", gender: "M.", decl: "2nd", meaning: "slave",
    forms: ["servus","servum","servi","servo","servo","servi","servos","servorum","servis","servis"] },
  { word: "libertus", gen: "liberti", gender: "M.", decl: "2nd", meaning: "freedman",
    forms: ["libertus","libertum","liberti","liberto","liberto","liberti","libertos","libertorum","libertis","libertis"] },
  { word: "anulus", gen: "anuli", gender: "M.", decl: "2nd", meaning: "ring",
    forms: ["anulus","anulum","anuli","anulo","anulo","anuli","anulos","anulorum","anulis","anulis"] },
  // 3rd Declension
  { word: "leo", gen: "leonis", gender: "M.", decl: "3rd", meaning: "lion",
    forms: ["leo","leonem","leonis","leoni","leone","leones","leones","leonum","leonibus","leonibus"] },
  { word: "fur", gen: "furis", gender: "M.", decl: "3rd", meaning: "thief",
    forms: ["fur","furem","furis","furi","fure","fures","fures","furum","furibus","furibus"] },
  { word: "urbs", gen: "urbis", gender: "F.", decl: "3rd", meaning: "city",
    forms: ["urbs","urbem","urbis","urbi","urbe","urbes","urbes","urbium","urbibus","urbibus"] },
];

const PERSONS_LABELS = ["1st", "2nd", "3rd"];
const NOUN_CASES = ["Nom", "Acc", "Gen", "Dat", "Abl"];
const TENSES = ["present", "imperfect", "perfect"];
const CONJ_TYPES = ["1st", "2nd", "3rd", "3rd-io", "4th"];

function shuffle(a) {
  const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b;
}

// ─── STREAK BAR ───
function StreakBar({ streak, best }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, marginBottom: 8 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <span style={{ fontSize: 15 }}>🔥</span>
        <span style={{ fontSize: 13, fontWeight: 700, color: streak >= 3 ? "#e94560" : "#1a1a2e" }}>{streak}</span>
        <span style={{ fontSize: 10, color: "#aaa" }}>streak</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <span style={{ fontSize: 13 }}>⭐</span>
        <span style={{ fontSize: 13, fontWeight: 600, color: "#0f3460" }}>{best}</span>
        <span style={{ fontSize: 10, color: "#aaa" }}>best</span>
      </div>
    </div>
  );
}

// ─── GENERIC TABLE CELL ───
function TableCell({ cellKey, answer, placeholder, answers, onSubmit, inputRef, active }) {
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState(null);
  const result = answers[cellKey];
  const localRef = useRef(null);
  const ref = active ? inputRef : localRef;

  useEffect(() => {
    if (active && ref.current) ref.current.focus();
  }, [active]);

  if (result) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 4, minHeight: 30 }}>
        <span style={{ fontWeight: 700, color: result.correct ? "#28a745" : "#e94560", fontSize: 12 }}>
          {result.correct ? "✓" : "✗"}
        </span>
        <span style={{ fontFamily: "'Palatino', serif", fontWeight: 700, fontSize: 13, color: result.correct ? "#1a1a2e" : "#e94560" }}>
          {result.correct ? result.answer : (
            <><span style={{ textDecoration: "line-through", marginRight: 4 }}>{result.chosen}</span><span style={{ color: "#28a745" }}>{result.answer}</span></>
          )}
        </span>
      </div>
    );
  }

  const handleSubmit = () => {
    if (!input.trim() || feedback) return;
    const correct = input.trim().toLowerCase() === answer.toLowerCase();
    setFeedback(correct ? "correct" : "wrong");
    onSubmit(cellKey, input.trim(), answer, correct);
    setTimeout(() => setFeedback(null), 600);
  };

  return (
    <div style={{ display: "flex", gap: 5, alignItems: "center", minHeight: 30 }}>
      <input
        ref={ref}
        type="text"
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={e => e.key === "Enter" && handleSubmit()}
        disabled={!!feedback}
        placeholder={placeholder}
        style={{
          width: "100%", maxWidth: 130, padding: "5px 8px",
          border: `2px solid ${feedback === "correct" ? "#28a745" : feedback === "wrong" ? "#e94560" : active ? "#0f3460" : "#ccc"}`,
          borderRadius: 7, fontSize: 13, fontFamily: "'Palatino', serif",
          outline: "none",
          background: feedback === "correct" ? "#d4edda" : feedback === "wrong" ? "#f8d7da" : "#fff",
          transition: "all 0.2s",
        }}
      />
      {!feedback && (
        <button onClick={handleSubmit} style={{
          padding: "5px 10px", borderRadius: 7, border: "none",
          background: "#1a1a2e", color: "#fff", fontSize: 11,
          fontWeight: 600, cursor: "pointer", flexShrink: 0,
        }}>→</button>
      )}
    </div>
  );
}

// ─── VERB TABLE GAME ───
function VerbGame({ onWeak, tenseFilter, conjFilter }) {
  const pool = useMemo(() => {
    let p = CONJ_WORDS;
    if (conjFilter !== "all") p = p.filter(w => w.conj === conjFilter);
    return p.length > 0 ? p : CONJ_WORDS;
  }, [conjFilter]);

  const pickTense = () => tenseFilter === "all" ? TENSES[Math.floor(Math.random() * 3)] : tenseFilter;

  const [wordIdx, setWordIdx] = useState(() => Math.floor(Math.random() * pool.length));
  const [tense, setTense] = useState(pickTense);
  const [answers, setAnswers] = useState({});
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [totalRight, setTotalRight] = useState(0);
  const [totalDone, setTotalDone] = useState(0);
  const [activeCell, setActiveCell] = useState("0-s");
  const [roundKey, setRoundKey] = useState(0);
  const inputRef = useRef(null);

  const w = pool[wordIdx] || pool[0];
  const forms = w[tense];
  const totalCells = 6;
  const answeredCount = Object.keys(answers).length;
  const done = answeredCount >= totalCells;
  const score = Object.values(answers).filter(a => a.correct).length;

  useEffect(() => {
    const nt = pickTense();
    setTense(nt);
    setWordIdx(Math.floor(Math.random() * pool.length));
    setAnswers({}); setActiveCell("0-s"); setRoundKey(k => k + 1);
  }, [tenseFilter, conjFilter, pool.length]);

  const nextRound = () => {
    const nt = pickTense();
    let ni = Math.floor(Math.random() * pool.length);
    while (ni === wordIdx && pool.length > 1) ni = Math.floor(Math.random() * pool.length);
    setWordIdx(ni); setTense(nt); setAnswers({}); setActiveCell("0-s"); setRoundKey(k => k + 1);
  };

  // Default order: singular down then plural down
  const cellOrder = ["0-s","1-s","2-s","0-p","1-p","2-p"];

  const findNextCell = (currentKey, updatedAnswers) => {
    const curIdx = cellOrder.indexOf(currentKey);
    for (let offset = 1; offset <= cellOrder.length; offset++) {
      const next = cellOrder[(curIdx + offset) % cellOrder.length];
      if (!updatedAnswers[next]) return next;
    }
    return null;
  };

  const onSubmit = (key, chosen, answer, correct) => {
    setAnswers(prev => {
      const updated = { ...prev, [key]: { chosen, answer, correct } };
      const next = findNextCell(key, updated);
      if (next) setTimeout(() => setActiveCell(next), 650);
      return updated;
    });
    if (correct) {
      const ns = streak + 1; setStreak(ns);
      if (ns > bestStreak) setBestStreak(ns);
      setTotalRight(r => r + 1);
    } else {
      setStreak(0);
      const [row, col] = key.split("-");
      onWeak(`${w.word}-${tense}-${PERSONS_LABELS[row]} ${col === "s" ? "s." : "pl."}`);
    }
    setTotalDone(d => d + 1);
  };

  const tenseLabel = tense.charAt(0).toUpperCase() + tense.slice(1);

  return (
    <div>
      <StreakBar streak={streak} best={bestStreak} />
      {totalDone > 0 && (
        <div style={{ textAlign: "center", marginBottom: 8 }}>
          <span style={{ fontSize: 11, color: "#888" }}>Overall: {totalRight}/{totalDone} ({Math.round(totalRight / totalDone * 100)}%)</span>
        </div>
      )}

      <div style={{ background: "linear-gradient(135deg, #1a1a2e, #0f3460)", borderRadius: 14, padding: "14px 18px", textAlign: "center", marginBottom: 14, color: "#fff", position: "relative" }}>
        <div style={{ fontSize: 10, opacity: 0.6, textTransform: "uppercase", letterSpacing: 1, marginBottom: 3 }}>
          {w.conj} Conjugation · {tenseLabel} Tense
        </div>
        <div style={{ fontSize: 22, fontWeight: 800, fontFamily: "'Palatino', serif" }}>
          {w.word}, {w.inf}, {w.perf}
        </div>
        <div style={{ fontSize: 12, opacity: 0.7, marginTop: 2 }}>{w.meaning}</div>
        <button onClick={nextRound} style={skipBtnStyle}>Skip →</button>
      </div>

      <table key={roundKey} style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead>
          <tr style={{ background: "#1a1a2e", color: "#fff" }}>
            <th style={{ ...ths, width: 55 }}>Person</th>
            <th style={ths}>Sing.</th>
            <th style={ths}>Plur.</th>
          </tr>
        </thead>
        <tbody>
          {PERSONS_LABELS.map((p, ri) => (
            <tr key={ri} style={{ background: ri % 2 === 0 ? "#fafafa" : "#fff" }}>
              <td style={{ ...tds, fontWeight: 700, color: "#1a1a2e", fontSize: 12 }}>{p}</td>
              {["s", "p"].map((col, ci) => {
                const cellKey = `${ri}-${col}`;
                const formIdx = col === "s" ? ri : ri + 3;
                const isActive = activeCell === cellKey && !answers[cellKey];
                return (
                  <td key={ci} style={{ ...tds, background: answers[cellKey] ? (answers[cellKey].correct ? "#d4edda" : "#f8d7da") : isActive ? "#f0f0f8" : "inherit", cursor: answers[cellKey] ? "default" : "pointer" }}
                    onClick={() => { if (!answers[cellKey]) setActiveCell(cellKey); }}>
                    <TableCell cellKey={cellKey} answer={forms[formIdx]} placeholder={`${w.word}…`} answers={answers} onSubmit={onSubmit} inputRef={inputRef} active={isActive} />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {done && (
        <div style={{ textAlign: "center", marginTop: 14 }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: "#1a1a2e", marginBottom: 4 }}>
            {score}/{totalCells} {score === totalCells ? "🏆" : score >= 4 ? "👏" : "💪"}
          </div>
          <button onClick={nextRound} style={nextBtnStyle}>Next Word →</button>
        </div>
      )}
    </div>
  );
}

// ─── NOUN TABLE GAME ───
function NounGame({ onWeak, declFilter }) {
  const pool = useMemo(() => {
    if (declFilter === "all") return DECL_WORDS;
    return DECL_WORDS.filter(w => w.decl === declFilter);
  }, [declFilter]);

  const [wordIdx, setWordIdx] = useState(() => Math.floor(Math.random() * pool.length));
  const [answers, setAnswers] = useState({});
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [totalRight, setTotalRight] = useState(0);
  const [totalDone, setTotalDone] = useState(0);
  const [activeCell, setActiveCell] = useState("0-s");
  const [roundKey, setRoundKey] = useState(0);
  const inputRef = useRef(null);

  const w = pool[wordIdx] || pool[0];
  const numCases = NOUN_CASES.length; // 5
  const totalCells = numCases * 2; // 10
  const answeredCount = Object.keys(answers).length;
  const done = answeredCount >= totalCells;
  const score = Object.values(answers).filter(a => a.correct).length;

  useEffect(() => {
    setWordIdx(Math.floor(Math.random() * pool.length));
    setAnswers({}); setActiveCell("0-s"); setRoundKey(k => k + 1);
  }, [declFilter, pool.length]);

  const nextRound = () => {
    let ni = Math.floor(Math.random() * pool.length);
    while (ni === wordIdx && pool.length > 1) ni = Math.floor(Math.random() * pool.length);
    setWordIdx(ni); setAnswers({}); setActiveCell("0-s"); setRoundKey(k => k + 1);
  };

  // Default order: singular down then plural down
  const cellOrder = [];
  for (let i = 0; i < numCases; i++) cellOrder.push(`${i}-s`);
  for (let i = 0; i < numCases; i++) cellOrder.push(`${i}-p`);

  const findNextCell = (currentKey, updatedAnswers) => {
    const curIdx = cellOrder.indexOf(currentKey);
    for (let offset = 1; offset <= cellOrder.length; offset++) {
      const next = cellOrder[(curIdx + offset) % cellOrder.length];
      if (!updatedAnswers[next]) return next;
    }
    return null;
  };

  // forms: [nom.s(0), acc.s(1), gen.s(2), dat.s(3), abl.s(4), nom.pl(5), acc.pl(6), gen.pl(7), dat.pl(8), abl.pl(9)]
  const getFormIdx = (row, col) => col === "s" ? row : numCases + row;

  const onSubmit = (key, chosen, answer, correct) => {
    setAnswers(prev => {
      const updated = { ...prev, [key]: { chosen, answer, correct } };
      const next = findNextCell(key, updated);
      if (next) setTimeout(() => setActiveCell(next), 650);
      return updated;
    });
    if (correct) {
      const ns = streak + 1; setStreak(ns);
      if (ns > bestStreak) setBestStreak(ns);
      setTotalRight(r => r + 1);
    } else {
      setStreak(0);
      const [row, col] = key.split("-");
      onWeak(`${w.word}-${NOUN_CASES[row]} ${col === "s" ? "s." : "pl."}`);
    }
    setTotalDone(d => d + 1);
  };

  return (
    <div>
      <StreakBar streak={streak} best={bestStreak} />
      {totalDone > 0 && (
        <div style={{ textAlign: "center", marginBottom: 8 }}>
          <span style={{ fontSize: 11, color: "#888" }}>Overall: {totalRight}/{totalDone} ({Math.round(totalRight / totalDone * 100)}%)</span>
        </div>
      )}

      <div style={{ background: "linear-gradient(135deg, #1a1a2e, #0f3460)", borderRadius: 14, padding: "14px 18px", textAlign: "center", marginBottom: 14, color: "#fff", position: "relative" }}>
        <div style={{ fontSize: 10, opacity: 0.6, textTransform: "uppercase", letterSpacing: 1, marginBottom: 3 }}>
          {w.decl} Declension · {w.gender}
        </div>
        <div style={{ fontSize: 22, fontWeight: 800, fontFamily: "'Palatino', serif" }}>
          {w.word}, {w.gen}
        </div>
        <div style={{ fontSize: 12, opacity: 0.7, marginTop: 2 }}>{w.meaning}</div>
        <button onClick={nextRound} style={skipBtnStyle}>Skip →</button>
      </div>

      <table key={roundKey} style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead>
          <tr style={{ background: "#1a1a2e", color: "#fff" }}>
            <th style={{ ...ths, width: 55 }}>Case</th>
            <th style={ths}>Sing.</th>
            <th style={ths}>Plur.</th>
          </tr>
        </thead>
        <tbody>
          {NOUN_CASES.map((c, ri) => (
            <tr key={ri} style={{ background: ri % 2 === 0 ? "#fafafa" : "#fff" }}>
              <td style={{ ...tds, fontWeight: 700, color: "#1a1a2e", fontSize: 12 }}>{c}</td>
              {["s", "p"].map((col, ci) => {
                const cellKey = `${ri}-${col}`;
                const formIdx = getFormIdx(ri, col);
                const isActive = activeCell === cellKey && !answers[cellKey];
                return (
                  <td key={ci} style={{ ...tds, background: answers[cellKey] ? (answers[cellKey].correct ? "#d4edda" : "#f8d7da") : isActive ? "#f0f0f8" : "inherit", cursor: answers[cellKey] ? "default" : "pointer" }}
                    onClick={() => { if (!answers[cellKey]) setActiveCell(cellKey); }}>
                    <TableCell cellKey={cellKey} answer={w.forms[formIdx]} placeholder={`${w.word}…`} answers={answers} onSubmit={onSubmit} inputRef={inputRef} active={isActive} />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {done && (
        <div style={{ textAlign: "center", marginTop: 14 }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: "#1a1a2e", marginBottom: 4 }}>
            {score}/{totalCells} {score === totalCells ? "🏆" : score >= 7 ? "👏" : "💪"}
          </div>
          <button onClick={nextRound} style={nextBtnStyle}>Next Word →</button>
        </div>
      )}
    </div>
  );
}

// ─── WEAK SPOTS ───
function WeakSpots({ weakMap }) {
  const sorted = Object.entries(weakMap).sort((a, b) => b[1] - a[1]);
  if (sorted.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: 40 }}>
        <div style={{ fontSize: 36, marginBottom: 8 }}>🎉</div>
        <div style={{ fontSize: 16, fontWeight: 600, color: "#1a1a2e" }}>No weak spots yet!</div>
        <p style={{ color: "#888", fontSize: 13 }}>Play some rounds — wrong answers will appear here.</p>
      </div>
    );
  }
  return (
    <div>
      <div style={{ textAlign: "center", marginBottom: 12 }}>
        <div style={{ fontSize: 11, color: "#e94560", fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>
          {sorted.length} weak spot{sorted.length !== 1 ? "s" : ""}
        </div>
      </div>
      <div style={{ maxWidth: 420, margin: "0 auto" }}>
        {sorted.map(([key, count], i) => {
          const barW = Math.min(100, (count / sorted[0][1]) * 100);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <div style={{ flex: 1, fontSize: 11, fontWeight: 600, fontFamily: "'Palatino', serif", color: "#1a1a2e" }}>{key}</div>
              <div style={{ width: 80, height: 8, background: "#eee", borderRadius: 4, overflow: "hidden" }}>
                <div style={{ width: `${barW}%`, height: "100%", background: count >= 3 ? "#e94560" : "#f0a500", borderRadius: 4 }} />
              </div>
              <div style={{ fontSize: 10, color: "#888", width: 22, textAlign: "right" }}>×{count}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── STYLES ───
const ths = { padding: "7px 8px", fontSize: 11, textAlign: "left", fontWeight: 600 };
const tds = { padding: "6px 8px", borderBottom: "1px solid #eee", fontSize: 13, verticalAlign: "middle" };
const nextBtnStyle = { padding: "11px 26px", borderRadius: 12, border: "none", background: "#1a1a2e", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" };
const skipBtnStyle = { position: "absolute", top: 10, right: 12, background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)", color: "#fff", borderRadius: 8, padding: "5px 10px", fontSize: 10, fontWeight: 600, cursor: "pointer", opacity: 0.8 };

function FilterBtn({ active, label, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding: "5px 10px", borderRadius: 8, border: "none",
      background: active ? "#e94560" : "#eee",
      color: active ? "#fff" : "#666",
      fontSize: 10, fontWeight: 600, cursor: "pointer",
    }}>{label}</button>
  );
}

// ─── MAIN ───
export default function App() {
  const [mode, setMode] = useState("verbs");
  const [tenseFilter, setTenseFilter] = useState("all");
  const [conjFilter, setConjFilter] = useState("all");
  const [declFilter, setDeclFilter] = useState("all");
  const [weakMap, setWeakMap] = useState({});

  const onWeak = useCallback((key) => {
    setWeakMap(prev => ({ ...prev, [key]: (prev[key] || 0) + 1 }));
  }, []);

  const weakCount = Object.keys(weakMap).length;

  return (
    <div style={{ minHeight: "100vh", fontFamily: "'Helvetica Neue', sans-serif", background: "linear-gradient(180deg, #f8f8fc, #eeeef6)", padding: "18px 10px" }}>
      <div style={{ maxWidth: 520, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 12 }}>
          <h1 style={{ fontSize: 19, fontWeight: 800, color: "#1a1a2e", margin: 0, fontFamily: "'Palatino', serif" }}>Latin Table Challenge</h1>
          <p style={{ color: "#888", fontSize: 10, margin: "2px 0 0" }}>Conjugations I–IV · Declensions 1–3</p>
        </div>

        {/* Mode tabs */}
        <div style={{ display: "flex", gap: 3, background: "#e4e4ee", borderRadius: 12, padding: 3, marginBottom: 10 }}>
          {[["verbs", "Conjugate"], ["nouns", "Decline"], ["weak", "Weak Spots"]].map(([m, l]) => (
            <button key={m} onClick={() => setMode(m)} style={{
              flex: 1, padding: "8px 4px", borderRadius: 10, border: "none",
              background: mode === m ? "#1a1a2e" : "transparent",
              color: mode === m ? "#fff" : "#666", fontSize: 12, fontWeight: 600, cursor: "pointer",
              position: "relative",
            }}>
              {l}
              {m === "weak" && weakCount > 0 && (
                <span style={{ position: "absolute", top: -2, right: -2, background: "#e94560", color: "#fff", borderRadius: 8, fontSize: 9, fontWeight: 700, padding: "1px 5px", minWidth: 14, textAlign: "center" }}>{weakCount}</span>
              )}
            </button>
          ))}
        </div>

        {/* Verb filters */}
        {mode === "verbs" && (
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", gap: 3, justifyContent: "center", marginBottom: 6, flexWrap: "wrap" }}>
              {[["all","All Tenses"],["present","Present"],["imperfect","Imperfect"],["perfect","Perfect"]].map(([t,l]) => (
                <FilterBtn key={t} active={tenseFilter===t} label={l} onClick={() => setTenseFilter(t)} />
              ))}
            </div>
            <div style={{ display: "flex", gap: 3, justifyContent: "center", flexWrap: "wrap" }}>
              {[["all","All Conj."],["1st","1st"],["2nd","2nd"],["3rd","3rd"],["3rd-io","3rd-io"],["4th","4th"]].map(([c,l]) => (
                <FilterBtn key={c} active={conjFilter===c} label={l} onClick={() => setConjFilter(c)} />
              ))}
            </div>
          </div>
        )}

        {/* Noun filters */}
        {mode === "nouns" && (
          <div style={{ display: "flex", gap: 3, justifyContent: "center", marginBottom: 12, flexWrap: "wrap" }}>
            {[["all","All Decl."],["1st","1st"],["2nd","2nd"],["3rd","3rd"]].map(([d,l]) => (
              <FilterBtn key={d} active={declFilter===d} label={l} onClick={() => setDeclFilter(d)} />
            ))}
          </div>
        )}

        {/* Content */}
        <div key={`${mode}-${tenseFilter}-${conjFilter}-${declFilter}`}>
          {mode === "verbs" && <VerbGame onWeak={onWeak} tenseFilter={tenseFilter} conjFilter={conjFilter} />}
          {mode === "nouns" && <NounGame onWeak={onWeak} declFilter={declFilter} />}
          {mode === "weak" && <WeakSpots weakMap={weakMap} />}
        </div>
      </div>
    </div>
  );
}
