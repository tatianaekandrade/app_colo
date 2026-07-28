"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Side = "left" | "right";

type Feeding = {
  id: string;
  startedAt: number;
  endedAt: number;
  leftSeconds: number;
  rightSeconds: number;
  lastSide: Side;
};

type ActiveFeeding = {
  startedAt: number;
  leftSeconds: number;
  rightSeconds: number;
  runningSide: Side | null;
  runningSince: number | null;
  lastSide: Side | null;
};

const HISTORY_KEY = "colo-feeding-history";
const ACTIVE_KEY = "colo-active-feeding";

function formatTimer(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (minutes === 0) return `${secs}s`;
  if (secs === 0) return `${minutes} min`;
  return `${minutes}min ${secs}s`;
}

function timeAgo(timestamp: number, now: number) {
  const minutes = Math.max(0, Math.floor((now - timestamp) / 60000));
  if (minutes < 1) return "agora";
  if (minutes < 60) return `há ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours < 24) return rest ? `há ${hours}h ${rest}min` : `há ${hours}h`;
  const days = Math.floor(hours / 24);
  return `há ${days} ${days === 1 ? "dia" : "dias"}`;
}

function sideName(side: Side) {
  return side === "left" ? "Esquerdo" : "Direito";
}

export default function Home() {
  const [history, setHistory] = useState<Feeding[]>([]);
  const [active, setActive] = useState<ActiveFeeding | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [ready, setReady] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem(HISTORY_KEY);
      const storedActive = localStorage.getItem(ACTIVE_KEY);
      if (storedHistory) setHistory(JSON.parse(storedHistory));
      if (storedActive) setActive(JSON.parse(storedActive));
    } catch {
      // If stored data is unavailable, the app still works for this session.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }, [history, ready]);

  useEffect(() => {
    if (!ready) return;
    if (active) localStorage.setItem(ACTIVE_KEY, JSON.stringify(active));
    else localStorage.removeItem(ACTIVE_KEY);
  }, [active, ready]);

  useEffect(() => {
    if (active?.runningSide) {
      intervalRef.current = setInterval(() => setNow(Date.now()), 250);
      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
      };
    }
  }, [active?.runningSide]);

  useEffect(() => {
    const ageTicker = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(ageTicker);
  }, []);

  const elapsed = (side: Side) => {
    if (!active) return 0;
    const base = side === "left" ? active.leftSeconds : active.rightSeconds;
    if (active.runningSide !== side || !active.runningSince) return base;
    return base + (now - active.runningSince) / 1000;
  };

  const startOrSwitch = (side: Side) => {
    const timestamp = Date.now();
    setNow(timestamp);
    setActive((current) => {
      if (!current) {
        return {
          startedAt: timestamp,
          leftSeconds: 0,
          rightSeconds: 0,
          runningSide: side,
          runningSince: timestamp,
          lastSide: side,
        };
      }

      if (current.runningSide === side) {
        const addition = current.runningSince
          ? (timestamp - current.runningSince) / 1000
          : 0;
        return {
          ...current,
          [side === "left" ? "leftSeconds" : "rightSeconds"]:
            (side === "left" ? current.leftSeconds : current.rightSeconds) +
            addition,
          runningSide: null,
          runningSince: null,
        };
      }

      const previousAddition = current.runningSince
        ? (timestamp - current.runningSince) / 1000
        : 0;
      return {
        ...current,
        leftSeconds:
          current.leftSeconds +
          (current.runningSide === "left" ? previousAddition : 0),
        rightSeconds:
          current.rightSeconds +
          (current.runningSide === "right" ? previousAddition : 0),
        runningSide: side,
        runningSince: timestamp,
        lastSide: side,
      };
    });
  };

  const finishFeeding = () => {
    if (!active || !active.lastSide) return;
    const timestamp = Date.now();
    const leftSeconds = Math.round(
      active.leftSeconds +
        (active.runningSide === "left" && active.runningSince
          ? (timestamp - active.runningSince) / 1000
          : 0),
    );
    const rightSeconds = Math.round(
      active.rightSeconds +
        (active.runningSide === "right" && active.runningSince
          ? (timestamp - active.runningSince) / 1000
          : 0),
    );
    if (leftSeconds + rightSeconds < 1) return;
    setHistory((items) => [
      {
        id: crypto.randomUUID(),
        startedAt: active.startedAt,
        endedAt: timestamp,
        leftSeconds,
        rightSeconds,
        lastSide: active.lastSide!,
      },
      ...items,
    ]);
    setActive(null);
    setNow(timestamp);
  };

  const visibleHistory = useMemo(
    () => (showAll ? history : history.slice(0, 4)),
    [history, showAll],
  );

  const totalSeconds = Math.floor(elapsed("left") + elapsed("right"));
  const feedingStarted = active
    ? new Intl.DateTimeFormat("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(active.startedAt)
    : null;

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-mark" aria-hidden="true">
          <span />
        </div>
        <div>
          <p className="eyebrow">Acompanhamento de amamentação</p>
          <h1>Colo</h1>
        </div>
        <div className="status-pill" title="Registros salvos neste iPhone">
          <i />
          Neste iPhone
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="section-kicker">
            {active ? "Mamada em andamento" : "Nova mamada"}
          </p>
          <h2>
            {active ? "No seu tempo." : "Pronta para começar?"}
          </h2>
          <p>
            {active
              ? `Iniciada às ${feedingStarted} · ${formatDuration(totalSeconds)} no total`
              : "Toque no lado que o bebê vai mamar. Você pode alternar quando quiser."}
          </p>
        </div>
        {active && (
          <div className="live-badge">
            <span />
            {active.runningSide ? "Cronometrando" : "Pausada"}
          </div>
        )}
      </section>

      <section className="timers" aria-label="Cronômetros da mamada">
        {(["left", "right"] as Side[]).map((side) => {
          const running = active?.runningSide === side;
          const hasTime = elapsed(side) > 0;
          return (
            <article
              className={`timer-card ${side} ${running ? "running" : ""}`}
              key={side}
            >
              <div className="side-heading">
                <span className="side-letter">
                  {side === "left" ? "E" : "D"}
                </span>
                <div>
                  <p>Peito</p>
                  <h3>{sideName(side)}</h3>
                </div>
              </div>
              <p className="timer-value" aria-live="off">
                {formatTimer(elapsed(side))}
              </p>
              <p className="timer-state">
                {running ? "Mamando agora" : hasTime ? "Em pausa" : "Ainda não iniciado"}
              </p>
              <button
                className="timer-button"
                onClick={() => startOrSwitch(side)}
                aria-label={`${running ? "Pausar" : "Iniciar"} peito ${sideName(side).toLowerCase()}`}
              >
                <span className={running ? "pause-icon" : "play-icon"} />
                {running ? "Pausar" : hasTime ? "Continuar" : "Iniciar"}
              </button>
            </article>
          );
        })}
      </section>

      {active && (
        <section className="finish-row">
          <p>
            {active.runningSide
              ? `Ao iniciar o outro lado, o ${sideName(active.runningSide).toLowerCase()} pausa automaticamente.`
              : "Os dois lados estão pausados. Você pode continuar ou finalizar."}
          </p>
          <button className="finish-button" onClick={finishFeeding}>
            Finalizar mamada
            <span aria-hidden="true">✓</span>
          </button>
        </section>
      )}

      <section className="history-section">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Diário do bebê</p>
            <h2>Mamadas recentes</h2>
          </div>
          {history.length > 4 && (
            <button className="text-button" onClick={() => setShowAll(!showAll)}>
              {showAll ? "Ver menos" : "Ver todas"}
            </button>
          )}
        </div>

        {!ready ? (
          <div className="empty-state">Carregando seu diário…</div>
        ) : visibleHistory.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">○</span>
            <div>
              <h3>Seu diário começa aqui</h3>
              <p>A primeira mamada finalizada aparecerá neste espaço.</p>
            </div>
          </div>
        ) : (
          <div className="history-list">
            {visibleHistory.map((feeding, index) => {
              const startTime = new Intl.DateTimeFormat("pt-BR", {
                hour: "2-digit",
                minute: "2-digit",
              }).format(feeding.startedAt);
              return (
                <article className="history-card" key={feeding.id}>
                  <div className="history-main">
                    <span className="history-dot">{index + 1}</span>
                    <div>
                      <p className="history-time">
                        {startTime}
                        <span>{timeAgo(feeding.startedAt, now)}</span>
                      </p>
                      <p className="history-total">
                        {formatDuration(
                          feeding.leftSeconds + feeding.rightSeconds,
                        )}{" "}
                        mamando
                      </p>
                    </div>
                  </div>
                  <div className="history-sides">
                    <span>
                      <b>E</b> {formatDuration(feeding.leftSeconds)}
                    </span>
                    <span>
                      <b>D</b> {formatDuration(feeding.rightSeconds)}
                    </span>
                  </div>
                  <div className={`last-side ${feeding.lastSide}`}>
                    <span>Último peito</span>
                    <strong>{sideName(feeding.lastSide)}</strong>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <footer>
        <span className="brand-mark small" aria-hidden="true">
          <span />
        </span>
        Seus registros ficam salvos neste iPhone
      </footer>
    </main>
  );
}
