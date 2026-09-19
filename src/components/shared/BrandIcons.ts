import { html, svg } from "lit";
import type { TrackerId } from "../../types.js";

/**
 * Small inline brand marks for third-party tracker integrations.
 * Spectrum's workflow icon set has no brand logos, so these are hand-drawn
 * simplified SVGs sized for the 20px circular badges used across the app.
 */
const ICONS: Record<TrackerId, ReturnType<typeof svg>> = {
  figma: svg`
    <path d="M8 1a3 3 0 0 0 0 6 3 3 0 0 0 0-6z" fill="#0acf83"/>
    <path d="M8 7a3 3 0 0 0 0 6 3 3 0 0 0 3-3V7H8z" fill="#a259ff"/>
    <path d="M2 16a3 3 0 0 1 3-3h3v3a3 3 0 1 1-6 0z" fill="#0acf83"/>
    <path d="M2 10a3 3 0 0 1 3-3h3v6H5a3 3 0 0 1-3-3z" fill="#f24e1e"/>
    <path d="M2 4a3 3 0 0 1 3-3h3v6H5a3 3 0 0 1-3-3z" fill="#ff7262"/>
  `,
  jira: svg`
    <path d="M18.4 1H9.7a4 4 0 0 0 4 4h1.6v1.5a4 4 0 0 0 4 4V2a1 1 0 0 0-1-1z" fill="#2684ff"/>
    <path d="M13.15 6.4h-8.7a4 4 0 0 0 4 4h1.6v1.5a4 4 0 0 0 4 4V7.4a1 1 0 0 0-1-1z" fill="#2684ff"/>
    <path d="M7.9 11.8H-0.8a4 4 0 0 0 4 4H4.8v1.5a4 4 0 0 0 4 4V12.8a1 1 0 0 0-1-1z" fill="#2684ff" transform="translate(1 0)"/>
  `,
  slack: svg`
    <path d="M6.3 12.2a1.6 1.6 0 1 1-1.6-1.6h1.6v1.6z" fill="#e01e5a"/>
    <path d="M7.1 12.2a1.6 1.6 0 1 1 3.2 0v4a1.6 1.6 0 1 1-3.2 0v-4z" fill="#e01e5a"/>
    <path d="M8.7 6.3a1.6 1.6 0 1 1 1.6-1.6v1.6H8.7z" fill="#36c5f0"/>
    <path d="M8.7 7.1a1.6 1.6 0 1 1 0 3.2h-4a1.6 1.6 0 1 1 0-3.2h4z" fill="#36c5f0"/>
    <path d="M14.6 8.7a1.6 1.6 0 1 1 1.6 1.6h-1.6V8.7z" fill="#2eb67d"/>
    <path d="M13.8 8.7a1.6 1.6 0 1 1-3.2 0v-4a1.6 1.6 0 1 1 3.2 0v4z" fill="#2eb67d"/>
    <path d="M12.2 14.6a1.6 1.6 0 1 1-1.6 1.6v-1.6h1.6z" fill="#ecb22e"/>
    <path d="M12.2 13.8a1.6 1.6 0 1 1 0-3.2h4a1.6 1.6 0 1 1 0 3.2h-4z" fill="#ecb22e"/>
  `,
  notion: svg`
    <rect x="2" y="2" width="16" height="16" rx="3" fill="#fff"/>
    <path d="M4.5 5.2 12.8 4.6c1-.08 1.25.5.53 1L11.6 6.9v9.2c-.7.4-1.3.5-1.8.1L5.6 12.6V6c0-.6.2-.7.9-.8z" fill="#000"/>
  `,
  github: svg`
    <path
      fill="#181717"
      d="M10 1.6a8.4 8.4 0 0 0-2.66 16.37c.42.08.57-.18.57-.4v-1.55c-2.34.5-2.84-1.13-2.84-1.13-.38-.98-.94-1.24-.94-1.24-.77-.53.06-.52.06-.52.85.06 1.3.87 1.3.87.76 1.3 1.98.93 2.47.71.08-.55.3-.93.54-1.14-1.87-.21-3.83-.94-3.83-4.16 0-.92.33-1.67.87-2.26-.09-.21-.38-1.07.08-2.24 0 0 .7-.23 2.3.86a7.9 7.9 0 0 1 4.19 0c1.6-1.1 2.3-.86 2.3-.86.46 1.17.17 2.03.08 2.24.54.6.87 1.34.87 2.26 0 3.23-1.96 3.94-3.84 4.15.3.27.58.79.58 1.6v2.37c0 .23.15.49.58.4A8.4 8.4 0 0 0 10 1.6z"
    />
  `,
  trello: svg`
    <rect x="1" y="1" width="18" height="18" rx="4" fill="#0079bf"/>
    <rect x="3.5" y="3.5" width="6" height="10" rx="1.4" fill="#fff"/>
    <rect x="10.5" y="3.5" width="6" height="6.5" rx="1.4" fill="#fff"/>
  `,
  miro: svg`
    <rect x="1" y="1" width="18" height="18" rx="4" fill="#ffd02f"/>
    <path d="M12.8 3.6 10.4 7.9l1.9-.2-3.6 5.1 2.4-.3-3.2 4.9 6.9-8.2-2.1.2 3.4-5.1-3.3.3z" fill="#050038"/>
  `,
  googleDrive: svg`
    <path d="M7.1 2h5.8l5.4 9.3h-5.8z" fill="#ffba00"/>
    <path d="M4.6 15.9 7.5 11l5.4-9.3-2.9 4.9z" fill="#00ac47"/>
    <path d="M4.6 15.9 7.5 11h9.8l-2.9 4.9z" fill="#2684fc"/>
  `,
};

/** Renders a tracker's brand mark inside a 20x20 viewBox for use in circular badges. */
export function brandIcon(id: TrackerId) {
  return html`<svg viewBox="0 0 20 20" width="100%" height="100%" aria-hidden="true">
    ${ICONS[id]}
  </svg>`;
}
