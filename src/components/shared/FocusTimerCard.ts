import { html, css } from "lit";
import { customElement, state } from "lit/decorators.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-play.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-pause.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-stop.js";
import { StoreConnectedElement } from "./StoreConnectedElement.js";
import { store } from "../../store/store.js";

/** Formats elapsed milliseconds as a live "HH:MM:SS" stopwatch string. */
function formatClock(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const hh = String(hours).padStart(2, "0");
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

/**
 * Dashboard card that lets the user start/pause/stop a live focus timer on
 * a task, replacing a passive "time spent" number with an actual tool.
 */
@customElement("focus-timer-card")
export class FocusTimerCard extends StoreConnectedElement {
  // Task that was paused mid-session, so its elapsed time and Resume/Stop
  // controls stay in view instead of falling back to the idle picker.
  @state()
  private pausedTaskId: string | null = null;

  // The current session's elapsed time accumulated so far (across any
  // pause/resume cycles), excluding the currently running segment. Starts
  // fresh at 0 for each new focus session, independent of the task's total
  // logged hours, so the clock counts up from 00:00:00 instead of jumping
  // straight to a large pre-existing total.
  private sessionElapsedMs = 0;

  private tickInterval: ReturnType<typeof setInterval> | null = null;

  static override styles = css`
    :host {
      display: block;
      height: 100%;
    }

    .card {
      background: var(--dd-card);
      backdrop-filter: blur(6px);
      border: 1px solid var(--dd-border);
      border-radius: 20px;
      padding: 20px;
      box-sizing: border-box;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }

    h2 {
      margin: 0;
      font-size: 16px;
      align-self: flex-start;
    }

    .middle {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      min-width: 0;
    }

    .clock {
      font-size: 36px;
      font-weight: 700;
      color: var(--dd-text);
      font-variant-numeric: tabular-nums;
      letter-spacing: 0.02em;
    }

    .task-title {
      margin: 0;
      font-size: 13px;
      font-weight: 600;
      color: var(--dd-text-muted);
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .empty {
      font-size: 13px;
      color: var(--dd-text-muted);
      margin: 0;
      text-align: center;
    }

    .empty a {
      color: var(--dd-accent);
      font-weight: 600;
    }

    .controls {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
    }

    .icon-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: none;
      cursor: pointer;
      color: white;
      flex-shrink: 0;
      transition: transform 0.15s ease, opacity 0.15s ease;
    }

    .icon-btn:hover:not(:disabled),
    .icon-btn:focus-visible:not(:disabled) {
      transform: translateY(-1px);
      outline: none;
    }

    .icon-btn:disabled {
      opacity: 0.35;
      cursor: default;
    }

    .icon-btn.play {
      background: var(--dd-accent);
    }

    .icon-btn.pause {
      background: var(--dd-text);
    }

    .icon-btn.stop {
      background: var(--dd-chart-at-risk);
    }
  `;

  override connectedCallback(): void {
    super.connectedCallback();
    // Re-render every second so the running clock stays live.
    this.tickInterval = setInterval(() => {
      if (store.runningTimerTask) this.requestUpdate();
    }, 1000);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this.tickInterval) clearInterval(this.tickInterval);
  }

  private handleStart(taskId: string): void {
    if (!taskId) return;
    // Only carry over accumulated elapsed time when resuming the same
    // paused session; starting a different task begins a fresh session.
    if (taskId !== this.pausedTaskId) this.sessionElapsedMs = 0;
    store.startTimer(taskId);
    this.pausedTaskId = null;
  }

  private handlePause(taskId: string): void {
    const running = store.runningTimerTask;
    if (running) this.sessionElapsedMs += Date.now() - new Date(running.timerStartedAt!).getTime();
    store.stopTimer(taskId);
    this.pausedTaskId = taskId;
  }

  private handleStop(taskId: string): void {
    if (store.runningTimerTask?.id === taskId) store.stopTimer(taskId);
    this.pausedTaskId = null;
    this.sessionElapsedMs = 0;
  }

  override render() {
    const running = store.runningTimerTask;
    const pausedTask =
      !running && this.pausedTaskId
        ? store.data.tasks.find((t) => t.id === this.pausedTaskId && !t.completed)
        : undefined;
    const availableTasks = store.data.tasks.filter((t) => !t.completed);
    const nextTask = availableTasks[0];

    const activeTask = running ?? pausedTask ?? nextTask;
    const elapsedMs = running
      ? this.sessionElapsedMs + (Date.now() - new Date(running.timerStartedAt!).getTime())
      : this.sessionElapsedMs;

    const canStart = !running && !!activeTask;
    const canPause = !!running;
    const canStop = !!running || !!pausedTask;

    return html`
      <div class="card">
        <h2>Focus timer</h2>
        <div class="middle">
          <span class="clock">${formatClock(elapsedMs)}</span>
          ${activeTask
            ? html`<p class="task-title" title=${activeTask.title}>${activeTask.title}</p>`
            : html`<p class="empty">No open tasks to track. <a href="#tasks">Add one</a> to get started.</p>`}
        </div>
        <div class="controls">
          <button
            class="icon-btn play"
            aria-label="Start timer"
            ?disabled=${!canStart}
            @click=${() => activeTask && this.handleStart(activeTask.id)}
          >
            <sp-icon-play></sp-icon-play>
          </button>
          <button
            class="icon-btn pause"
            aria-label="Pause timer"
            ?disabled=${!canPause}
            @click=${() => running && this.handlePause(running.id)}
          >
            <sp-icon-pause></sp-icon-pause>
          </button>
          <button
            class="icon-btn stop"
            aria-label="Stop timer"
            ?disabled=${!canStop}
            @click=${() => activeTask && this.handleStop(activeTask.id)}
          >
            <sp-icon-stop></sp-icon-stop>
          </button>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "focus-timer-card": FocusTimerCard;
  }
}
