import { useState, useEffect } from "react";

const PHASES = [
  {
    id: "defaults",
    name: "BREAK DEFAULTS",
    short: "DEFAULTS",
    days: [1, 7],
    accent: "#c4532a",
    tasks: [
      "One headphone out for your full gym session. That's it.",
      "Make real eye contact with one stranger and hold it instead of looking away.",
      "Reply same-day to one message you've been sitting on.",
      "At the gym, go beyond a nod — say something brief to someone.",
      "One headphone out, no phone between sets for 10 minutes.",
      "Smile at a stranger first, before they acknowledge you.",
      "Reply to two messages you've been sitting on. Both. Today.",
    ],
  },
  {
    id: "start",
    name: "START SOMETHING",
    short: "INITIATE",
    days: [8, 17],
    accent: "#d4920a",
    tasks: [
      "Make one genuine comment to a stranger in a natural context — grocery store, campus, anywhere.",
      "Ask someone at the gym a functional question. 'You using this?' counts.",
      "Comment on something in your environment to whoever's nearby.",
      "Start a conversation that has no transactional reason. Just because.",
      "Ask a follow-up question after someone answers you. Don't let it die.",
      "Make one genuine comment to a stranger. Same as day 8. The rep matters.",
      "At the gym, go one exchange deeper than you normally would.",
      "Talk to someone while waiting in line. It doesn't need to go anywhere.",
      "Ask someone on campus or at work something beyond small talk.",
      "One real conversation started from scratch. No exit plan.",
    ],
  },
  {
    id: "sustain",
    name: "SUSTAIN",
    short: "SUSTAIN",
    days: [18, 30],
    accent: "#2a7a4a",
    tasks: [
      "Keep a conversation going past the first natural exit point.",
      "Revisit someone you've already talked to this week.",
      "Make one concrete plan with someone you've been vague with.",
      "Start a conversation at the gym with someone who seems open.",
      "Keep a conversation going past two exchanges.",
      "Reach out to someone you haven't talked to in a while.",
      "Say yes to something social you'd normally quietly decline.",
      "Initiate plans. Don't wait to be invited.",
      "Have one conversation where you're actually present, not performing.",
      "Revisit someone new from earlier in the challenge.",
      "Start a conversation with zero opener planned. Just go.",
      "Make plans for something specific within the next two weeks.",
      "Write three sentences: who you were on day 1 vs right now.",
    ],
  },
];

const getAllTasks = () => {
  const tasks = [];
  PHASES.forEach((phase) => {
    phase.tasks.forEach((task, i) => {
      tasks.push({ day: phase.days[0] + i, task, phase });
    });
  });
  return tasks;
};

const ALL_TASKS = getAllTasks();
const getPhaseForDay = (day) => PHASES.find((p) => day >= p.days[0] && day <= p.days[1]) || PHASES[2];
const getTaskForDay = (day) => ALL_TASKS.find((t) => t.day === day) || { task: "Free day — follow whatever pulled you.", phase: PHASES[2] };

export default function App() {
  const [startDate, setStartDate] = useState(null);
  const [logs, setLogs] = useState({});
  const [note, setNote] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState("today");

  useEffect(() => {
    try {
      const sd = localStorage.getItem("sc-start");
      const lg = localStorage.getItem("sc-logs");
      if (sd) setStartDate(sd);
      if (lg) setLogs(JSON.parse(lg));
    } catch (e) {}
    setLoaded(true);
  }, []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayKey = today.toISOString().split("T")[0];
  const currentDay = startDate
    ? Math.min(30, Math.max(1, Math.floor((today - new Date(startDate)) / 86400000) + 1))
    : null;
  const phase = currentDay ? getPhaseForDay(currentDay) : null;
  const taskData = currentDay ? getTaskForDay(currentDay) : null;
  const todayLog = logs[todayKey];
  const completedCount = Object.values(logs).filter((l) => l.completed).length;
  const pct = startDate ? Math.round((completedCount / 30) * 100) : 0;

  const getStreak = () => {
    if (!startDate) return 0;
    let streak = 0;
    const check = new Date(today);
    for (let i = 0; i < 30; i++) {
      const key = check.toISOString().split("T")[0];
      if (logs[key]?.completed) { streak++; check.setDate(check.getDate() - 1); } else break;
    }
    return streak;
  };
  const streak = getStreak();

  const saveStart = () => {
    const d = new Date().toISOString();
    setStartDate(d);
    try { localStorage.setItem("sc-start", d); } catch (e) {}
  };

  const completeDay = (completed) => {
    const updated = { ...logs, [todayKey]: { completed, note, day: currentDay } };
    setLogs(updated);
    setNote("");
    try { localStorage.setItem("sc-logs", JSON.stringify(updated)); } catch (e) {}
  };

  if (!loaded) return <div style={{ background: "#f4efe6", minHeight: "100vh" }} />;

  const accent = phase?.accent || "#c4532a";

  return (
    <div style={{ background: "#f4efe6", minHeight: "100vh", fontFamily: "'Instrument Serif', serif", color: "#141210", overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Instrument+Serif:ital@0;1&family=Barlow+Condensed:wght@400;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        textarea { resize: none; -webkit-appearance: none; }
        .btn-main { transition: transform 0.12s; cursor: pointer; -webkit-tap-highlight-color: transparent; }
        .btn-main:active { transform: scale(0.97); }
        .tab { transition: background 0.15s, color 0.15s; cursor: pointer; -webkit-tap-highlight-color: transparent; }
        .dcell { transition: transform 0.12s; }
        .dcell:active { transform: scale(1.08); }
        @keyframes rise { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        .r1 { animation: rise 0.45s ease both; }
        .r2 { animation: rise 0.45s 0.08s ease both; }
        .r3 { animation: rise 0.45s 0.16s ease both; }
        .r4 { animation: rise 0.45s 0.24s ease both; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: #d0c8bc; }
        body { -webkit-font-smoothing: antialiased; }
      `}</style>

      {/* SETUP */}
      {!startDate && (
        <div style={{ maxWidth: "520px", margin: "0 auto", padding: "56px 24px 80px" }}>
          <div className="r1" style={{ fontFamily: "'Bebas Neue'", fontSize: "clamp(80px,20vw,130px)", lineHeight: 0.88, color: "#141210", marginBottom: "28px" }}>
            30<br />DAYS.
          </div>
          <div className="r2" style={{ fontSize: "17px", color: "#777", lineHeight: 1.75, marginBottom: "44px" }}>
            One task per day. Escalates across three phases. Track it honestly — did it or didn't.
          </div>
          <div className="r3" style={{ display: "flex", flexDirection: "column", gap: "2px", marginBottom: "44px" }}>
            {PHASES.map((p, i) => (
              <div key={p.id} style={{
                display: "flex", overflow: "hidden", background: "#fff", border: "1px solid #e4ddd3",
                borderRadius: i === 0 ? "10px 10px 2px 2px" : i === 2 ? "2px 2px 10px 10px" : "2px",
              }}>
                <div style={{ width: "5px", background: p.accent, flexShrink: 0 }} />
                <div style={{ padding: "16px 20px" }}>
                  <div style={{ fontFamily: "'Barlow Condensed'", fontSize: "10px", fontWeight: 700, letterSpacing: "0.18em", color: p.accent, marginBottom: "3px" }}>
                    PHASE {i + 1} · DAYS {p.days[0]}–{p.days[1]}
                  </div>
                  <div style={{ fontFamily: "'Barlow Condensed'", fontSize: "21px", fontWeight: 700, color: "#141210", marginBottom: "4px" }}>{p.name}</div>
                  <div style={{ fontSize: "13px", color: "#999", fontStyle: "italic" }}>
                    {p.id === "defaults" && "Low-friction daily reps. Headphones out, eye contact, replies."}
                    {p.id === "start" && "You open the conversation. Strangers, gym, campus. One per day."}
                    {p.id === "sustain" && "Go deeper. Keep things going past the exit. Make actual plans."}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="r4">
            <button className="btn-main" onClick={saveStart} style={{
              background: "#141210", color: "#f4efe6", border: "none", padding: "16px 44px",
              fontFamily: "'Bebas Neue'", fontSize: "22px", letterSpacing: "0.1em", borderRadius: "8px",
              boxShadow: "0 6px 24px rgba(20,18,16,0.18)",
            }}>
              BEGIN TODAY
            </button>
          </div>
        </div>
      )}

      {/* MAIN APP */}
      {startDate && (
        <>
          <div style={{
            position: "sticky", top: 0, zIndex: 20, background: "#f4efe6",
            borderBottom: "1px solid #e4ddd3", padding: "14px 24px",
            display: "flex", justifyContent: "space-between", alignItems: "center",
          }}>
            <div style={{ fontFamily: "'Bebas Neue'", fontSize: "19px", letterSpacing: "0.08em" }}>SOCIAL CHALLENGE</div>
            <div style={{ display: "flex", gap: "20px", alignItems: "center" }}>
              {streak > 0 && (
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontFamily: "'Bebas Neue'", fontSize: "20px", color: accent, lineHeight: 1 }}>{streak}</div>
                  <div style={{ fontFamily: "'Barlow Condensed'", fontSize: "9px", letterSpacing: "0.14em", color: "#bbb" }}>STREAK</div>
                </div>
              )}
              <div style={{ textAlign: "center" }}>
                <div style={{ fontFamily: "'Bebas Neue'", fontSize: "20px", lineHeight: 1 }}>{completedCount}/30</div>
                <div style={{ fontFamily: "'Barlow Condensed'", fontSize: "9px", letterSpacing: "0.14em", color: "#bbb" }}>DONE</div>
              </div>
              <div style={{ display: "flex", border: "1px solid #e4ddd3", borderRadius: "6px", overflow: "hidden" }}>
                {["today", "grid"].map((v) => (
                  <button key={v} className="tab" onClick={() => setView(v)} style={{
                    background: view === v ? "#141210" : "transparent",
                    color: view === v ? "#f4efe6" : "#aaa",
                    border: "none", padding: "7px 14px",
                    fontFamily: "'Barlow Condensed'", fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em",
                  }}>{v.toUpperCase()}</button>
                ))}
              </div>
            </div>
          </div>

          {view === "today" && (
            <div style={{ maxWidth: "580px", margin: "0 auto", padding: "0 24px 80px" }}>
              <div style={{ position: "relative", height: "150px", marginBottom: "-10px", overflow: "hidden" }}>
                <div style={{
                  fontFamily: "'Bebas Neue'", fontSize: "220px", lineHeight: 1,
                  color: accent, opacity: 0.07, position: "absolute", top: "-25px", left: "-8px",
                  userSelect: "none", pointerEvents: "none",
                }}>
                  {String(currentDay).padStart(2, "0")}
                </div>
                <div style={{ position: "relative", paddingTop: "36px" }}>
                  <div style={{ fontFamily: "'Barlow Condensed'", fontSize: "11px", fontWeight: 700, letterSpacing: "0.2em", color: accent, marginBottom: "5px" }}>
                    DAY {currentDay} OF 30 · {phase?.name}
                  </div>
                  <div style={{ fontFamily: "'Bebas Neue'", fontSize: "48px", letterSpacing: "0.02em", lineHeight: 1, color: "#141210" }}>
                    {todayLog?.completed ? "DONE." : todayLog ? "SKIPPED." : "TODAY."}
                  </div>
                </div>
              </div>

              <div style={{ height: "2px", background: "#e4ddd3", borderRadius: "2px", marginBottom: "28px" }}>
                <div style={{ height: "100%", width: `${pct}%`, background: accent, borderRadius: "2px", transition: "width 0.5s ease" }} />
              </div>

              <div style={{
                background: "#fff", border: "1px solid #e4ddd3", borderLeft: `5px solid ${accent}`,
                borderRadius: "10px", padding: "26px 28px", marginBottom: "10px",
                boxShadow: "0 2px 14px rgba(0,0,0,0.05)",
              }}>
                <div style={{ fontFamily: "'Barlow Condensed'", fontSize: "10px", fontWeight: 700, letterSpacing: "0.2em", color: "#ccc", marginBottom: "12px" }}>YOUR TASK</div>
                <div style={{ fontSize: "19px", lineHeight: 1.6, color: "#1a1714" }}>{taskData?.task}</div>
                <div style={{ marginTop: "14px", fontFamily: "'Barlow Condensed'", fontSize: "10px", letterSpacing: "0.12em", color: "#d8d0c4" }}>
                  THIS IS A FLOOR, NOT A CEILING.
                </div>
              </div>

              {todayLog ? (
                <div style={{
                  background: todayLog.completed ? "#eef8f2" : "#fdf3ee",
                  border: `1px solid ${todayLog.completed ? "#b0dcc0" : "#e8c0a8"}`,
                  borderRadius: "10px", padding: "18px 22px",
                }}>
                  <div style={{ fontFamily: "'Bebas Neue'", fontSize: "17px", color: todayLog.completed ? "#2a7a4a" : "#c4532a", letterSpacing: "0.06em", marginBottom: todayLog.note ? "8px" : "0" }}>
                    {todayLog.completed ? "✓ COMPLETED" : "✗ SKIPPED"}
                  </div>
                  {todayLog.note && <div style={{ fontSize: "15px", color: "#777", lineHeight: 1.6, fontStyle: "italic" }}>"{todayLog.note}"</div>}
                </div>
              ) : (
                <div style={{ background: "#fff", border: "1px solid #e4ddd3", borderRadius: "10px", padding: "18px 22px", boxShadow: "0 2px 14px rgba(0,0,0,0.04)" }}>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="One sentence. What actually happened."
                    rows={2}
                    style={{
                      width: "100%", background: "transparent", border: "none", outline: "none",
                      color: "#666", fontFamily: "'Instrument Serif'", fontSize: "16px", lineHeight: 1.6, marginBottom: "14px",
                    }}
                  />
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button className="btn-main" onClick={() => completeDay(true)} style={{
                      flex: 1, background: "#141210", color: "#f4efe6", border: "none",
                      padding: "13px", borderRadius: "7px",
                      fontFamily: "'Bebas Neue'", fontSize: "19px", letterSpacing: "0.08em",
                      boxShadow: "0 3px 10px rgba(0,0,0,0.15)",
                    }}>✓ DID IT</button>
                    <button className="btn-main" onClick={() => completeDay(false)} style={{
                      flex: 1, background: "transparent", color: "#bbb",
                      border: "1px solid #e4ddd3", padding: "13px", borderRadius: "7px",
                      fontFamily: "'Bebas Neue'", fontSize: "19px", letterSpacing: "0.08em",
                    }}>✗ SKIPPED</button>
                  </div>
                </div>
              )}

              <div style={{ marginTop: "32px" }}>
                <div style={{ fontFamily: "'Barlow Condensed'", fontSize: "10px", fontWeight: 700, letterSpacing: "0.2em", color: "#ccc", marginBottom: "10px" }}>COMING UP</div>
                {[1, 2, 3].map((offset) => {
                  const d = currentDay + offset;
                  if (d > 30) return null;
                  const t = getTaskForDay(d);
                  const p = getPhaseForDay(d);
                  const phaseChange = p.id !== phase.id;
                  return (
                    <div key={d} style={{ display: "flex", gap: "14px", padding: "11px 0", borderTop: "1px solid #ede6dc", alignItems: "flex-start" }}>
                      <div style={{ fontFamily: "'Bebas Neue'", fontSize: "24px", color: phaseChange ? p.accent : "#ddd", lineHeight: 1, width: "32px", flexShrink: 0 }}>{d}</div>
                      <div style={{ fontSize: "14px", color: "#aaa", lineHeight: 1.55, paddingTop: "3px", fontStyle: "italic" }}>
                        {phaseChange && <span style={{ fontFamily: "'Barlow Condensed'", fontSize: "10px", fontStyle: "normal", fontWeight: 700, letterSpacing: "0.14em", color: p.accent, display: "block", marginBottom: "3px" }}>↑ {p.name}</span>}
                        {t.task}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {view === "grid" && (
            <div style={{ maxWidth: "580px", margin: "0 auto", padding: "28px 24px 80px" }}>
              <div style={{ display: "flex", gap: "2px", marginBottom: "28px", borderRadius: "7px", overflow: "hidden" }}>
                {PHASES.map((p) => (
                  <div key={p.id} style={{ flex: p.days[1] - p.days[0] + 1, background: p.accent, padding: "9px 12px" }}>
                    <div style={{ fontFamily: "'Barlow Condensed'", fontSize: "9px", fontWeight: 700, letterSpacing: "0.14em", color: "rgba(255,255,255,0.65)", marginBottom: "1px" }}>
                      {p.days[0]}–{p.days[1]}
                    </div>
                    <div style={{ fontFamily: "'Barlow Condensed'", fontSize: "14px", fontWeight: 700, color: "#fff" }}>{p.short}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "6px", marginBottom: "32px" }}>
                {Array.from({ length: 30 }, (_, i) => {
                  const day = i + 1;
                  const p = getPhaseForDay(day);
                  const sd = new Date(startDate);
                  sd.setDate(sd.getDate() + i);
                  const key = sd.toISOString().split("T")[0];
                  const log = logs[key];
                  const isToday = day === currentDay;
                  const isFuture = day > currentDay;

                  let bg = "#fff", borderCol = "#e8e0d4", numCol = "#ccc", sym = "";
                  if (log?.completed) { bg = "#eef8f2"; borderCol = "#a8d8b8"; numCol = "#2a7a4a"; sym = "✓"; }
                  else if (log) { bg = "#fdf3ee"; borderCol = "#e8c0a8"; numCol = "#c4532a"; sym = "✗"; }
                  else if (isToday) { borderCol = p.accent; numCol = p.accent; }

                  return (
                    <div key={day} className="dcell" style={{
                      background: isFuture ? "transparent" : bg,
                      border: `1px solid ${borderCol}`,
                      borderTop: isToday ? `3px solid ${p.accent}` : `1px solid ${borderCol}`,
                      borderRadius: "6px", padding: "9px 5px 7px", textAlign: "center",
                      opacity: isFuture ? 0.3 : 1,
                    }}>
                      <div style={{ fontFamily: "'Barlow Condensed'", fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em", color: isToday ? p.accent : "#ccc", marginBottom: "1px" }}>{day}</div>
                      <div style={{ fontFamily: "'Bebas Neue'", fontSize: "17px", color: numCol, lineHeight: 1 }}>{sym || (isToday ? "·" : "")}</div>
                    </div>
                  );
                })}
              </div>

              {Object.keys(logs).length > 0 && (
                <>
                  <div style={{ fontFamily: "'Barlow Condensed'", fontSize: "10px", fontWeight: 700, letterSpacing: "0.2em", color: "#ccc", marginBottom: "14px" }}>LOG</div>
                  {Object.entries(logs).sort((a, b) => b[0].localeCompare(a[0])).map(([date, log]) => {
                    const p = getPhaseForDay(log.day);
                    return (
                      <div key={date} style={{ display: "grid", gridTemplateColumns: "40px 56px 1fr", gap: "12px", padding: "13px 0", borderTop: "1px solid #ede6dc", alignItems: "start" }}>
                        <div style={{ fontFamily: "'Bebas Neue'", fontSize: "28px", color: p.accent, opacity: 0.35, lineHeight: 1 }}>{log.day}</div>
                        <div style={{ fontFamily: "'Barlow Condensed'", fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", color: log.completed ? "#2a7a4a" : "#c4532a", paddingTop: "4px" }}>
                          {log.completed ? "DONE" : "SKIP"}
                        </div>
                        <div style={{ fontSize: "14px", color: "#999", lineHeight: 1.55, fontStyle: log.note ? "italic" : "normal", paddingTop: "2px" }}>
                          {log.note ? `"${log.note}"` : <span style={{ color: "#ddd" }}>—</span>}
                        </div>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
