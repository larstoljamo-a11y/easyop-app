// EasyOp — the operator's own logbook for recovery boiler tuning.
//
// One job: after a trim in the control room, note what was changed and
// the NOx reading before it, plus O2/CO per elfilter (Norr, Mitten,
// Söder) and the liquor's TS content and temperature. NOx after the
// trim is not visible right away — the boiler takes ~50 min to
// respond — so it is optional when logging. The first ordinary NOx
// reading 40 min–4 h after the trim is picked up automatically as
// the after-value, marked "(auto)" (computed in the app, never
// written to the database); a manually filled value — by editing
// the entry or with the quick-fill in the log list — always wins.
// Until either exists the entry is marked "Väntar på NOx efter". The
// latest completed result leads the page as a big before → after
// readout; below it, running stats and the full log history. The
// details under that readout — what was changed, the context and the
// elfilter values — fold away behind an info (i) button and stay
// folded until the operator opens them again or logs a new trim,
// which always starts unfolded.
//
// Below that sits the NOx curve — the proof. Readings and trim values are
// plotted over time, coloured by who runs the boiler: white for the shift
// start and Op2 (operatör 2, the colleague), and the colour the operator
// himself picked on first use for his own stretch. The red line is the
// mill's NOx target (default 160 mg/Nm³): tapping "Mål …" in the curve
// legend opens a small editor right there, and the line moves at once.
// A brand-new user — one who has picked neither shift team nor colour
// yet — first meets one gathered "Kom igång" box at the top (shift team,
// own colour, NOx target prefilled with 160); saving it hides the box
// for good, and all three choices live on under Inställningar. A logged shift
// (pass) follows the fixed rota — weekday passes swap at 10:00, 18:00
// and 02:00, weekend passes at 12:00 and 00:00 — and its swap shades
// the curve's background. The curve is broken where there is a long gap
// with no logging (between shifts), so it never draws a straight line
// across hours with no data. Double-clicking / double-tapping the curve
// (or the "Förstora" button) opens it full-screen, so the phone can be
// turned sideways for a large landscape view.
// Everything shown comes from the operator's own saved entries.
//
// "Logga med foto" is the fast path to a reading: the operator
// photographs the process screen, picks "Kör du själv? Ja/Nej", and the
// server reads NOx, O₂ and the blue O₂ control's setpoint off the photo
// into the reading form — always for him to check before saving. The
// photo is scaled down to at most 1280 px wide (JPEG, 85 % quality)
// before upload so the read-off is fast, and it is never stored.
// All photo buttons (this one, the AI-förslag photos and the
// driftnotis photos) open the in-app rear camera
// (RearCameraCapture, getUserMedia facingMode "environment") —
// the system camera kept opening in selfie mode despite
// capture="environment" on the file input. The file input remains
// only as the "Välj bild i stället" gallery fallback.
//
// "Fotoförbud-läge" (Inställningar) is the safety switch for plants
// with a photo ban, ON by default: while it is on, every camera
// button and image-upload field in the whole app is hidden —
// "Logga med foto", the AI-förslag photos, the driftnotis photo
// upload (and already-stored driftnotis photos) and "Ta foto av
// pappret" in Bryt & lås — so the app runs in pure text mode and
// nothing can be photographed or uploaded by mistake. Turning it
// off in Inställningar brings the camera functions back as usual.
// The choice is stored server-side in settings (photo_ban_mode);
// while the settings are still loading the mode counts as on, so
// no camera button ever flashes up before the saved choice is known.
//
// CO over 2500 ppm in any elfilter lane (Norr, Mitten, Söder) is shown
// in red with a high-CO warning wherever the value appears — the log,
// the forms — and in "AI förslag" it tops the suggestion: the AI must
// then prioritise lowering the CO peak and may not suggest cutting
// total air or oxygen until the peak is down.
//
// "Miljöförtjänst" sums up what the combustion trimming alone — no
// chemicals — is worth: his own average NOx against a baseline he
// sets, the estimated NOx mass never emitted (an estimate, labelled
// as such, built on an assumed flue-gas volume per ton TS), and,
// only if he enters the mill's internal value per saved kg, the same
// in kronor. That value defaults to 0, is never filled in by the app,
// and the whole economy row can be hidden in the section's settings.
//
// "AI förslag" is the thinking aid: one tap sends the 3 latest trim
// entries and the 3 latest readings (plus, if he adds them, fresh
// photos of the process screen — the elfilter/O₂ half, and optionally
// the other half with the air pressures into the boiler in kPa) to
// the server, which returns one concrete suggested change in a box.
// The box's orange important-info section always asks how the air
// pressure into the boiler (kPa) is — a reminder to check it, with no
// fixed high/low limits, since he has not set any. It is only a
// suggestion — nothing is changed or saved automatically.
//
// "Driftnotiser" is the general plant notice board — valves, pumps,
// the soda dissolver (sodalösaren), the liquor line, anything worth
// telling the next shift about — beside the NOx log. A notice is a
// short description with an optional position number (tag, shown in
// capitals, e.g. 876OS761), a category ("Panna / NOx" or "Övrig
// drift"), the shift team that logged it, and optionally up to three
// photos of the objects (there can be a long way between valves, and
// several locks to show in the same notice), each scaled down to at
// most 1000 px wide (JPEG, 80 % quality) before upload. Unlike the
// process-screen photos, driftnotis photos ARE stored — but for at
// most 7 days: they are deleted automatically once they are 7 days
// old, with a small "Foto raderat efter 7 dagar" note where the
// photos used to be, while the notice itself stays active. Marking
// a notice "Återställd" deletes the whole notice at once — text,
// position number and photos — so the list only ever shows active
// notices; there is no history of restored ones.
//
// The interface is split into five tabs with a fixed bottom menu
// (thumb reach on the phone), each tab an icon over a short one-line
// label: "Logg & Kurva" (curve), "Skifttoppen" (trophy),
// "Driftnotis" (bell), "Bryt & lås" (padlock) and "Pann-quiz"
// (light bulb). "Logg & Kurva" is the start tab — latest reading
// and active reminders (NOx efter, hourly pling, CO trend) at the
// top, then three KPI cards side by side above the curve (Aktuell
// NOx with its percent against the target, Brukets mål — tappable
// to change the target right there — and CO-status), the NOx
// curve, the AI förslag and logging buttons, and the folded lists
// (Senaste trimning, Avläsningar & pass, Logg). The two lists show
// only the latest week as standard when opened with their Info
// buttons; older history is fetched forward with period buttons
// (Senaste passet / I dag / 7 dagar / 30 dagar / All historik) —
// nothing is deleted, only the view is limited. "Skifttoppen"
// holds the pass summary, Miljöförtjänst, Skifttoppen and, at its
// bottom, Inställningar. "Driftnotis" holds Driftnotiser alone,
// and its tab button carries a badge with the number of active
// (not restored) notices. The button also lights up green with
// the unread count while any active notice is unread; each unread
// notice has an "OK (läst)" button in the list that marks it read
// (stored locally) without removing it — it stays active until
// marked "Återställd".
// "Bryt & lås" is a personal overview aid for lockout work, modelled
// on the mill's lockout form (låslista / bryt o lås-papper): a photo of the mill's
// official A4 form, title/department/position number and work-order
// rows read off the photo by AI for him to check (never names or
// signatures; the photo itself is used for that reading only and is
// never stored or shown afterwards) — or typed by hand — ticked in
// the form's columns
// (Operatör: Låst, Provstart, Upplåst; Underhåll: Återställd, Bruten,
// Brytkort IDnr), plus Avdelning/Datum/IDNr, Särskilda risker, Övrig
// information, the Dränering/Tillstånd slutet utrymme/Gasmätning/Ex
// Klass ticks, a note, and a print view / saved image of the
// filled-in sheet in the form's layout. It never replaces the official
// paper, lock cards, locks or signatures, and says so in the yellow
// box at the top of the tab, in the editor and on every printout.
// The long how-to text lives in a collapsed "Visa guide &
// instruktioner" section (closed by default) so the sheets and the
// tick list — airy cards with big checkboxes on the right, made for
// a thumb out in the plant — come first on screen. Its tab button
// carries a badge with the number of sheets. Right under the yellow
// box sits "Heads up! – Stanna upp & tänk efter (snabb riskcheck)",
// a collapsed five-tick reminder for out in the plant (PPE, hot
// surfaces/pressure/steam/liquor, escape route, control room
// informed, right object and position number) — a memory aid only,
// never a replacement for the mill's formal risk assessment in SSG.
// The ticks live only on screen and are never stored — but each
// completed run-through (all five ticked) is counted once in a
// discreet "Gjorda riskcheckar: N" line in the box, saved
// server-side in settings so it survives between visits;
// un-ticking and re-ticking the same list does not count again,
// only resetting it and completing it anew does. A discreet
// sun pill in the header ("Vaken" / "Skärmlås av") holds the phone
// screen awake via the Screen Wake Lock API while he reads a list
// or a driftnotis out in the plant: it switches itself on when the
// Bryt & lås tab opens (unless he turned it off manually), releases
// the moment the app goes to the background so the battery is not
// drained in his pocket, and re-requests on return.
// "Pann-quiz" is the kravlöst time-killer for quiet night-shift
// hours: a realistic boiler scenario ("Vad gör du nu?") with three
// answers, immediate right/wrong with a sharp explanation, and a
// streak ("rätt i rad") plus quiz points that are completely
// separate from the Skifttoppen NOx points. Six starter scenarios
// (one a real case) live in the client; AI-generated and
// operator-written scenarios are stored server-side and join the
// same bank. At the very bottom of the tab, folded away, sits
// "Sodahuskommittén – Rekommendationer & Stöd": a local search over
// the key recommendations (C1, C8, B8, B9, B18 and the D series)
// with cards linking out to the original documents on
// sodahuskommitten.se — the mill's own operating instructions
// always come first, and the section says so.
//
// Two short celebrations keep the encouragement up without taking
// screen space (~2.5 s each, then gone by themselves): a rain of
// green four-leaf clovers with a little green glitter whenever a
// newly logged NOx value lands on or under the mill's target
// (green) — reading, trim result, NOx efter filled in later,
// hourly quick-log, pass-start value and chat log alike; the
// target is in mg/Nm³, so ppm logs are not compared against it,
// and editing an old log never celebrates — counted once each in
// the discreet "Gröna loggningar: N 🍀" line in the Aktuell NOx
// KPI card, saved server-side in settings — and a cheerful little
// operator in hard hat and hi-vis vest waving a "Safety First!"
// flag when all five Heads up! ticks are done (a tap anywhere
// dismisses him at once). Both respect prefers-reduced-motion:
// no falling or waving then, just a still clover cluster / a
// standing operator that fades away.
//
// "Chattloggning" is the fastest log path of all, modelled on how he
// logs in the chat with Noor: a floating chat bubble (above the tab
// menu, on the "Logg & Kurva" tab only, so it never covers text or
// tick boxes on the other tabs) opens a small chat where he just
// writes e.g.
// "NOx 190 jag kör" or "NOx 190 op2 kör" and it is logged as a curve
// reading at once. The value and who runs the boiler may also come
// in two messages ("NOx 164" … "Op kör") — the chat then asks for
// the missing half instead of guessing. After the "Loggat: …" reply
// the chat clears itself and closes, so no chat history piles up;
// only the logged reading remains, in the curve and the lists.
//
// A log made by mistake — a test value said to the microphone, a
// wrong number typed — can be taken back at once: the chat shows a
// "Ta bort senaste loggningen" button right after logging, and the
// "Senaste" row at the top of Logg & Kurva carries the same button
// for the latest log overall (reading or trim, whichever was entered
// last), with a confirmation that spells out exactly what goes.
//
// Three additions follow his shift rhythm — he logs the pass start
// when he sits down at the changeover, then about once an hour:
//   - NOx efter-påminnelse: when a trim has waited ~50 minutes for
//     its after-value, a reminder box with a quick-fill for that
//     value appears at the top of the page — and it is there when
//     the app is reopened, since it is computed from the saved trim.
//   - Passammanfattning: the latest pass summarised for the shift
//     change — average NOx, the pass's best trim, CO peaks per
//     elfilter lane, and the pass's own miljöförtjänst.
//   - CO-trendvarning: CO rising across the three latest readings in
//     the same elfilter lane warns in amber before it ever reaches
//     2 500 ppm. The AI suggestion's CO gate stays at that same
//     early-warning limit, 2 500 ppm — deliberately NOT the mill's
//     5 000 ppm alarm limit that the Skifttoppen points use.
//   - Tim-påminnelse med pling: once the pass start is logged at the
//     shift change, an hourly reminder watches the pass — one hour
//     after the latest log inside the pass's rota window, a box with
//     a quick-log (NOx value + who is running) appears at the top of
//     the page and a short pling sounds. It never starts before the
//     pass's first log, and it switches itself off when the rota
//     says the pass ends, so it never sounds on his time off. The
//     pling is a WebAudio tone: the browser only lets a page make
//     sound after he has tapped something in it, and only while the
//     app is open — the box itself is derived from the saved logs,
//     so it is also there when the app is reopened mid-pass. The
//     operator chooses the sound himself: a "Tim-pling: På / Av"
//     switch (in Inställningar and in the reminder box, kept on the
//     phone like the snooze) turns the pling off while the box still
//     shows, and a "Testa pling" button unlocks the phone's audio
//     right away. The pass gate is unchanged either way: the pling
//     only ever sounds during an active pass and is silent the
//     moment the pass ends.

import {
useCallback,
useEffect,
useId,
useMemo,
useRef,
useState,
type ChangeEvent,
type CSSProperties,
type FormEvent,
type ReactNode,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
CartesianGrid,
Line,
LineChart,
ReferenceArea,
ReferenceLine,
ResponsiveContainer,
Tooltip,
XAxis,
YAxis,
} from "recharts";
import { api, supabase } from "./api";



type ApiResponse<T, K extends keyof T> = T[K] extends (...args: any[]) => Promise<infer R> ? R : never;
const SafeAreaTopScrim = () => null;
const fileToBase64 = (_f: File) => Promise.resolve("");
const FIELDS = new Proxy({} as any, { get: () => new Proxy({} as any, { get: () => "" }) });

type Entry = ApiResponse<typeof api, "listEntries">["entries"][number];
type Reading = ApiResponse<typeof api, "listReadings">["readings"][number];
type Shift = ApiResponse<typeof api, "listShifts">["shifts"][number];
type DriftNotice = ApiResponse<
  typeof api,
  "listDriftNotices"
>["notices"][number];
type LockoutSheet = ApiResponse<
  typeof api,
  "listLockoutSheets"
>["sheets"][number];

type Operator = "start" | "me" | "other";

// The curve's two colours: the operator's own stretch uses the colour
// he picked on first use (the --curve-me token, overridden inline once
// a colour is saved; blue until then). The shift start and Op2's
// stretch are always white — never a choice. The *_HEX values are the
// same colours as raw hex for the shift shading, which recharts draws
// as SVG fills.
const ME_COLOR = "var(--curve-me)";
const OTHER_COLOR = "var(--curve-other)";
const ME_HEX = "#2563eb";
const OTHER_HEX = "#ffffff";

// The palette the operator picks his own curve colour from on first
// use — the same fixed set the server accepts in setMyColor.
const MY_COLOR_CHOICES: { hex: string; name: string }[] = [
  { hex: "#3b82f6", name: "Blå" },
  { hex: "#22c55e", name: "Grön" },
  { hex: "#f97316", name: "Orange" },
  { hex: "#a855f7", name: "Lila" },
  { hex: "#ec4899", name: "Rosa" },
  { hex: "#14b8a6", name: "Turkos" },
];

// The colour picker: one button per palette colour, each a swatch in
// that colour with its name. Picking saves immediately.
function ColorPicker({
  value,
  onPick,
  disabled,
}: {
  value: string | null;
  onPick: (hex: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Välj din färg">
      {MY_COLOR_CHOICES.map((choice) => (
        <button
          key={choice.hex}
          type="button"
          disabled={disabled}
               aria-pressed={(value ?? "").trim().toLowerCase() === choice.hex.toLowerCase()}
            aria-label={`Välj färgen ${choice.name}`}
            onClick={() => onPick(choice.hex)}
            className={`inline-flex items-center gap-2 rounded-full border-2 px-3 py-2 text-sm font-semibold disabled:opacity-50 ${
              (value ?? "").trim().toLowerCase() === choice.hex.toLowerCase()
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)] ring-2 ring-[var(--accent)] ring-offset-2"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
            }`}

        >
          <span
            aria-hidden="true"
            className="inline-block h-4 w-4 rounded-full"
            style={{
              background: choice.hex,
              boxShadow: "0 0 0 1px var(--border)",
            }}
          />
          {choice.name}
        </button>
      ))}
    </div>
  );
}

// The mill's six shift teams (skiftlag) — the same fixed set the server
// accepts in setShiftTeam and addShift.
const SHIFT_TEAMS = ["A", "B", "C", "D", "E", "F"] as const;
type ShiftTeam = (typeof SHIFT_TEAMS)[number];

// The shift-team picker: one button per team, A–F. Picking in the
// settings saves immediately; in the pass-start form it just marks
// which team that pass belongs to.
function TeamPicker({
  value,
  onPick,
  disabled,
}: {
  value: ShiftTeam | null;
  onPick: (team: ShiftTeam) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Välj skiftlag">
      {SHIFT_TEAMS.map((team) => (
        <button
          key={team}
          type="button"
            aria-pressed={(value ?? "").trim().toUpperCase() === team}
            aria-label={`Välj skiftlag ${team}`}
            onClick={() => onPick(team)}
            className={`rounded-full border-2 px-4 py-2 text-sm font-semibold disabled:opacity-50 ${
              (value ?? "").trim().toUpperCase() === team
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)] ring-2 ring-[var(--accent)] ring-offset-2"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
            }`}
          >
            {(value ?? "").trim().toUpperCase() === team ? `✓ ${team}` : team}
          </button>

       
      ))}
    </div>
  );
}


// --- Lagrotation och extra-pass-förslag -------------------------------
// Görans idé: appen ska känna av när man är ute extra och föreslå rätt
// skift — men aldrig byta tyst. Förslaget bekräftas med ett tryck.
//
// Rotationen är lag D:s 6-veckorscykel, förankrad måndag 21 dec 2026
// = vecka 1, nominella schematider (som på pappret):
//   Vecka 1: mån–ons 22–06, tor–fre 14–22, helg ledig
//   Vecka 2: mån–fre 06–14, lör–sön 06–18
//   Vecka 3–4: ledigt
//   Vecka 5: mån 12–22, tis–ons 14–22, tor–fre 22–06, lör–sön 18–06
//   Vecka 6: ledigt
// ANTAGANDE för andra lag: A–F förskjuts en vecka per bokstav i
// ordning, med D som ankare. Det är en gissning — bara D är verifierad
// mot Görans schema. Stämmer det inte för ett annat lag är förslaget
// ändå bara ett förslag som operatören bekräftar eller avfärdar.
//
// Passfönstret räknas från 30 min före nominell start till 30 min före
// nominellt slut, eftersom skiftbytet sker en halvtimme före heltimmarna
// (samma tider som rota-fönstren i shiftTiming).
const ROTATION_ANCHOR_MONDAY = new Date(2026, 11, 21); // mån 21 dec 2026
// [starttimme, sluttimme] nominellt, sluttimme > 24 = nästa dygn.
// Index: vecka 0–5, dag mån=0 … sön=6. null = ledig dag.
const ROTATION_WEEKS: (readonly [number, number] | null)[][] = [
  [[22, 30], [22, 30], [22, 30], [14, 22], [14, 22], null, null],
  [[6, 14], [6, 14], [6, 14], [6, 14], [6, 14], [6, 18], [6, 18]],
  [null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null],
  [[12, 22], [14, 22], [14, 22], [22, 30], [22, 30], [18, 30], [18, 30]],
  [null, null, null, null, null, null, null],
];

function ordinaryPassAt(
  team: ShiftTeam,
  now: Date,
): { start: Date; end: Date } | null {
  const teamOffset = SHIFT_TEAMS.indexOf(team) - SHIFT_TEAMS.indexOf("D");
  // Ett pass som började i går kväll kan fortfarande pågå (nattpass).
  for (let dayOffset = -1; dayOffset <= 0; dayOffset++) {
    const day = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + dayOffset,
    );
    const monday = new Date(day);
    monday.setDate(day.getDate() - ((day.getDay() + 6) % 7));
    const weeksSinceAnchor = Math.round(
      (monday.getTime() - ROTATION_ANCHOR_MONDAY.getTime()) /
        (7 * 24 * 3600_000),
    );
    const weekIndex =
      (((weeksSinceAnchor + teamOffset) % 6) + 6) % 6;
    const slot = ROTATION_WEEKS[weekIndex][(day.getDay() + 6) % 7];
    if (!slot) continue;
    const start = new Date(
      day.getFullYear(),
      day.getMonth(),
      day.getDate(),
      slot[0],
      -30,
    );
    const end = new Date(
      day.getFullYear(),
      day.getMonth(),
      day.getDate(),
      slot[1],
      -30,
    );
    if (now.getTime() >= start.getTime() && now.getTime() < end.getTime()) {
      return { start, end };
    }
  }
  return null;
}

// The mill's NOx target in mg/Nm³ — the red line on the curve.
// 160 until the operator sets his own mill's target, either in the
// first-use "Kom igång" box, by tapping "Mål …" in the curve legend,
// or under Inställningar.
const DEFAULT_NOX_TARGET = 160;

// --- Celebrations -----------------------------------------------------
// Two short, cheerful micro-animations (~2.5 s each, then gone by
// themselves, never taking screen space for long):
//   "clover" — a rain of green four-leaf clovers with a little
//     green glitter, when a newly logged NOx value lands on or
//     under the mill's target (green). Pointer-events pass
//     straight through, so logging can continue under the rain.
//   "safety" — a cheerful little operator in hard hat and hi-vis
//     vest waving a "Safety First!" flag, when all five Heads up!
//     ticks are done. A tap anywhere dismisses him at once.
// Any part of the app can fire one with celebrate(kind); the single
// CelebrationOverlay mounted at the app root listens and shows it.
// A new celebration replaces one still showing. Both respect
// prefers-reduced-motion: no falling or waving then — a still
// clover cluster, and the operator standing with his flag, fading
// away on the same timer.

type CelebrationKind = "clover" | "safety";

const CELEBRATION_EVENT = "easyop-celebration";
const CELEBRATION_MS = 2500;

function celebrate(kind: CelebrationKind) {
  window.dispatchEvent(
    new CustomEvent<CelebrationKind>(CELEBRATION_EVENT, { detail: kind }),
  );
}

// Is this logged value green — on or under the mill's target? The
// target is in mg/Nm³, so a ppm log is never compared against it
// (same rule as the KPI card's percent against the target).
function isGreenNox(
  value: number | null | undefined,
  unit: string | null | undefined,
  targetNox: number,
): boolean {
  return (
    value != null &&
    (unit ?? "mg/Nm³") === "mg/Nm³" &&
    value <= targetNox
  );
}

// One four-leaf clover: four heart-shaped leaves around a centre,
// with a little curved stem. Drawn, not an emoji, so it rains in
// the app's own greens at any size.
function CloverSvg({ color }: { color: string }) {
  const leaf =
    "M0 0 C -6.5 -1.5 -9 -7.5 -5.5 -11.5 C -3 -14.5 3 -14.5 5.5 -11.5 C 9 -7.5 6.5 -1.5 0 0 Z";
  return (
    <svg viewBox="-16 -17 32 36" className="h-full w-full" aria-hidden="true">
      <path
        d="M0 2 C 1 8 -1 13 -5 17"
        fill="none"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {[0, 90, 180, 270].map((deg) => (
        <path
          key={deg}
          d={leaf}
          fill={color}
          transform={`rotate(${deg + 45})`}
        />
      ))}
      <circle cx="0" cy="0" r="2.2" fill={color} />
    </svg>
  );
}

// A four-point glitter sparkle.
function GlitterSvg({ color }: { color: string }) {
  return (
    <svg viewBox="-10 -10 20 20" className="h-full w-full" aria-hidden="true">
      <path
        d="M0 -10 C 1.2 -3.5 3.5 -1.2 10 0 C 3.5 1.2 1.2 3.5 0 10 C -1.2 3.5 -3.5 1.2 -10 0 C -3.5 -1.2 -1.2 -3.5 0 -10 Z"
        fill={color}
      />
    </svg>
  );
}

const CLOVER_GREENS = ["#16a34a", "#22c55e", "#4ade80", "#15803d", "#86efac"];
const GLITTER_GREENS = ["#4ade80", "#a3e635", "#22c55e", "#bbf7d0"];

// The clover rain: ~30 clovers and ~18 glitter sparkles, each with
// its own lane, size, delay, fall time, sway and spin. The layout
// is derived from the piece index with a fixed pseudo-random
// spread, so it looks scattered but never re-randomises mid-rain.
function CloverRain() {
  const pieces = useMemo(() => {
    const spread = (i: number, salt: number) => {
      const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
      return x - Math.floor(x);
    };
    const clovers = Array.from({ length: 30 }, (_, i) => ({
      key: `c${i}`,
      kind: "clover" as const,
      left: spread(i, 1) * 96,
      size: 16 + spread(i, 2) * 20,
      delay: spread(i, 3) * 0.65,
      duration: 1.55 + spread(i, 4) * 0.3,
      sway: (spread(i, 5) - 0.5) * 90,
      spin: 180 + spread(i, 6) * 360,
      color: CLOVER_GREENS[i % CLOVER_GREENS.length] ?? "#22c55e",
    }));
    const glitter = Array.from({ length: 18 }, (_, i) => ({
      key: `g${i}`,
      kind: "glitter" as const,
      left: spread(i, 7) * 97,
      size: 8 + spread(i, 8) * 10,
      delay: spread(i, 9) * 0.8,
      duration: 1.4 + spread(i, 10) * 0.35,
      sway: (spread(i, 11) - 0.5) * 60,
      spin: 240,
      color: GLITTER_GREENS[i % GLITTER_GREENS.length] ?? "#4ade80",
    }));
    return [...clovers, ...glitter];
  }, []);
  return (
    <div
      aria-hidden="true"
      className="celebration-fade pointer-events-none fixed inset-0 z-[90] overflow-hidden"
    >
      {pieces.map((piece) => (
        <span
          key={piece.key}
          className={
            piece.kind === "clover"
              ? "clover-piece absolute top-0 block"
              : "glitter-piece absolute top-0 block"
          }
          style={
            {
              left: `${piece.left}%`,
              width: piece.size,
              height: piece.size,
              animationDelay: `${piece.delay}s`,
              animationDuration: `${piece.duration}s`,
              "--sway": `${piece.sway}px`,
              "--spin": `${piece.spin}deg`,
              filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.25))",
            } as CSSProperties
          }
        >
          {piece.kind === "clover" ? (
            <CloverSvg color={piece.color} />
          ) : (
            <GlitterSvg color={piece.color} />
          )}
        </span>
      ))}
    </div>
  );
}

// Reduced-motion variant: a still cluster of clovers in the middle
// of the screen that simply fades in and out — the encouragement
// without anything falling.
function CloverCluster() {
  const cluster = [
    { left: "38%", top: "38%", size: 44, color: "#22c55e", rotate: -14 },
    { left: "52%", top: "34%", size: 56, color: "#16a34a", rotate: 10 },
    { left: "62%", top: "44%", size: 38, color: "#4ade80", rotate: 24 },
    { left: "44%", top: "50%", size: 34, color: "#15803d", rotate: -28 },
    { left: "57%", top: "54%", size: 30, color: "#86efac", rotate: 6 },
  ];
  return (
    <div
      aria-hidden="true"
      className="celebration-fade pointer-events-none fixed inset-0 z-[90]"
    >
      {cluster.map((piece, i) => (
        <span
          key={i}
          className="absolute block"
          style={{
            left: piece.left,
            top: piece.top,
            width: piece.size,
            height: piece.size,
            transform: `rotate(${piece.rotate}deg)`,
            filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.30))",
          }}
        >
          <CloverSvg color={piece.color} />
        </span>
      ))}
    </div>
  );
}

// The Safety First operator: hard hat, big smile, hi-vis vest with
// reflective stripes over a blue shirt, one arm waving the flag
// (the arm and flag wave together), the other giving a thumbs up.
// The flag carries the words — text in the drawing, as asked.
function SafetyOperatorSvg() {
  return (
    <svg
      viewBox="0 0 340 300"
      className="h-auto w-full"
      role="img"
      aria-label="Glad operatör med skyddshjälm och varselväst som viftar med en flagga där det står Safety First!"
    >
      {/* Flag pole, held in the raised right hand */}
      <line x1="238" y1="196" x2="252" y2="34" stroke="#8a5a2b" strokeWidth="7" strokeLinecap="round" />
      {/* Waving flag */}
      <g className="safety-flag">
        <path
          d="M252 36 C 278 26 302 40 330 30 L 330 92 C 302 102 278 88 252 98 Z"
          fill="#16a34a"
          stroke="#14532d"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <text
          x="291"
          y="60"
          textAnchor="middle"
          fontSize="21"
          fontWeight="800"
          fill="#ffffff"
          fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
        >
          Safety
        </text>
        <text
          x="291"
          y="84"
          textAnchor="middle"
          fontSize="21"
          fontWeight="800"
          fill="#ffffff"
          fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
        >
          First!
        </text>
      </g>
      {/* Raised arm (waves with the flag) */}
      <g className="safety-arm">
        <path
          d="M196 196 C 216 178 230 160 240 138"
          fill="none"
          stroke="#2563eb"
          strokeWidth="24"
          strokeLinecap="round"
        />
        <circle cx="242" cy="132" r="13" fill="#f2c79b" />
      </g>
      {/* Left arm, thumbs up */}
      <path
        d="M104 198 C 82 190 66 176 58 156"
        fill="none"
        stroke="#2563eb"
        strokeWidth="24"
        strokeLinecap="round"
      />
      <circle cx="56" cy="148" r="13" fill="#f2c79b" />
      <path
        d="M56 148 L 56 124"
        stroke="#f2c79b"
        strokeWidth="11"
        strokeLinecap="round"
      />
      {/* Legs and boots */}
      <path d="M128 252 L 124 284" stroke="#334155" strokeWidth="24" strokeLinecap="round" />
      <path d="M172 252 L 178 284" stroke="#334155" strokeWidth="24" strokeLinecap="round" />
      <ellipse cx="118" cy="290" rx="17" ry="7" fill="#1f2937" />
      <ellipse cx="186" cy="290" rx="17" ry="7" fill="#1f2937" />
      {/* Shirt under the vest */}
      <path
        d="M102 178 C 102 162 124 152 150 152 C 176 152 198 162 198 178 L 202 252 C 202 262 98 262 98 252 Z"
        fill="#2563eb"
      />
      {/* Hi-vis vest: lime panels, open at the front, with silver
          reflective stripes */}
      <path
        d="M102 178 C 102 164 118 155 136 152 L 146 256 L 100 256 Z"
        fill="#a3e635"
      />
      <path
        d="M198 178 C 198 164 182 155 164 152 L 154 256 L 200 256 Z"
        fill="#a3e635"
      />
      <path d="M101 206 L 144 206 L 145 220 L 100 220 Z" fill="#e5e7eb" />
      <path d="M199 206 L 156 206 L 155 220 L 200 220 Z" fill="#e5e7eb" />
      <path d="M100 236 L 146 236 L 146 248 L 100 248 Z" fill="#e5e7eb" />
      <path d="M200 236 L 154 236 L 154 248 L 200 248 Z" fill="#e5e7eb" />
      {/* Head */}
      <circle cx="150" cy="112" r="42" fill="#f2c79b" />
      <circle cx="108" cy="114" r="8" fill="#f2c79b" />
      <circle cx="192" cy="114" r="8" fill="#f2c79b" />
      {/* Happy eyes and big smile */}
      <path d="M124 108 C 128 102 136 102 140 108" fill="none" stroke="#1f2937" strokeWidth="4" strokeLinecap="round" />
      <path d="M160 108 C 164 102 172 102 176 108" fill="none" stroke="#1f2937" strokeWidth="4" strokeLinecap="round" />
      <path
        d="M128 126 C 138 140 162 140 172 126 C 162 133 138 133 128 126 Z"
        fill="#7c2d12"
      />
      <circle cx="118" cy="122" r="7" fill="#fda4af" opacity="0.65" />
      <circle cx="182" cy="122" r="7" fill="#fda4af" opacity="0.65" />
      {/* Hard hat */}
      <path
        d="M104 96 C 104 62 124 44 150 44 C 176 44 196 62 196 96 Z"
        fill="#facc15"
      />
      <path
        d="M138 46 C 142 38 158 38 162 46 L 164 96 L 136 96 Z"
        fill="#eab308"
      />
      <rect x="94" y="92" width="112" height="13" rx="6.5" fill="#f59e0b" />
    </svg>
  );
}

function SafetyCelebration({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      onClick={onClose}
      aria-label="Safety First! Tryck på skärmen för att stänga."
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/35 px-6"
    >
      <span className="safety-pop block w-[min(82vw,340px)]">
        <SafetyOperatorSvg />
      </span>
    </button>
  );
}

// The one overlay at the app root. Listens for celebrate() calls,
// shows the celebration for ~2.5 s and removes it by itself; the
// Safety First operator also closes on a tap anywhere.
function CelebrationOverlay() {
  const [showing, setShowing] = useState<{
    kind: CelebrationKind;
    id: number;
  } | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const timerRef = useRef<number | null>(null);
  const nextIdRef = useRef(1);

  useEffect(() => {
    const onCelebrate = (event: Event) => {
      const kind = (event as CustomEvent<CelebrationKind>).detail;
      if (kind !== "clover" && kind !== "safety") return;
      setReducedMotion(
        window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      );
      if (timerRef.current != null) window.clearTimeout(timerRef.current);
      setShowing({ kind, id: nextIdRef.current++ });
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        setShowing(null);
      }, CELEBRATION_MS);
    };
    window.addEventListener(CELEBRATION_EVENT, onCelebrate);
    return () => {
      window.removeEventListener(CELEBRATION_EVENT, onCelebrate);
      if (timerRef.current != null) window.clearTimeout(timerRef.current);
    };
  }, []);

  function closeNow() {
    if (timerRef.current != null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
    setShowing(null);
  }

  if (!showing) return null;
  if (showing.kind === "safety") {
    return <SafetyCelebration key={showing.id} onClose={closeNow} />;
  }
  return (
    <div key={showing.id}>
      <span role="status" className="sr-only">
        Grönt NOx — på eller under brukets mål!
      </span>
      {reducedMotion ? <CloverCluster /> : <CloverRain />}
    </div>
  );
}

// The small NOx-target editor, shared by the curve legend's quick
// edit and Inställningar: one field, one save tap, and the red line
// on the curve moves as soon as the settings refetch. Seeded from
// the saved target each time it mounts (the legend popover mounts on
// open, the settings panel on tab switch), so it never shows a stale
// value. onSaved lets the legend popover close itself; onCancel adds
// an Avbryt button beside Spara.
function NoxTargetEditor({
  targetNox,
  onSaved,
  onCancel,
  autoFocus,
}: {
  targetNox: number;
  onSaved?: () => void;
  onCancel?: () => void;
  autoFocus?: boolean;
}) {
  const queryClient = useQueryClient();
  const inputId = useId();
  const [text, setText] = useState(() =>
    String(targetNox).replace(".", ","),
  );
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const save = useMutation({
    mutationFn: (value: number) => api.setNoxTarget({ targetNox: value }),
    onSuccess: () => {
      setError("");
      setSaved(true);
      onSaved?.();
    },
    onError: () => {
      setSaved(false);
      setError("Det gick inte att spara NOx-målet. Försök igen.");
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["settings"] }),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    const value = parseNum(text);
    if (value == null || value < 1 || value > 10000) {
      setSaved(false);
      setError(
        "Skriv ett NOx-mål mellan 1 och 10 000 mg/Nm³, till exempel 155.",
      );
      return;
    }
    save.mutate(value);
  }

  return (
    <form onSubmit={submit}>
      <label
        htmlFor={inputId}
        className="block text-sm font-medium text-[var(--dim)]"
      >
        Brukets NOx-mål (mg/Nm³)
      </label>
      <div className="mt-1 flex flex-wrap items-center gap-2">
        <input
          id={inputId}
          {...FIELDS.setNoxTarget.targetNox}
          aria-label="Brukets NOx-mål i mg/Nm³"
          type="text"
          inputMode="decimal"
          autoFocus={autoFocus}
          className="w-28 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-base text-[var(--text)]"
          value={text}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            setText(e.target.value);
            setSaved(false);
          }}
        />
        <button
          type="submit"
          disabled={save.isPending}
          className="rounded-[var(--radius)] bg-[var(--accent)] px-4 py-2 font-semibold text-[var(--on-accent)] disabled:opacity-50"
        >
          {save.isPending ? "Sparar…" : "Spara"}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={save.isPending}
            className="rounded-[var(--radius)] border border-[var(--border)] px-4 py-2 font-medium disabled:opacity-50"
          >
            Avbryt
          </button>
        )}
      </div>
      {error && (
        <p
          role="alert"
          className="mt-2 text-sm font-medium text-[var(--warn)]"
        >
          {error}
        </p>
      )}
      {saved && !onCancel && (
        <p className="mt-2 text-sm font-medium text-[var(--good)]">
          NOx-målet sparades — den röda linjen i kurvan är uppdaterad.
        </p>
      )}
    </form>
  );
}

// First use, gathered in one box: shift team, own curve colour and
// the mill's NOx target (prefilled with 160). Shown only to a
// brand-new user who has picked neither team nor colour yet — never
// to an existing user with saved settings. One save stores all three
// and the box disappears, leaving the start page clean; afterwards
// the same three choices live under Inställningar.
function KomIgangBox() {
  const queryClient = useQueryClient();
  const [team, setTeam] = useState<ShiftTeam | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [targetText, setTargetText] = useState(String(DEFAULT_NOX_TARGET));
  const [error, setError] = useState("");
  const save = useMutation({
    mutationFn: (payload: {
      team: ShiftTeam;
      color: string;
      targetNox: number;
    }) =>
      api.saveOnboarding({
        team: payload.team,
        color: payload.color as Parameters<
          typeof api.saveOnboarding
        >[0]["color"],
        targetNox: payload.targetNox,
      }),
    onSuccess: () => setError(""),
    onError: () =>
      setError("Det gick inte att spara. Försök igen."),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["settings"] }),
  });

  const targetValue = parseNum(targetText);
  const targetValid =
    targetValue != null && targetValue >= 1 && targetValue <= 10000;
  const complete = team != null && color != null && targetValid;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (team == null || color == null) {
      setError("Välj skiftlag och färg först.");
      return;
    }
    if (!targetValid || targetValue == null) {
      setError(
        "Skriv ett NOx-mål mellan 1 och 10 000 mg/Nm³, till exempel 160.",
      );
      return;
    }
    save.mutate({ team, color, targetNox: targetValue });
  }

  return (
    <section
      aria-label="Kom igång"
      className="mt-6 rounded-[var(--radius)] border border-[var(--accent)] bg-[var(--surface)] p-4"
    >
      <h2 className="text-lg font-semibold">Kom igång</h2>
      <p className="mt-1 text-sm text-[var(--dim)]">
        Tre snabba val, sen är startsidan ren. Allt går att ändra
        senare under Inställningar, längst ner på fliken Skifttoppen.
      </p>
      <form onSubmit={submit}>
        <div className="mt-4">
          <h3 className="font-semibold">1. Ditt skiftlag</h3>
          <p className="mt-1 text-sm text-[var(--dim)]">
            Skiftlagen är A, B, C, D, E och F. Passen du loggar märks
            med ditt lag.
          </p>
          <div className="mt-2">
            <TeamPicker value={team} onPick={setTeam} />
          </div>
        </div>
        <div className="mt-5">
          <h3 className="font-semibold">2. Din färg på kurvan</h3>
          <p className="mt-1 text-sm text-[var(--dim)]">
            När du kör pannan ritas din del av NOx-kurvan i färgen du
            väljer. Op2 — Operatör 2, den andra operatören på passet —
            visas alltid i vitt.
          </p>
          <div className="mt-2">
            <ColorPicker value={color} onPick={setColor} />
          </div>
        </div>
        <div className="mt-5">
          <label
            htmlFor="kom-igang-nox-mal"
            className="block font-semibold"
          >
            3. Brukets NOx-mål (mg/Nm³)
          </label>
          <input
            id="kom-igang-nox-mal"
            {...FIELDS.saveOnboarding.targetNox}
            type="text"
            inputMode="decimal"
            className="mt-2 w-28 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-base text-[var(--text)]"
            value={targetText}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setTargetText(e.target.value)
            }
          />
          <p className="mt-1 text-sm text-[var(--dim)]">
            Den röda linjen i kurvan. Förifyllt med {DEFAULT_NOX_TARGET}{" "}
            — ändra om ert bruk har ett annat mål.
          </p>
        </div>
        {error && (
          <p
            role="alert"
            className="mt-3 text-sm font-medium text-[var(--warn)]"
          >
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={!complete || save.isPending}
          className="mt-4 w-full rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 font-semibold text-[var(--on-accent)] disabled:opacity-50"
        >
          {save.isPending ? "Sparar…" : "Spara och kom igång"}
        </button>
        {!complete && !save.isPending && (
          <p className="mt-2 text-sm text-[var(--dim)]">
            Välj skiftlag och färg för att spara.
          </p>
        )}
      </form>
    </section>
  );
}

// The oil toggle shared by the trim and reading forms. Oil firing
// (stödeldning) is not comparable to pure liquor firing, so a log made
// while the oil burners run is marked: in Skifttoppen it gives no
// minus points and stays out of the NOx average, and a trim under oil
// earns kämparpoäng instead.
function OilToggle({
  id,
  checked,
  onChange,
}: {
  id: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div
      className={`rounded-[var(--radius)] border px-3 py-2 ${
        checked ? "border-[var(--warn)]" : "border-[var(--border)]"
      }`}
    >
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0"
          style={{ accentColor: "var(--warn)" }}
        />
        <span>
          <span className="block font-medium">Olja på pannan (stödeldning)</span>
          <span className="block text-sm text-[var(--dim)]">
            Kryssa i när oljebrännarna är igång. Loggen räknas då inte
            in i snitt-NOx eller minuspoäng i Skifttoppen — en trimning
            under olja ger kämparpoäng i stället.
          </span>
        </span>
      </label>
    </div>
  );
}

// In-app camera, locked to the rear (environment) camera. The plain
// file input with capture="environment" was not enough on the
// operator's phone — the system camera still opened in selfie mode —
// so photo buttons now open this instead: getUserMedia with
// facingMode "environment" (exact first, so the front camera is
// never picked when a rear one exists), a live preview, and a big
// "Ta bild" button. The captured frame is handed over as a JPEG File,
// exactly like a picked photo, so all the existing prepare/read
// paths are unchanged. If the camera cannot be used (permission
// denied, no camera, insecure context), the overlay says so plainly
// and offers the old file picker as a fallback — picking an existing
// photo from the gallery still works that way.
function RearCameraCapture({
  title,
  hint,
  onCapture,
  onClose,
  onUseGallery,
}: {
  title: string;
  hint: string;
  onCapture: (file: File) => void;
  onClose: () => void;
  onUseGallery: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [capturing, setCapturing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError(
          "Kameran går inte att öppna direkt i appen på den här enheten. Välj en bild i stället — eller ta fotot med telefonens kamera först och välj det sedan.",
        );
        return;
      }
      const attempts: MediaStreamConstraints[] = [
        {
          video: {
            facingMode: { exact: "environment" },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        },
        {
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        },
      ];
      let lastError: unknown = null;
      for (const constraints of attempts) {
        try {
          const stream =
            await navigator.mediaDevices.getUserMedia(constraints);
          if (cancelled) {
            stream.getTracks().forEach((track) => track.stop());
            return;
          }
          streamRef.current = stream;
          const video = videoRef.current;
          if (video) {
            video.srcObject = stream;
            await video.play().catch(() => undefined);
          }
          setReady(true);
          return;
        } catch (err) {
          lastError = err;
          // Only an over-constrained request (no exact rear camera,
          // e.g. a laptop) is worth retrying softer; a denied
          // permission would just fail again.
          if (
            !(err instanceof DOMException) ||
            err.name !== "OverconstrainedError"
          ) {
            break;
          }
        }
      }
      if (cancelled) return;
      const denied =
        lastError instanceof DOMException &&
        (lastError.name === "NotAllowedError" ||
          lastError.name === "SecurityError");
      setError(
        denied
          ? "Appen fick inte tillgång till kameran. Tillåt kamera för Muse i telefonens inställningar (Appar → Muse → Behörigheter → Kamera) och försök igen — eller välj en bild i stället."
          : "Kameran gick inte att starta. Försök igen, eller välj en bild i stället.",
      );
    }
    void start();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelled = true;
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
    // onClose is stable enough for the overlay's lifetime; the camera
    // must start exactly once when the overlay opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function capture() {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || capturing) return;
    setCapturing(true);
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx2d = canvas.getContext("2d");
    if (!ctx2d) {
      setCapturing(false);
      setError("Bilden gick inte att ta. Försök igen.");
      return;
    }
    ctx2d.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        setCapturing(false);
        if (!blob) {
          setError("Bilden gick inte att ta. Försök igen.");
          return;
        }
        onCapture(
          new File([blob], `foto-${Date.now()}.jpg`, {
            type: "image/jpeg",
          }),
        );
      },
      "image/jpeg",
      0.92,
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex flex-col bg-black text-white"
    >
      <div className="flex items-start justify-between gap-3 px-4 pb-2 pt-4">
        <div>
          <h3 className="text-lg font-semibold">{title}</h3>
          <p className="text-sm text-white/70">
            Bakkameran används — ingen selfie. {hint}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Stäng kameran"
          className="shrink-0 rounded-[var(--radius)] border border-white/40 px-3 py-2 font-semibold"
        >
          Stäng
        </button>
      </div>
      <div className="relative min-h-0 flex-1">
        <video
          ref={videoRef}
          playsInline
          muted
          aria-label="Kamerabild från bakkameran"
          className="h-full w-full object-contain"
        />
        {!ready && !error && (
          <p className="absolute inset-0 flex items-center justify-center px-6 text-center text-white/80">
            Startar bakkameran… Tillåt kamera om telefonen frågar.
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="absolute inset-x-4 top-4 rounded-[var(--radius)] bg-white px-4 py-3 font-medium text-black"
          >
            {error}
          </p>
        )}
      </div>
      <div className="pb-safe px-4 pt-3">
        <div className="flex flex-wrap items-center gap-3 pb-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-[var(--radius)] border border-white/40 px-4 py-3 font-semibold"
          >
            Avbryt
          </button>
          <button
            type="button"
            disabled={!ready || capturing}
            onClick={capture}
            className="flex-1 rounded-[var(--radius)] bg-[var(--accent)] px-4 py-4 text-lg font-bold text-[var(--on-accent)] disabled:opacity-50"
          >
            {capturing ? "Tar bild…" : "Ta bild"}
          </button>
          <button
            type="button"
            onClick={onUseGallery}
            className="rounded-[var(--radius)] border border-white/40 px-4 py-3 font-semibold"
          >
            Välj bild i stället
          </button>
        </div>
      </div>
    </div>
  );
}

// CO above this in any elfilter lane is high CO: shown in red with a
// warning, and it blocks further NOx trimming in the AI suggestion
// until the peak is down. This 2500 ppm limit is only the early
// warning — the Skifttoppen points penalty uses the mill's actual CO
// alarm limit, 5000 ppm (see CO_PENALTY_LIMIT below).
const CO_LIMIT = 2500;

function isHighCoValue(value: number | null): boolean {
  return value != null && value > CO_LIMIT;
}

// CO trend warning: CO rising in the same elfilter lane across the
// three latest readings — each one higher than the one before, and
// at least this many ppm in total — is warned about while the value
// is still under the 2 500 limit, so the operator can add air
// before the peak arrives. The three readings must also be close
// together in time (his cadence is about one reading an hour), and
// the latest one recent, or the "trend" is just old history.
const CO_TREND_MIN_RISE = 300;
const CO_TREND_MAX_SPAN_MS = 4 * 3600_000;
const CO_TREND_MAX_AGE_MS = 3 * 3600_000;

// A CO value only counts as current for this long. Without a limit,
// a lane that was not logged on tonight's pass keeps warning on
// last night's peak (seen 19 Dec: Mitten 4 052 ppm from the night
// before, while Norr/Söder logged tonight were low). Six hours
// covers a pass half even when CO is not logged every hour.
const CO_FRESH_MAX_AGE_MS = 6 * 3600_000;

// A trim's after-value is due about this long after the trim — the
// boiler needs roughly 50 minutes to show the result. A pending trim
// older than this gets the reminder at the top of the page.
const PENDING_REMIND_MS = 50 * 60_000;

// Automatic NOx efter: a separate after-value entry is often
// unnecessary because the operator logs NOx as usual anyway. For a
// trim without a manually filled nox_after, the first ordinary
// reading in the same unit at least 40 minutes after the trim (the
// boiler needs ~50 minutes to respond; 40 is the lower bound so an
// hourly log a little early still counts) and within 6 hours is
// shown as the trim's after-value, marked "(auto)". It is computed
// in the app from existing readings and never written to the
// database — writing nox_after is denied by RLS for trims created
// by another account. A manually filled value always wins. Each
// reading is used as auto-after for at most one trim: pending trims
// are matched oldest first, so a reading goes to the earliest
// waiting trim it fits. The reading itself already counts once in
// the curve and in pass/team averages, so the auto value completes
// the trim's before → after pair (stats, best trim, no longer
// pending) without double-counting the same reading.
const AUTO_AFTER_MIN_MS = 40 * 60_000;
const AUTO_AFTER_MAX_MS = 6 * 3600_000;

type EntryWithAutoAfter = Entry & {
  auto_nox_after: number | null;
  auto_nox_after_at: string | null;
  auto_nox_after_reading_id: number | null;
};

function effectiveNoxAfter(
  entry: Entry & Partial<EntryWithAutoAfter>,
): number | null {
  return entry.nox_after ?? entry.auto_nox_after ?? null;
}

function isAutoNoxAfter(
  entry: Entry & Partial<EntryWithAutoAfter>,
): boolean {
  return entry.nox_after == null && entry.auto_nox_after != null;
}

function withAutoNoxAfter(
  entries: Entry[],
  readings: Reading[],
): EntryWithAutoAfter[] {
  const sortedReadings = [...readings].sort(
    (a, b) =>
      new Date(a.occurred_at).getTime() - new Date(b.occurred_at).getTime(),
  );
  const usedReadingIds = new Set<number>();
  const autoByEntryId = new Map<
    number,
    { value: number; at: string; readingId: number }
  >();
  const pendingOldestFirst = entries
    .filter((e) => e.nox_after == null)
    .sort(
      (a, b) =>
        new Date(a.occurred_at).getTime() -
        new Date(b.occurred_at).getTime(),
    );
  for (const entry of pendingOldestFirst) {
    const trimMs = new Date(entry.occurred_at).getTime();
    const match = sortedReadings.find((r) => {
      if (usedReadingIds.has(r.id)) return false;
      if (r.unit !== entry.unit) return false;
      if (Boolean(r.oil_active) !== Boolean(entry.oil_active)) return false;
      const dt = new Date(r.occurred_at).getTime() - trimMs;
      return dt >= AUTO_AFTER_MIN_MS && dt <= AUTO_AFTER_MAX_MS;
    });
    if (match) {
      usedReadingIds.add(match.id);
      autoByEntryId.set(entry.id, {
        value: match.nox_value,
        at: match.occurred_at,
        readingId: match.id,
      });
    }
  }
  return entries.map((entry) => {
    const auto = autoByEntryId.get(entry.id);
    return {
      ...entry,
      auto_nox_after: auto?.value ?? null,
      auto_nox_after_at: auto?.at ?? null,
      auto_nox_after_reading_id: auto?.readingId ?? null,
    };
  });
}

// The hourly logging reminder: his rhythm is a start log at the
// shift change, then one log an hour. One hour after the latest log
// inside the running pass, it is time to log again. "Senare" in the
// reminder box snoozes it (box and pling) for this long.
const HOURLY_REMIND_MS = 3600_000;
const HOURLY_SNOOZE_MS = 10 * 60_000;

function operatorLabel(op: Operator): string {
  if (op === "me") return "Jag kör";
  if (op === "start") return "Pass-start";
  // The other operator on the pass is "Op2" (operatör 2) — the app
  // explains the short form where the choice is made.
  return "Op2";
}

// Shifts follow the fixed rota the operators actually work — a pass is
// NOT split in half from whenever it happened to be logged. The crew
// arrives and leaves 30 minutes before the nominal hour, so weekday
// passes start at :30, and the swap always lands on a fixed clock time:
//
//   Weekdays (Mon–Fri), 8 h passes:
//     Förmiddag    05:30–13:30, byte 10:00  (4,5 + 3,5 h)
//     Eftermiddag  13:30–21:30, byte 18:00  (4,5 + 3,5 h)
//     Natt         21:30–05:30, byte 02:00  (4,5 + 3,5 h)
//   Weekends (Sat–Sun), 12 h passes — the shift change (skiftbyte)
//   is at 05:30 in the morning and 17:30 in the evening, both days:
//     Dag          05:30–17:30, byte 12:00  (6,5 + 5,5 h)
//     Natt         17:30–05:30, byte 00:00  (6,5 + 5,5 h)
//
// A logged pass is anchored to this rota: it is the rota pass whose
// fixed start is the latest one at or before the logged time. A start
// logged at 21:34 therefore belongs to the night pass that began
// 21:30, with its swap at 02:00 — never 01:34. A night pass logged
// after midnight belongs to the pass that started the evening before.
type ShiftKind = "weekday" | "weekend-day" | "weekend-night";

type ShiftTemplate = {
  kind: ShiftKind;
  // [day offset from the pass's start date, hour, minute]
  start: readonly [number, number, number];
  swap: readonly [number, number, number];
  end: readonly [number, number, number];
};

const WEEKDAY_TEMPLATES: ShiftTemplate[] = [
  { kind: "weekday", start: [0, 5, 30], swap: [0, 10, 0], end: [0, 13, 30] },
  { kind: "weekday", start: [0, 13, 30], swap: [0, 18, 0], end: [0, 21, 30] },
  { kind: "weekday", start: [0, 21, 30], swap: [1, 2, 0], end: [1, 5, 30] },
];

const WEEKEND_TEMPLATES: ShiftTemplate[] = [
  { kind: "weekend-day", start: [0, 5, 30], swap: [0, 12, 0], end: [0, 17, 30] },
  { kind: "weekend-night", start: [0, 17, 30], swap: [1, 0, 0], end: [1, 5, 30] },
];

function shiftTiming(startIso: string): {
  start: Date;
  swap: Date;
  end: Date;
  firstHours: number;
  secondHours: number;
  kind: ShiftKind;
  weekend: boolean;
} {
  const logged = new Date(startIso);
  const at = (
    base: Date,
    [dayOffset, hour, minute]: readonly [number, number, number],
  ) =>
    new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate() + dayOffset,
      hour,
      minute,
    );

  let best: { start: Date; swap: Date; end: Date; kind: ShiftKind } | null =
    null;
  // Yesterday's rota is a candidate too: a night pass logged after
  // midnight started the evening before.
  for (let offset = -1; offset <= 0; offset++) {
    const day = new Date(
      logged.getFullYear(),
      logged.getMonth(),
      logged.getDate() + offset,
    );
    const dow = day.getDay();
    const templates =
      dow === 0 || dow === 6 ? WEEKEND_TEMPLATES : WEEKDAY_TEMPLATES;
    for (const t of templates) {
      const start = at(day, t.start);
      if (start.getTime() > logged.getTime()) continue;
      if (best && start.getTime() <= best.start.getTime()) continue;
      best = { start, swap: at(day, t.swap), end: at(day, t.end), kind: t.kind };
    }
  }
  // `best` is always set in practice — yesterday's rota always has a
  // start before the logged time — but fall back to the logged time
  // itself rather than ever rendering nothing.
  const chosen = best ?? {
    start: logged,
    swap: logged,
    end: logged,
    kind: "weekday" as ShiftKind,
  };
  return {
    start: chosen.start,
    swap: chosen.swap,
    end: chosen.end,
    firstHours: (chosen.swap.getTime() - chosen.start.getTime()) / 3600_000,
    secondHours: (chosen.end.getTime() - chosen.swap.getTime()) / 3600_000,
    kind: chosen.kind,
    weekend: chosen.kind !== "weekday",
  };
}

function secondOperator(first: "me" | "other"): "me" | "other" {
  return first === "me" ? "other" : "me";
}

// --- The reminder pling -------------------------------------------------
// A short two-tone pling synthesised with WebAudio — no sound file to
// ship. Browsers only let a page make sound after the operator has
// tapped or clicked something in it, so the context is created (and
// resumed) on his first interaction with the app; after that the
// hourly reminder can pling on its own while the app sits open. If
// the context is still locked when the reminder fires, the box still
// shows — only the sound waits for his next tap.
let plingContext: AudioContext | null = null;

function ensurePlingContext(): AudioContext | null {
  try {
    if (!plingContext) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) return null;
      plingContext = new Ctor();
    }
    if (plingContext.state === "suspended") {
      void plingContext.resume();
    }
    return plingContext;
  } catch {
    return null;
  }
}

// Returns true only when the sound actually started — a locked
// context (no tap in the app yet) returns false, so the caller can
// retry once the operator's first tap unlocks the audio.
function playPling(): boolean {
  const ctx = ensurePlingContext();
  if (!ctx || ctx.state !== "running") return false;
  const t0 = ctx.currentTime;
  // Two soft sine notes, E6 then A6, each fading out — a gentle
  // "pling" that carries across a control room without startling.
  const notes: [number, number][] = [
    [1318.5, 0],
    [1760, 0.14],
  ];
  for (const [freq, offset] of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t0 + offset);
    gain.gain.exponentialRampToValueAtTime(0.18, t0 + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + offset + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0 + offset);
    osc.stop(t0 + offset + 0.65);
  }
  return true;
}

// The operator's own controls for the hourly pling, shown both in
// Inställningar and in the reminder box itself: a clear on/off
// switch ("Tim-pling: På / Av") and a "Testa pling" button. The
// switch only gates the sound — the reminder box shows either way,
// and the pling still only ever sounds during an active pass. The
// test button is also the audio unlock: pressing it is the tap the
// phone needs before a page may make sound, so the real pling can
// sound on its own when the hour is up. Testing plays even when the
// switch is off (it is an explicit press), and says so.
function PlingControls({
  enabled,
  onChange,
}: {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}) {
  const [testMsg, setTestMsg] = useState("");

  function testPling() {
    const ctx = ensurePlingContext();
    if (!ctx) {
      setTestMsg("Den här webbläsaren stöder inte ljud i appen.");
      return;
    }
    const play = () => {
      if (playPling()) {
        setTestMsg(
          enabled
            ? "Pling! Ljudet är upplåst i mobilen."
            : "Pling! Det hörs bara vid test — tim-plinget är avstängt.",
        );
      } else {
        setTestMsg("Tryck på ”Testa pling” en gång till för att låsa upp ljudet.");
      }
    };
    if (ctx.state === "running") play();
    else void ctx.resume().then(play).catch(play);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          onClick={() => onChange(!enabled)}
          className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 font-semibold ${
            enabled
              ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
              : "border-[var(--border)] text-[var(--dim)]"
          }`}
        >
          <span
            aria-hidden="true"
            className={`inline-block h-2.5 w-2.5 rounded-full ${
              enabled ? "bg-[var(--on-accent)]" : "bg-[var(--dim)]"
            }`}
          />
          Tim-pling: {enabled ? "På" : "Av"}
        </button>
        <button
          type="button"
          onClick={testPling}
          className="rounded-full border border-[var(--border)] px-3 py-1.5 text-sm font-medium"
        >
          Testa pling
        </button>
      </div>
      {testMsg && (
        <p role="status" className="mt-2 text-sm font-medium text-[var(--good)]">
          {testMsg}
        </p>
      )}
    </div>
  );
}

const timeFmt = new Intl.DateTimeFormat("sv-SE", {
  hour: "2-digit",
  minute: "2-digit",
});
const dayTimeFmt = new Intl.DateTimeFormat("sv-SE", {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

function fmtTime(d: Date): string {
  return timeFmt.format(d);
}

const QUICK_CHANGES = [
  "Höjde sekundärluft",
  "Sänkte sekundärluft",
  "Justerade tertiärluft",
  "Ändrade luftfördelningen",
  "Sänkte O₂-målet",
  "Höjde O₂-målet",
  "Justerade lutflödet",
  "Ändrade bränslefördelningen",
];

function fmtNum(n: number): string {
  return n.toLocaleString("sv-SE", { maximumFractionDigits: 1 });
}

function fmtSigned(n: number): string {
  if (n > 0) return `+${fmtNum(n)}`;
  if (n < 0) return `−${fmtNum(Math.abs(n))}`;
  return "0";
}

function pctOf(before: number, after: number): number | null {
  if (before <= 0) return null;
  return ((after - before) / before) * 100;
}

function fmtPct(pct: number): string {
  const sign = pct > 0 ? "+" : pct < 0 ? "−" : "";
  return `${sign}${fmtNum(Math.abs(pct))} %`;
}

function deltaColor(diff: number): string {
  if (diff < 0) return "var(--good)";
  if (diff > 0) return "var(--bad)";
  return "var(--dim)";
}

const whenFmt = new Intl.DateTimeFormat("sv-SE", {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

function fmtWhen(iso: string): string {
  return whenFmt.format(new Date(iso));
}

// The operating context fields a trim entry and a full reading share:
// O₂, load, liquor and elfilter values. Both shapes satisfy this, so the
// display helpers below work for either.
type ContextLike = {
  o2: number | null;
  load_pct: number | null;
  load_tsd: number | null;
  liquor_ts_pct: number | null;
  liquor_temp: number | null;
  esp_north_o2: number | null;
  esp_north_co: number | null;
  esp_mid_o2: number | null;
  esp_mid_co: number | null;
  esp_south_o2: number | null;
  esp_south_co: number | null;
  load?: string | null;
  note: string | null;
};

// The operating context noted with a trim or a reading: O₂, load in %
// and in ton TS/dygn, plus the note when asked for. Older trim entries
// may only carry the legacy free-text load, which is shown when no
// structured load was given.
function contextParts(entry: ContextLike, includeNote: boolean): string[] {
  const parts: (string | null)[] = [
    entry.o2 != null ? `O₂ ${fmtNum(entry.o2)} %` : null,
    entry.load_pct != null ? `Last ${fmtNum(entry.load_pct)} %` : null,
    entry.load_tsd != null ? `${fmtNum(entry.load_tsd)} ton TS/dygn` : null,
    entry.liquor_ts_pct != null
      ? `TS-halt lut ${fmtNum(entry.liquor_ts_pct)} %`
      : null,
    entry.liquor_temp != null ? `Luttemp ${fmtNum(entry.liquor_temp)} °C` : null,
    entry.load_pct == null && entry.load_tsd == null && entry.load
      ? `Last ${entry.load}`
      : null,
    includeNote ? entry.note : null,
  ];
  return parts.filter((p): p is string => Boolean(p));
}

type EspFilter = {
  name: string;
  o2: number | null;
  co: number | null;
};

function espFilters(entry: ContextLike): EspFilter[] {
  const all: EspFilter[] = [
    { name: "Norr", o2: entry.esp_north_o2, co: entry.esp_north_co },
    { name: "Mitten", o2: entry.esp_mid_o2, co: entry.esp_mid_co },
    { name: "Söder", o2: entry.esp_south_o2, co: entry.esp_south_co },
  ];
  return all.filter((f) => f.o2 != null || f.co != null);
}

function EspReadings({ entry }: { entry: ContextLike }) {
  const filters = espFilters(entry);
  if (filters.length === 0) return null;
  const highLanes = filters.filter((f) => isHighCoValue(f.co));
  return (
    <div className="mt-2">
      <p className="text-sm font-medium text-[var(--dim)]">Elfilter</p>
      <ul className="mt-1 space-y-0.5">
        {filters.map((f) => {
          const high = isHighCoValue(f.co);
          return (
            <li key={f.name} className="font-mono text-sm tabular-nums">
              <span className="font-sans font-medium">{f.name}:</span>{" "}
              {f.o2 != null ? `O₂ ${fmtNum(f.o2)} %` : "O₂ —"}
              {" · "}
              {f.co != null ? (
                <span
                  className={high ? "font-bold text-[var(--bad)]" : undefined}
                >
                  {`CO ${fmtNum(f.co)} ppm`}
                </span>
              ) : (
                "CO —"
              )}
              {high && (
                <span className="font-sans font-semibold text-[var(--bad)]">
                  {" — hög CO!"}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {highLanes.length > 0 && (
        <p
          role="alert"
          className="mt-1.5 text-sm font-semibold text-[var(--bad)]"
        >
          Varning: hög CO i{" "}
          {highLanes.map((f) => f.name).join(", ")} — över 2 500 ppm.
          Sänk CO-toppen innan du trimmar NOx vidare.
        </p>
      )}
    </div>
  );
}

// The period shown in the lists behind the Info buttons on
// Logg & Kurva (Avläsningar & pass and the trim Logg): the latest
// week by default, so the lists stay tidy, and older history is
// fetched forward only when he wants to follow the log further back
// (Senaste passet / I dag / 7 dagar / 30 dagar / All historik).
// Nothing is ever deleted by this — it only limits what is shown.
// The curve keeps its own period choice, as before.
type CurveRange = "shift" | "today" | "week" | "month" | "all";

// The time window a period covers. "shift" is the latest logged
// pass (with half an hour's margin each side, as the curve has
// always drawn it); without a logged pass it falls back to
// everything. "all" is unbounded.
function historyWindow(
  range: CurveRange,
  latestShiftStartAt: string | null,
): { from: number; to: number } {
  const now = Date.now();
  if (range === "shift" && latestShiftStartAt) {
    const timing = shiftTiming(latestShiftStartAt);
    return {
        from: timing.start.getTime(),
        to: timing.end.getTime(),

    };
  }
  if (range === "today") {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return { from: d.getTime(), to: now };
  }
  if (range === "week") return { from: now - 7 * 24 * 3600_000, to: now };
  if (range === "month") return { from: now - 30 * 24 * 3600_000, to: now };
  return { from: -Infinity, to: Infinity };
}

// How the chosen period is named in running text ("Visar …").
function historyRangeLabel(range: CurveRange): string {
  switch (range) {
    case "shift":
      return "senaste passet";
    case "today":
      return "i dag";
    case "week":
      return "senaste 7 dagarna";
    case "month":
      return "senaste 30 dagarna";
    case "all":
      return "all historik";
  }
}

// The period buttons at the top of an opened list (behind its Info
// button): latest week as standard, older history fetched forward
// on request. "Senaste passet" only appears once a pass is logged.
function HistoryRangeButtons({
  range,
  onChange,
  showShift,
  ariaLabel,
}: {
  range: CurveRange;
  onChange: (range: CurveRange) => void;
  showShift: boolean;
  ariaLabel: string;
}) {
  const btn = (value: CurveRange, label: string) => (
    <button
      key={value}
      type="button"
      onClick={() => onChange(value)}
      aria-pressed={range === value}
      className={`rounded-full border px-3 py-1 text-sm font-medium ${
        range === value
          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
          : "border-[var(--border)]"
      }`}
    >
      {label}
    </button>
  );
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label={ariaLabel}>
        {showShift && btn("shift", "Senaste passet")}
        {btn("today", "I dag")}
        {btn("week", "7 dagar")}
        {btn("month", "30 dagar")}
        {btn("all", "All historik")}
      </div>
      <p className="mt-2 text-sm text-[var(--dim)]" role="status">
        Visar {historyRangeLabel(range)}.
        {range !== "all" &&
          " Äldre historik finns kvar — välj 30 dagar eller All historik för att hämta fram den."}
      </p>
    </div>
  );
}

type CurvePoint = {
  t: number;
  value: number;
  op: Operator;
  label: string;
  loadPct?: number | null;
  loadTsd?: number | null;
};

function CurveTooltip(props: {
  active?: boolean;
  payload?: { payload: CurvePoint & Record<string, unknown> }[];
}) {
  if (!props.active || !props.payload?.length) return null;
  const p = props.payload[0]?.payload;
  if (!p) return null;
  return (
    <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm shadow">
      <p className="font-mono font-semibold tabular-nums">
        {fmtNum(p.value)}
        <span className="ml-1 font-sans font-normal text-[var(--dim)]">
          {operatorLabel(p.op)}
        </span>
      </p>
      <p className="text-[var(--dim)]">{dayTimeFmt.format(new Date(p.t))}</p>
      {typeof p.loadDisplay === "number" && (
        <p className="font-mono tabular-nums" style={{ color: "#f59e0b" }}>
          Last {fmtNum(p.loadDisplay)} {String(p.loadUnitLabel ?? "%")}
        </p>
      )}
      {typeof p.label === "string" && p.label && (
        <p className="max-w-56">{p.label}</p>
      )}
    </div>
  );
}

// The bottom menu's tab icons, drawn as simple stroke SVGs in the
// same style as the chat bubble's and microphone's icons: a curve
// for Logg & Kurva, a trophy for Skifttoppen, a bell for
// Driftnotis, a padlock for Bryt & lås and a light bulb for
// Pann-quiz. Decorative — the label under each icon names the tab.
function TabIcon({
  kind,
}: {
  kind: "curve" | "trophy" | "bell" | "lock" | "bulb";
}) {
  const paths: Record<typeof kind, ReactNode> = {
    curve: (
      <>
        <path d="M3 3v18h18" />
        <path d="m7 14 4-4 3 3 5-6" />
      </>
    ),
    trophy: (
      <>
        <path d="M7 4h10v5a5 5 0 0 1-10 0V4z" />
        <path d="M7 5H4.5c0 2.8 1.2 4.3 3.2 4.6M17 5h2.5c0 2.8-1.2 4.3-3.2 4.6" />
        <path d="M12 14v3" />
        <path d="M8.5 21h7" />
        <path d="m10 21 1-4h2l1 4" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8" />
        <path d="M10.3 21a2 2 0 0 0 3.4 0" />
      </>
    ),
    lock: (
      <>
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </>
    ),
    bulb: (
      <>
        <path d="M12 2a7 7 0 0 0-4.1 12.6c.6.5 1.1 1.4 1.1 2.4h6c0-1 .5-1.9 1.1-2.4A7 7 0 0 0 12 2z" />
        <path d="M9 21h6" />
      </>
    ),
  };
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[kind]}
    </svg>
  );
}

// Screen wake lock ("Håll skärmen vaken"): keeps the phone screen
// from going dark while the operator stands out in the plant
// reading a Bryt & lås list or a driftnotis, via the browser's
// Screen Wake Lock API (navigator.wakeLock.request("screen")).
// The sun button in the header toggles it by hand; opening the
// Bryt & lås tab always turns it on automatically — a manual
// switch-off only lasts while he stays on that tab, so the next
// time he opens Bryt & lås the lock is requested again and the
// button lights green "Vaken" once it is held. Leaving that tab
// releases an auto-started lock again (a manually started one
// stays until he taps it off).
// When the app goes to the background — leaving the app or pressing
// the phone's side button — the lock is released at once so the
// battery is not drained in his pocket, and it is requested again
// on return while it is still wanted. Browsers without the API
// (older Safari, insecure contexts) simply say so when tapped.
type WakeLockSentinelLike = {
  released: boolean;
  release: () => Promise<void>;
  addEventListener: (type: "release", listener: () => void) => void;
};
type WakeLockNavigator = Navigator & {
  wakeLock?: {
    request: (type: "screen") => Promise<WakeLockSentinelLike>;
  };
};

function useScreenWakeLock(autoTabActive: boolean) {
  const supported =
    typeof navigator !== "undefined" &&
    (navigator as WakeLockNavigator).wakeLock != null;
  const [active, setActive] = useState(false);
  const [manualOn, setManualOn] = useState(false);
  const [manualOff, setManualOff] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const sentinelRef = useRef<WakeLockSentinelLike | null>(null);
  const wanted = manualOn || (autoTabActive && !manualOff);
  const wantedRef = useRef(wanted);
  useEffect(() => {
    wantedRef.current = wanted;
  }, [wanted]);

  const request = useCallback(async () => {
    if (!supported) {
      setFailed(true);
      setMessage(
        "Att hålla skärmen vaken stöds inte i den här webbläsaren.",
      );
      return;
    }
    if (sentinelRef.current != null) return;
    if (document.visibilityState !== "visible") return;
    // A fresh attempt (e.g. Bryt & lås opened again after an
    // earlier failure) clears the old failure, so the button
    // reads "Vaken…" while requesting and green "Vaken" once
    // the lock is held.
    setFailed(false);
    setMessage("");
    try {
      const sentinel = await (
        navigator as WakeLockNavigator
      ).wakeLock!.request("screen");
      if (!wantedRef.current || document.visibilityState !== "visible") {
        // No longer wanted (tab switched / app hidden while the
        // request was in flight) — let go again right away.
        await sentinel.release().catch(() => {});
        return;
      }
      sentinelRef.current = sentinel;
      setActive(true);
      setFailed(false);
      setMessage("");
      sentinel.addEventListener("release", () => {
        if (sentinelRef.current === sentinel) sentinelRef.current = null;
        setActive(false);
      });
    } catch {
      setFailed(true);
      setMessage(
        "Skärmvakten kunde inte aktiveras i den här webbläsaren.",
      );
    }
  }, [supported]);

  const release = useCallback(() => {
    const sentinel = sentinelRef.current;
    sentinelRef.current = null;
    setActive(false);
    if (sentinel && !sentinel.released) {
      void sentinel.release().catch(() => {});
    }
  }, []);

  // Wanted state drives the lock: auto-on in Bryt & lås, manual
  // override from the header button, release when neither holds.
  // Runs on every tab switch, so entering Bryt & lås requests
  // the lock then and there, not only on first load.
  useEffect(() => {
    if (wanted) void request();
    else release();
  }, [wanted, request, release]);

  // A manual switch-off only applies while he stays on the
  // Bryt & lås tab: leaving the tab forgets it, so opening
  // Bryt & lås again always auto-starts the lock and the
  // button lights green "Vaken".
  useEffect(() => {
    if (!autoTabActive) setManualOff(false);
  }, [autoTabActive]);

  // Battery saver: hidden app (switched away, side button pressed)
  // releases the lock immediately; coming back re-requests it while
  // it is still wanted.
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") release();
      else if (wantedRef.current) void request();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () =>
      document.removeEventListener("visibilitychange", onVisibility);
  }, [request, release]);

  // Never leave a lock behind on unmount.
  useEffect(() => release, [release]);

  function toggle() {
    if (!supported) {
      setFailed(true);
      setMessage(
        "Att hålla skärmen vaken stöds inte i den här webbläsaren.",
      );
      return;
    }
    setMessage("");
    setFailed(false);
    if (wanted) {
      // Manual off wins over the Bryt & lås auto-start only
      // while he stays on the tab; leaving and reopening
      // Bryt & lås turns it on again (see the reset effect).
      setManualOn(false);
      setManualOff(true);
    } else {
      setManualOn(true);
      setManualOff(false);
    }
  }

  return { supported, active, wanted, failed, message, toggle };
}

// The header's discreet wake-lock pill: a sun icon and "Vaken"
// while the screen is held awake, "Skärmlås av" while it is not.
function WakeLockButton({
  active,
  wanted,
  failed,
  onToggle,
}: {
  active: boolean;
  wanted: boolean;
  failed: boolean;
  onToggle: () => void;
}) {
  // "Vaken" only when the lock is really held; a wanted-but-failed
  // request reads "Skärmlås av" (with the reason under the button),
  // and the brief in-flight moment reads "Vaken…".
  const on = active;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={wanted}
      aria-label="Håll skärmen vaken"
      title={
        on
          ? "Skärmen hålls vaken — tryck för att stänga av"
          : wanted && failed
            ? "Skärmvakten kunde inte aktiveras — tryck för att stänga av"
            : "Håll skärmen vaken så den inte slocknar ute i anläggningen"
      }
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium ${
        on
          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
          : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      {on ? "Vaken" : wanted && !failed ? "Vaken…" : "Skärmlås av"}
    </button>
  );
}

// The three KPI cards side by side above the curve on Logg &
// Kurva: the current NOx (the newest logged value, with its
// percent against the mill's target), the mill's target itself —
// tappable, opening the same small editor as the curve legend so
// the red line moves at once — and the CO status from the latest
// known CO per elfilter lane (Normal, Stiger while the trend
// warning is up, or Varning over the 2 500 ppm early-warning
// limit). Everything is derived from the operator's own logs; a
// card with nothing logged yet says so instead of inventing a
// value. The Aktuell NOx card also carries the discreet green-log
// counter ("Gröna loggningar: N 🍀") — how many times a newly
// logged value has landed on or under the target, saved
// server-side in settings so it survives between visits.
function KpiCards({
  currentNox,
  targetNox,
  coStatus,
  greenLogCount,
}: {
  currentNox: { value: number; unit: string; at: string } | null;
  targetNox: number;
  greenLogCount: number | null;
  coStatus: {
    status: "normal" | "rising" | "warning" | "none";
    detail: string;
  };
}) {
  const [targetEditOpen, setTargetEditOpen] = useState(false);
  // Percent against the target only makes sense in the target's
  // own unit; a ppm log shows its value without a percent.
  const pctVsTarget =
    currentNox != null && currentNox.unit === "mg/Nm³"
      ? pctOf(targetNox, currentNox.value)
      : null;
  const cardCls =
    "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3";
  const labelCls = "text-xs font-semibold text-[var(--dim)]";
  const valueCls = "mt-1 text-xl font-bold leading-tight tabular-nums";
  const coValue =
    coStatus.status === "warning"
      ? "Varning"
      : coStatus.status === "rising"
        ? "Stiger"
        : coStatus.status === "normal"
          ? "Normal"
          : "—";
  const coColor =
    coStatus.status === "warning"
      ? "var(--bad)"
      : coStatus.status === "rising"
        ? "var(--warn)"
        : coStatus.status === "normal"
          ? "var(--good)"
          : "var(--dim)";

  return (
    <section aria-label="Nyckeltal" className="mt-6">
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className={cardCls}>
          <p className={labelCls}>Aktuell NOx</p>
          {currentNox != null ? (
            <>
              <p className={valueCls}>
                {fmtNum(currentNox.value)}{" "}
                <span className="text-xs font-medium text-[var(--dim)]">
                  {currentNox.unit}
                </span>
              </p>
              {pctVsTarget != null ? (
                <p
                  className="mt-0.5 text-xs font-semibold tabular-nums"
                  style={{ color: deltaColor(pctVsTarget) }}
                >
                  {pctVsTarget === 0
                    ? "På målet"
                    : `${fmtPct(pctVsTarget)} mot mål`}
                </p>
              ) : (
                <p className="mt-0.5 text-xs text-[var(--dim)]">
                  Målet är i mg/Nm³
                </p>
              )}
              <p className="mt-0.5 text-[11px] leading-tight text-[var(--dim)]">
                {fmtWhen(currentNox.at)}
              </p>
            </>
          ) : (
            <>
              <p className={valueCls}>—</p>
              <p className="mt-0.5 text-xs text-[var(--dim)]">
                Ingen logg ännu
              </p>
            </>
          )}
          {greenLogCount != null && (
            <p className="mt-1.5 text-[11px] font-medium leading-tight text-[var(--dim)]">
              Gröna loggningar:{" "}
              <span className="font-bold tabular-nums text-[var(--good)]">
                {greenLogCount}
              </span>{" "}
              <span aria-hidden="true">🍀</span>
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setTargetEditOpen((v) => !v)}
          aria-expanded={targetEditOpen}
          aria-label={`Brukets mål ${fmtNum(targetNox)} mg/Nm³. Tryck för att ändra målvärdet.`}
          className={`${cardCls} text-left`}
        >
          <p className={labelCls}>Brukets mål</p>
          <p className={valueCls}>
            {fmtNum(targetNox)}{" "}
            <span className="text-xs font-medium text-[var(--dim)]">
              mg/Nm³
            </span>
          </p>
          <p className="mt-0.5 text-xs font-semibold text-[var(--accent)]">
            Tryck för att ändra
          </p>
        </button>
        <div className={cardCls}>
          <p className={labelCls}>CO-status</p>
          <p className={valueCls} style={{ color: coColor }}>
            {coValue}
          </p>
          <p className="mt-0.5 text-xs leading-snug text-[var(--dim)]">
            {coStatus.detail}
          </p>
        </div>
      </div>
      {targetEditOpen && (
        <div className="mt-2 rounded-[var(--radius)] border border-[var(--bad)] bg-[var(--surface)] p-3">
          <NoxTargetEditor
            targetNox={targetNox}
            autoFocus
            onSaved={() => setTargetEditOpen(false)}
            onCancel={() => setTargetEditOpen(false)}
          />
          <p className="mt-2 text-sm text-[var(--dim)]">
            Den röda mållinjen i kurvan flyttas direkt när du sparar.
          </p>
        </div>
      )}
    </section>
  );
}

// The NOx curve: every reading and every trim's before/after values as
// points over time. The stretch where the operator himself runs the
// boiler is drawn in the colour he picked; the shift start and Op2's
// stretch are always white. The plot sits on a dark panel in both
// colour modes so the white line stays visible. Shifts logged with
// "Logga pass-start" shade their two stretches in the background — the
// first stretch for whoever starts, the second after the swap (byte
// 10:00, 18:00 eller 02:00 på vardagar, 12:00 eller 00:00 på helger).
function CurveSection({
  entries,
  readings,
  shifts,
  myColorHex,
  targetNox,
}: {
  entries: Entry[];
  readings: Reading[];
  shifts: Shift[];
  myColorHex: string | null;
  // The mill's NOx target in mg/Nm³ (default 160) — the red line.
  targetNox: number;
}) {
  const meHex = myColorHex ?? ME_HEX;
  const [range, setRange] = useState<CurveRange>("week");
  const [rangeTouched, setRangeTouched] = useState(false);
  const [unitChoice, setUnitChoice] = useState<"mg/Nm³" | "ppm">("mg/Nm³");
  const [expanded, setExpanded] = useState(false);
  // The "hur kurvan körs / hur den läses" explanation is folded away
  // behind an Info / Stäng button, same as the latest-trimming info.
  const [curveInfoOpen, setCurveInfoOpen] = useState(false);
  // The quick NOx-target editor, opened by tapping "Mål …" in the
  // legend and shown right beside it.
  const [targetEditOpen, setTargetEditOpen] = useState(false);
  const lastTapRef = useRef(0);

  // Lock page scroll while the full-screen curve is open.
  useEffect(() => {
    if (!expanded) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [expanded]);

  // Double-click on desktop, double-tap on touch: open full-screen.
  // onDoubleClick covers mouse; the tap timer covers phones where a
  // double-tap does not always surface as a dblclick in the webview.
  function handleCurveActivate() {
    const now = Date.now();
    if (now - lastTapRef.current < 400) {
      lastTapRef.current = 0;
      setExpanded(true);
    } else {
      lastTapRef.current = now;
    }
  }

  // Until the operator picks a period himself, the curve follows the
  // latest logged shift once shifts have loaded.
  useEffect(() => {
    if (!rangeTouched && shifts.length > 0) setRange("shift");
  }, [shifts, rangeTouched]);

  const unitsPresent = useMemo(() => {
    const s = new Set<string>();
    readings.forEach((r) => s.add(r.unit));
    entries.forEach((e) => s.add(e.unit));
    return s;
  }, [entries, readings]);
  const unit = unitsPresent.has(unitChoice)
    ? unitChoice
    : unitsPresent.has("mg/Nm³")
      ? "mg/Nm³"
      : "ppm";

  const latestShift = shifts[0];

  const { points, windowShifts, domain } = useMemo(() => {
    const all: CurvePoint[] = [];
    // A reading that serves as a trim's automatic after-value is
    // labelled as such in the tooltip. It is plotted once, at its
    // real time — no extra invented point at the trim's time.
    const autoAfterByReadingId = new Map<number, string>();
    for (const e of entries) {
      const withAuto = e as EntryWithAutoAfter;
      if (isAutoNoxAfter(withAuto) && withAuto.auto_nox_after_reading_id != null) {
        autoAfterByReadingId.set(
          withAuto.auto_nox_after_reading_id,
          `${e.change} (efter, auto)`,
        );
      }
    }
    for (const r of readings) {
      if (r.unit !== unit) continue;
      all.push({
        t: new Date(r.occurred_at).getTime(),
        value: r.nox_value,
        op: r.operator,
        label: autoAfterByReadingId.get(r.id) ?? r.note ?? "",
        loadPct: r.load_pct,
        loadTsd: r.load_tsd,
      });
    }
    for (const e of entries) {
      if (e.unit !== unit) continue;
      const t = new Date(e.occurred_at).getTime();
      const op: Operator = e.operator ?? "me";
      all.push({
        t,
        value: e.nox_before,
        op,
        label: `${e.change} (före)`,
        loadPct: e.load_pct,
        loadTsd: e.load_tsd,
      });
      // A trim whose after-value is still pending only contributes its
      // before point — no invented after point on the curve.
      if (e.nox_after != null) {
        all.push({
          t,
          value: e.nox_after,
          op,
          label: `${e.change} (efter)`,
          loadPct: e.load_pct,
          loadTsd: e.load_tsd,
        });
      }
    }
    all.sort((a, b) => a.t - b.t || a.value - b.value);

    const { from, to } = historyWindow(range, latestShift?.start_at ?? null);
    let dMin = from;
    let dMax = to;
    if (range === "shift" && latestShift) {
      const timing = shiftTiming(latestShift.start_at);
      dMin = timing.start.getTime();
      dMax = timing.end.getTime();
    }
    const filtered = all.filter((p) => p.t >= dMin && p.t <= dMax);
    const inWindow = shifts.filter((s) => {
      const timing = shiftTiming(s.start_at);
      return timing.end.getTime() >= dMin && timing.start.getTime() <= dMax;
    });
    if (filtered.length && range !== "shift") {
      dMin = filtered[0]!.t;
      dMax = filtered[filtered.length - 1]!.t;
    }
    if (dMax - dMin < 3600_000) {
      dMin -= 1800_000;
      dMax += 1800_000;
    }
    return { points: filtered, windowShifts: inWindow, domain: [dMin, dMax] as [number, number] };

  }, [entries, readings, shifts, range, unit, latestShift]);

  // Rows for the two coloured lines: "me" is blue, everything else
  // (start + colleague) is the black series. The colour must change at
  // the moment the operator changes — not a segment early — so:
  //  - a point where the operator changes carries its value in BOTH
  //    series: the outgoing line ends there, the incoming line starts
  //    there, and the segment before it keeps the outgoing colour;
  //  - when a logged shift's swap time falls between two points of
  //    different operators, an interpolated split point is inserted at
  //    the swap itself, so the colour changes at the swap even when no
  //    reading was logged exactly then.
  //
  // Breaks between shifts: readings are normally logged about once an
  // hour, so a gap of more than 3 hours means a stretch with no
  // logging — typically between two passes. A null break row is
  // inserted in the middle of such a gap and the lines do NOT connect
  // across nulls, so the curve stops at the last point of a pass and
  // starts again at the first point of the next, instead of drawing
  // one straight line across the unlogged hours. No swap interpolation
  // is done across a break either.
  const GAP_BREAK_MS = 3 * 3600_000;
  const rows = useMemo(() => {
    const group = (op: Operator) => (op === "me" ? "me" : "other");
    const swapTimes = windowShifts
      .map((s) => shiftTiming(s.start_at).swap.getTime())
      .sort((a, b) => a - b);
    type ExtendedPoint = CurvePoint & { isBreak?: boolean };
    const extended: ExtendedPoint[] = [];
    points.forEach((p, i) => {
      extended.push(p);
      const next = points[i + 1];
      if (!next) return;
      if (next.t - p.t > GAP_BREAK_MS) {
        extended.push({
          t: p.t + (next.t - p.t) / 2,
          value: p.value,
          op: p.op,
          label: "",
          isBreak: true,
        });
        return;
      }
      if (group(next.op) === group(p.op)) return;
      for (const s of swapTimes) {
        if (s > p.t && s < next.t) {
          const frac = (s - p.t) / (next.t - p.t);
          extended.push({
            t: s,
            value: p.value + (next.value - p.value) * frac,
            op: next.op,
            label: "Byte",
          });
        }
      }
    });
    return extended.map((p, i) => {
      const row: CurvePoint & { me?: number | null; other?: number | null } =
        { ...p };
      if (p.isBreak) {
        row.me = null;
        row.other = null;
        return row;
      }
      row[group(p.op)] = p.value;
      const prev = extended[i - 1];
      if (prev && !prev.isBreak && group(prev.op) !== group(p.op)) {
        row[group(prev.op)] = p.value;
      }
      return row;
    });
  }, [points, windowShifts]);

  const spanMs = domain[1] - domain[0];
  const tickFmt = (t: number) =>
    spanMs > 36 * 3600_000
      ? new Intl.DateTimeFormat("sv-SE", { day: "numeric", month: "short" }).format(new Date(t))
      : fmtTime(new Date(t));

  const meVals = points.filter((p) => p.op === "me").map((p) => p.value);
  const otherVals = points.filter((p) => p.op !== "me").map((p) => p.value);
  const avg = (xs: number[]) =>
    xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
  const avgMe = avg(meVals);
  const avgOther = avg(otherVals);
  // The operator's own stretch against the start/Op2 stretch, in
  // percent: negative is lower NOx, i.e. an improvement.
  const deltaPct =
    avgMe != null && avgOther != null ? pctOf(avgOther, avgMe) : null;

  // The mill's NOx target (default 160 mg/Nm³, settable in the
  // legend's quick editor and in Inställningar). Drawn as a red
  // horizontal line in both the inline and the full-screen chart
  // (they share renderChart). Only meaningful in mg/Nm³ — in ppm the
  // line is left out rather than misplaced.
  const showTarget = unit === "mg/Nm³";
  // The y domain always includes the target, so the line is visible
  // even when every logged value sits above (or below) it.
  const yDomain = useMemo<[number, number] | ["auto", "auto"]>(() => {
    if (!points.length) return ["auto", "auto"];
    const values = points.map((p) => p.value);
    const lo = Math.min(...values, ...(showTarget ? [targetNox] : []));
    const hi = Math.max(...values, ...(showTarget ? [targetNox] : []));
   
     const pad = Math.max(8, (hi - lo) * 0.14);
    return [Math.floor(lo - pad * 0.6), Math.ceil(hi + pad)];
  }, [points, showTarget, targetNox]);


  // Load line INSIDE the NOx chart, like the red target line but
  // moving with the logged load: same time axis and period, built
  // from the load logged with the same readings/trims. Context only —
  // low NOx at low load reads differently than low NOx from trimming.
  // No grades and no warning colours on load. Percent is preferred;
  // ton TS/day is used when no percent was logged. Points without a
  // load value are skipped so they never break the line, and gaps over
  // 3 hours break it just like the NOx curve.
  const loadUnit = points.some((p) => p.loadPct != null) ? "%" : "tDS/d";
  const loadRows = useMemo(() => {
    const raw: { t: number; load: number; unit: string }[] = [];
    for (const p of points) {
      const v = loadUnit === "%" ? p.loadPct : p.loadTsd;
      if (v == null) continue;
      const last = raw[raw.length - 1];
      if (last && last.t === p.t) last.load = v;
      else raw.push({ t: p.t, load: v, unit: loadUnit });
    }
    const out: { t: number; load: number | null; unit: string }[] = [];
    raw.forEach((r, i) => {
      out.push(r);
      const next = raw[i + 1];
      if (next && next.t - r.t > GAP_BREAK_MS) {
        out.push({ t: r.t + (next.t - r.t) / 2, load: null, unit: loadUnit });
      }
    });
    return out;
  }, [points, loadUnit]);
  const loadValues = loadRows
    .map((r) => r.load)
    .filter((v): v is number => v != null);
  const loadDomain = useMemo<[number, number] | ["auto", "auto"]>(() => {
    if (!loadValues.length) return ["auto", "auto"];
    const lo = Math.min(...loadValues);
    const hi = Math.max(...loadValues);
    const pad = Math.max(loadUnit === "%" ? 3 : 100, (hi - lo) * 0.2);
    return [Math.max(0, Math.floor(lo - pad)), Math.ceil(hi + pad)];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadRows, loadUnit]);
  const latestLoad = loadValues.length
    ? loadValues[loadValues.length - 1]
    : null;


  // Rows for the chart with the load line merged in: exact load where
  // logged, interpolated between load points up to 3 hours apart so
  // points without a load value do not break the line, null across
  // longer gaps and at break rows so the line stops between passes.
  const chartRows = useMemo(() => {
    const loadPts = loadRows.filter(
      (r): r is { t: number; load: number; unit: string } => r.load != null,
    );
    return rows.map((row) => {
      const out: typeof row & {
        loadLine: number | null;
        loadDisplay: number | null;
        loadUnitLabel: string;
      } = { ...row, loadLine: null, loadDisplay: null, loadUnitLabel: loadUnit };
      if ((row as { isBreak?: boolean }).isBreak || !loadPts.length)
        return out;
      const exact = loadPts.find((r) => r.t === row.t);
      if (exact) {
        out.loadLine = exact.load;
        out.loadDisplay = exact.load;
        return out;
      }
      let prev: (typeof loadPts)[number] | null = null;
      let next: (typeof loadPts)[number] | null = null;
      for (const r of loadPts) {
        if (r.t < row.t) prev = r;
        else if (r.t > row.t) { next = r; break; }
      }
      if (prev && next && next.t - prev.t <= GAP_BREAK_MS) {
        const frac = (row.t - prev.t) / (next.t - prev.t);
        out.loadLine = prev.load + (next.load - prev.load) * frac;
      }
      return out;
    });
  }, [rows, loadRows, loadUnit]);
  const LOAD_COLOR = "#f59e0b";

  // The chart itself, rendered both inline and in the full-screen
  // view with the same data, breaks and shading.
  const renderChart = () => (
    <ResponsiveContainer width="100%" height="100%">
             <LineChart data={chartRows} margin={{ top: 22, right: 4, bottom: 0, left: 0 }}>

        <CartesianGrid stroke="var(--curve-grid)" strokeDasharray="3 3" />
        {windowShifts.flatMap((s) => {
          const timing = shiftTiming(s.start_at);
          const first = s.first_operator;
          const second = secondOperator(first);
          return [
            <ReferenceArea
              key={`a-${s.id}`}
              x1={timing.start.getTime()}
              x2={timing.swap.getTime()}
              fill={first === "me" ? meHex : OTHER_HEX}
              fillOpacity={0.07}
            />,
            <ReferenceArea
              key={`b-${s.id}`}
              x1={timing.swap.getTime()}
              x2={timing.end.getTime()}
              fill={second === "me" ? meHex : OTHER_HEX}
              fillOpacity={0.07}
            />,
            <ReferenceLine
              key={`swap-${s.id}`}
              x={timing.swap.getTime()}
              stroke="var(--curve-tick)"
              strokeDasharray="4 4"
              label={{
                value: "Byte",
                position: "insideTopRight",
                                offset: 10,

                fontSize: 11,
                fill: "var(--curve-tick)",
              }}
            />,
          ];
        })}
        {showTarget && (
          <ReferenceLine
            yAxisId="nox"
            y={targetNox}
            stroke="var(--bad)"
            strokeWidth={2}
            label={{
              value: `Mål ${fmtNum(targetNox)}`,
              position: "insideTopRight",
              fontSize: 11,
              fontWeight: 600,
              fill: "var(--bad)",
            }}
          />
        )}
        <XAxis
          dataKey="t"
          type="number"
          domain={[domain[0], domain[1]]}
          tickFormatter={tickFmt}
          tick={{ fontSize: 11, fill: "var(--curve-tick)" }}
          stroke="var(--curve-grid)"
        />
        <YAxis
          yAxisId="nox"
          domain={yDomain}
          width={44}
          tick={{ fontSize: 11, fill: "var(--curve-tick)" }}
          stroke="var(--curve-grid)"
        />
        {loadValues.length > 0 && (
          <YAxis
            yAxisId="load"
            orientation="right"
            domain={loadDomain}
            width={40}
            tick={{ fontSize: 10, fill: LOAD_COLOR }}
            stroke="var(--curve-grid)"
          />
        )}
        <Tooltip content={<CurveTooltip />} />
        <Line
          yAxisId="nox"
          type="monotone"
          dataKey="other"
          stroke={OTHER_COLOR}
          strokeWidth={2.5}
          dot={{ r: 3.5 }}
          connectNulls={false}
          isAnimationActive={false}
          name="Start / Op2"
        />
        <Line
          yAxisId="nox"
          type="monotone"
          dataKey="me"
          stroke={ME_COLOR}
          strokeWidth={2.5}
          dot={{ r: 3.5 }}
          connectNulls={false}
          isAnimationActive={false}
          name="Jag kör"
        />
        {loadValues.length > 0 && (
          <Line
            yAxisId="load"
            type="monotone"
            dataKey="loadLine"
            stroke={LOAD_COLOR}
            strokeWidth={2.5}
            dot={{ r: 3 }}
            connectNulls={false}
            isAnimationActive={false}
            name="Last"
          />
        )}
      </LineChart>
    </ResponsiveContainer>
  );


  const legend = (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
      <span className="inline-flex items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-block h-[3px] w-6 rounded"
          style={{
            background: OTHER_COLOR,
            boxShadow: "0 0 0 1px var(--border)",
          }}
        />
        Start / Op2
      </span>
      <span className="inline-flex items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-block h-[3px] w-6 rounded"
          style={{
            background: ME_COLOR,
            boxShadow: "0 0 0 1px var(--border)",
          }}
        />
        Jag kör
      </span>
      {showTarget && (
        <button
          type="button"
          onClick={() => setTargetEditOpen((v) => !v)}
          aria-expanded={targetEditOpen}
          aria-label={`Ändra brukets NOx-mål, nu ${fmtNum(targetNox)} mg/Nm³`}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--bad)] px-2.5 py-1 font-semibold text-[var(--bad)]"
        >
          <span
            aria-hidden="true"
            className="inline-block h-[3px] w-6 rounded"
            style={{ background: "var(--bad)" }}
          />
          Mål {fmtNum(targetNox)}
        </button>
      )}
      {loadValues.length > 0 && (
        <span className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-[3px] w-6 rounded"
            style={{ background: LOAD_COLOR }}
          />
          Last{latestLoad != null ? ` ${fmtNum(latestLoad)} ${loadUnit}` : ""}
        </span>
      )}
      <span className="ml-auto text-[var(--dim)]">{unit}</span>
    </div>
  );

  // The quick target editor, shown right under the legend (inline and
  // full-screen alike) when "Mål …" is tapped. Saving closes it and
  // the red line moves at once.
  const targetEditor = showTarget && targetEditOpen && (
    <div className="mt-3 rounded-[var(--radius)] border border-[var(--bad)] bg-[var(--bg)] p-3">
      <NoxTargetEditor
        targetNox={targetNox}
        autoFocus
        onSaved={() => setTargetEditOpen(false)}
        onCancel={() => setTargetEditOpen(false)}
      />
      <p className="mt-2 text-sm text-[var(--dim)]">
        Den röda mållinjen i kurvan flyttas direkt när du sparar.
      </p>
    </div>
  );

  const statsLine = (avgMe != null || avgOther != null) && (
    <p className="mt-2 font-mono text-sm tabular-nums">
      {avgOther != null && <>Snitt start/Op2: {fmtNum(avgOther)} {unit}</>}
      {avgOther != null && avgMe != null && " · "}
      {avgMe != null && (
        <span style={{ color: ME_COLOR }}>
          Snitt när du kör: {fmtNum(avgMe)} {unit}
        </span>
      )}
      {avgMe != null && avgOther != null && (
        <>
          {" · "}
          <span style={{ color: deltaColor(avgMe - avgOther) }}>
            = {fmtNum(Math.abs(avgMe - avgOther))} {unit}
          </span>
        </>
      )}
      {deltaPct != null && (
        <>
          {" · "}
          <span style={{ color: deltaColor(deltaPct) }}>
            = {fmtNum(Math.abs(deltaPct))} %{" "}
            {deltaPct < 0
              ? "förbättring"
              : deltaPct > 0
                ? "försämring"
                : "oförändrat"}
          </span>
        </>
      )}
    </p>
  );

  const rangeBtn = (value: CurveRange, label: string) => (
    <button
      key={value}
      type="button"
      onClick={() => {
        setRangeTouched(true);
        setRange(value);
      }}
      aria-pressed={range === value}
      className={`rounded-full border px-3 py-1 text-sm font-medium ${
        range === value
          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
          : "border-[var(--border)]"
      }`}
    >
      {label}
    </button>
  );

  return (
    <section aria-label="NOx-kurva" className="mt-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h2 className="text-lg font-semibold">NOx-kurva</h2>
        <button
          type="button"
          onClick={() => setCurveInfoOpen((v) => !v)}
          aria-expanded={curveInfoOpen}
          aria-controls="nox-kurva-info"
          aria-label={
            curveInfoOpen
              ? "Dölj info om hur NOx-kurvan körs"
              : "Visa info om hur NOx-kurvan körs"
          }
          className="ml-auto inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1.5 text-sm font-medium"
        >
          {curveInfoOpen ? (
            <span aria-hidden="true" className="text-base leading-none">
              ✕
            </span>
          ) : (
            <span
              aria-hidden="true"
              className="flex h-5 w-5 items-center justify-center rounded-full border border-current font-serif text-sm italic leading-none"
            >
              i
            </span>
          )}
          {curveInfoOpen ? "Stäng" : "Info"}
        </button>
      </div>
      {curveInfoOpen && (
        <div
          id="nox-kurva-info"
          className="mt-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
        >
          <p className="text-sm font-medium">Så körs kurvan</p>
          <p className="mt-1 text-sm text-[var(--dim)]">
            Kurvan ritas av det du loggar: pass-start, avläsningar och
            trimningar blir punkter, och linjen dras mellan punkterna i
            tidsordning. Varje punkt färgas efter vem som kör pannan just
            då — så kurvan visar både NOx-nivån och vem som kört.
          </p>
          <p className="mt-3 text-sm font-medium">Så läser du den</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-[var(--dim)]">
            <li>
              Op2 = Operatör 2, den andra operatören på passet. Vitt =
              passets start och Op2 — det visas alltid i vitt. Din valda
              färg = när du kör pannan.
            </li>
            <li>
              Bytet mellan dig och Op2 sker på fasta klockslag: vardagar
              10:00, 18:00 och 02:00, helger 12:00 och 00:00 — bytet syns
              som skuggning i kurvan.
            </li>
            <li>
              Kurvan bryts mellan passen där inget loggats, så ingen linje
              dras över timmar utan värden.
            </li>
            <li>
              Den röda linjen är brukets NOx-mål: under{" "}
              {fmtNum(targetNox)} mg/Nm³. Tryck på ”Mål{" "}
              {fmtNum(targetNox)}” i teckenförklaringen för att ändra
              målet — linjen flyttas direkt.
            </li>
            <li>
              Dubbelklicka på kurvan för att se den i helskärm — vrid
              mobilen för liggande läge.
            </li>
          </ul>
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {latestShift && rangeBtn("shift", "Senaste passet")}
        {rangeBtn("today", "Idag")}
        {rangeBtn("week", "7 dagar")}
        {rangeBtn("all", "Alla")}
        {unitsPresent.size > 1 && (
          <span className="ml-auto flex gap-2">
            {(["mg/Nm³", "ppm"] as const).map(
              (u) =>
                unitsPresent.has(u) && (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUnitChoice(u)}
                    aria-pressed={unit === u}
                    className={`rounded-full border px-3 py-1 text-sm font-medium ${
                      unit === u
                        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                        : "border-[var(--border)]"
                    }`}
                  >
                    {u}
                  </button>
                ),
            )}
          </span>
        )}
      </div>

      <div className="mt-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3">
        {points.length === 0 ? (
          <>
            {legend}
            {targetEditor}
            <p className="py-6 text-[var(--dim)]">
              Inga punkter i kurvan än för den här perioden. Logga pass-start
              eller en avläsning nedan, så börjar kurvan ritas — vitt vid
              starten och för Op2, i din färg när du kör.
            </p>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <div className="min-w-0 flex-1">{legend}</div>
              <button
                type="button"
                onClick={() => setExpanded(true)}
                aria-label="Förstora kurvan till helskärm"
                className="shrink-0 rounded-full border border-[var(--border)] px-3 py-1 text-sm font-medium"
              >
                Förstora
              </button>
            </div>
            {targetEditor}
            <div
              className="mt-2 h-64 w-full cursor-pointer rounded-[var(--radius)] bg-[var(--curve-bg)] p-1"
              role="img"
              aria-label={`Kurva med ${points.length} NOx-punkter i ${unit}. Dubbelklicka för helskärm.`}
              onDoubleClick={() => setExpanded(true)}
              onClick={handleCurveActivate}
              title="Dubbelklicka för helskärm"
            >
              {renderChart()}
            </div>
            {statsLine}
          </>
        )}
      </div>

      {expanded && points.length > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="NOx-kurva i helskärm"
          className="fixed inset-0 z-50 flex flex-col bg-[var(--bg)] p-3 pb-safe pt-safe"
        >
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold">NOx-kurva — helskärm</h3>
            <span className="text-sm text-[var(--dim)]">
              Vrid mobilen för liggande läge.
            </span>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-label="Stäng helskärmskurvan"
              className="ml-auto shrink-0 rounded-full border border-[var(--accent)] bg-[var(--accent)] px-4 py-1.5 text-sm font-semibold text-[var(--on-accent)]"
            >
              Stäng
            </button>
          </div>
          <div className="mt-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3">
            {legend}
            {targetEditor}
          </div>
          <div
            className="mt-2 min-h-0 w-full flex-1 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--curve-bg)] p-2"
            role="img"
            aria-label={`Kurva med ${points.length} NOx-punkter i ${unit} i helskärm`}
          >
            {renderChart()}
          </div>
          {statsLine && <div className="mt-2">{statsLine}</div>}
        </div>
      )}

      {latestShift && <ShiftTimeline shift={latestShift} />}
    </section>
  );
}

// --- Miljöförtjänst ---------------------------------------------------
// What the combustion trimming alone is worth, with no chemicals
// involved: his own average NOx against a baseline he sets, the
// estimated NOx mass that was never emitted, and — only if he enters
// the mill's internal value per saved kg — what that is in kronor.
// The mass is an estimate and the box says so: a lowered concentration
// (mg/Nm³) becomes a mass only through an assumed flue-gas volume per
// ton TS, and each of his logged points is assumed to hold for one
// hour (his logging cadence) or until the next point if it comes
// sooner. The value per kg defaults to 0 and is never filled in by
// the app; the whole economy row can be hidden in the settings.
const MILJO_DEFAULT_BASELINE = 200;
const MILJO_DEFAULT_FLUE_GAS = 6000;

// Shared form classes (the App component defines its own locals with
// the same values; these serve the miljö section's settings form).
const inputCls =
  "w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-base text-[var(--text)]";
const labelCls = "block text-sm font-medium text-[var(--dim)] mb-1";

type MiljoSettings = {
  baselineNox: number | null;
  flueGasPerTds: number | null;
  noxValueSekPerKg: number | null;
  showEconomy: boolean;
};

function fmtMass(kg: number): string {
  if (kg >= 1000) return `${fmtNum(kg / 1000)} ton`;
  return `${fmtNum(kg)} kg`;
}

function fmtKr(n: number): string {
  return `${Math.round(n).toLocaleString("sv-SE")} kr`;
}

// The miljöförtjänst settings form: the NOx baseline, the assumed
// flue-gas volume per ton TS, the voluntary SEK value per saved kg
// NOx, and whether the economy part of the Miljöförtjänst box is
// shown. It lives in the Inställningar panel; the Miljöförtjänst
// section itself only shows the result. Seeded from the saved
// settings each time the panel opens (the panel mounts on open).
function MiljoSettingsForm({ settings }: { settings: MiljoSettings }) {
  const queryClient = useQueryClient();
  const numText = (v: number | null) =>
    v != null ? String(v).replace(".", ",") : "";
  const [fBaseline, setFBaseline] = useState(() =>
    numText(settings.baselineNox ?? MILJO_DEFAULT_BASELINE),
  );

  const [fFlueGas, setFFlueGas] = useState(() =>
    numText(settings.flueGasPerTds),
  );
  const [fValue, setFValue] = useState(() =>
    numText(settings.noxValueSekPerKg),
  );
  const [fShowEconomy, setFShowEconomy] = useState(settings.showEconomy);
  const [miljoError, setMiljoError] = useState("");
  const saveMiljo = useMutation({
    mutationFn: () =>
      api.setMiljoSettings({
        baselineNox: fBaseline.trim() ? parseNum(fBaseline) : null,
        flueGasPerTds: fFlueGas.trim() ? parseNum(fFlueGas) : null,
        noxValueSekPerKg: fValue.trim() ? parseNum(fValue) : null,
        showEconomy: fShowEconomy,
      }),
    onSuccess: () => setMiljoError(""),
    onError: () =>
      setMiljoError("Det gick inte att spara inställningarna. Försök igen."),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["settings"] }),
  });

  const formInvalid =
    (fBaseline.trim() !== "" && parseNum(fBaseline) == null) ||
    (fFlueGas.trim() !== "" && parseNum(fFlueGas) == null) ||
    (fValue.trim() !== "" && parseNum(fValue) == null);

  return (
    <>
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        if (!formInvalid) saveMiljo.mutate();
      }}
    >
          <div>
            <label htmlFor="miljo-baseline" className={labelCls}>
              Baslinje NOx (mg/Nm³)
            </label>
            <input
              id="miljo-baseline"
              {...FIELDS.setMiljoSettings.baselineNox}
              type="text"
              inputMode="decimal"
              className={inputCls}
              value={fBaseline}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setFBaseline(e.target.value)
              }
              placeholder={String(MILJO_DEFAULT_BASELINE)}
            />
            <p className="mt-1 text-sm text-[var(--dim)]">
              Sätts automatiskt till start-NOx varje gång du loggar en
              pass-start vid skiftbyte. Du kan ändra den här om du vill
              jämföra mot en annan siffra — den står kvar tills nästa
              pass-start loggas. Tomt fält = {MILJO_DEFAULT_BASELINE}.
            </p>
          </div>
          <div className="mt-4">
            <label htmlFor="miljo-fluegas" className={labelCls}>
              Rökgasvolym (Nm³ per ton TS) — antagande
            </label>
            <input
              id="miljo-fluegas"
              {...FIELDS.setMiljoSettings.flueGasPerTds}
              type="text"
              inputMode="decimal"
              className={inputCls}
              value={fFlueGas}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setFFlueGas(e.target.value)
              }
              placeholder={String(MILJO_DEFAULT_FLUE_GAS)}
            />
            <p className="mt-1 text-sm text-[var(--dim)]">
              Behövs för att räkna om en sänkt halt till sparad mängd.
              Tomt fält = {MILJO_DEFAULT_FLUE_GAS.toLocaleString("sv-SE")}.
              Byt om bruket har en egen siffra.
            </p>
          </div>
          <div className="mt-4">
            <label htmlFor="miljo-value" className={labelCls}>
              Värde per sparat kg NOx (kr)
            </label>
            <input
              id="miljo-value"
              {...FIELDS.setMiljoSettings.noxValueSekPerKg}
              type="text"
              inputMode="decimal"
              className={inputCls}
              value={fValue}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setFValue(e.target.value)
              }
              placeholder="0"
            />
            <p className="mt-1 text-sm text-[var(--dim)]">
              Helt frivillig, och kan vara en intern siffra från bruket.
              Lämna 0 tills driftledningen ger dig siffran — den fylls
              aldrig i automatiskt, och den visas bara här i din egen
              app.
            </p>
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              className="h-5 w-5"
              checked={fShowEconomy}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setFShowEconomy(e.target.checked)
              }
            />
            Visa ekonomiskt värde i rutan
          </label>
          <p className="mt-1 text-sm text-[var(--dim)]">
            Bocka ur om du vill ta bort ekonomidelen helt — då visas bara
            procent och sparad mängd.
          </p>
          {miljoError && (
            <p role="alert" className="mt-3 text-sm font-medium text-[var(--warn)]">
              {miljoError}
            </p>
          )}
          <button
            type="submit"
            disabled={saveMiljo.isPending || formInvalid}
            className="mt-4 w-full rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 font-semibold text-[var(--on-accent)] disabled:opacity-50"
          >
            {saveMiljo.isPending ? "Sparar…" : "Spara inställningar"}
          </button>
    </form>
      {saveMiljo.isSuccess && (
        <p className="mt-2 text-sm font-medium text-[var(--good)]">
          Inställningarna sparades.
        </p>
      )}
    </>
  );
}

// "Exportera säkerhetskopia": fetches the complete backup from the
// server (settings, trim entries, readings, shifts, driftnotiser as
// text, Bryt & lås sheets, quiz) and saves it as one JSON file —
// a straight download, or through the phone's share sheet where
// that supports files (so it can go to Files/iCloud Drive directly).
// Driftnotis photos are not in the file; they are temporary (gone
// after at most 7 days) and the section text says so.
function BackupExport() {
  const [done, setDone] = useState("");
  const [error, setError] = useState("");
  const canShareFiles = (() => {
    try {
      return (
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({
          files: [
            new File(["{}"], "easyop-sakerhetskopia.json", {
              type: "application/json",
            }),
          ],
        })
      );
    } catch {
      return false;
    }
  })();

  const exportBackup = useMutation({
    mutationFn: async (mode: "download" | "share") => {
      const backup = await api.exportBackup({});
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, "0");
      const filename = `easyop-sakerhetskopia-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;
      const file = new File([JSON.stringify(backup, null, 2)], filename, {
        type: "application/json",
      });
      if (mode === "share") {
        try {
          await navigator.share({
            files: [file],
            title: "EasyOp säkerhetskopia",
          });
        } catch (e) {
          // A cancelled share sheet is not an error.
          if (e instanceof DOMException && e.name === "AbortError") {
            return { backup, filename, mode, cancelled: true };
          }
          throw e;
        }
        return { backup, filename, mode, cancelled: false };
      }
      const url = URL.createObjectURL(file);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      return { backup, filename, mode, cancelled: false };
    },
    onSuccess: ({ backup, filename, mode, cancelled }) => {
      setError("");
      if (cancelled) {
        setDone("");
        return;
      }
      const c = backup.counts;
      const contents = `${c.trim_entries} trimningar, ${c.nox_readings} avläsningar, ${c.shifts} pass, ${c.drift_notices} driftnotiser och ${c.lockout_sheets} bryt & lås-blad`;
      setDone(
        mode === "share"
          ? `Säkerhetskopian ${filename} är delad — ${contents}.`
          : `Säkerhetskopian är nedladdad som ${filename} — ${contents}. Spara filen på ett säkert ställe.`,
      );
    },
    onError: () => {
      setDone("");
      setError("Det gick inte att skapa säkerhetskopian. Försök igen.");
    },
  });

  return (
    <div className="mt-2">
      <button
        type="button"
        disabled={exportBackup.isPending}
        onClick={() => exportBackup.mutate("download")}
        className="w-full rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 font-semibold text-[var(--on-accent)] disabled:opacity-50"
      >
        {exportBackup.isPending
          ? "Skapar säkerhetskopia…"
          : "Exportera säkerhetskopia"}
      </button>
      {canShareFiles && (
        <button
          type="button"
          disabled={exportBackup.isPending}
          onClick={() => exportBackup.mutate("share")}
          className="mt-2 w-full rounded-[var(--radius)] border border-[var(--border)] px-4 py-3 font-semibold disabled:opacity-50"
        >
          Dela säkerhetskopian (spara i Filer m.m.)
        </button>
      )}
      {done && (
        <p className="mt-2 text-sm font-medium text-[var(--good)]">
          {done}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="mt-2 text-sm font-medium text-[var(--warn)]"
        >
          {error}
        </p>
      )}
    </div>
  );
}

// --- Inställningar ------------------------------------------------------
// One panel for the app's own settings and data handling, shown at
// the bottom of the "Skifttoppen" tab. It gathers
// what used to sit in separate spots: his curve colour (Op2 is
// always white), his shift team, the mill's NOx target (the same
// three choices as the first-use "Kom igång" box), the hourly reminder's pling
// on/off (kept on the phone, like the snooze — it is this phone's
// sound), the "Fotoförbud-läge" safety switch (on by default —
// hides every camera function in the app) and the miljöförtjänst
// settings — plus a short note on
// what the app is not connected to, the "Exportera säkerhetskopia"
// backup download (whole log as one JSON file) and the
// clear-all-data button.
// Clearing wipes every trim, reading, pass and driftnotis but never
// the settings themselves, and the app stays.
function SettingsPanel({
  myColor,
  myTeam,
  targetNox,
  miljoSettings,
  onPickColor,
  colorPending,
  colorError,
  onPickTeam,
  teamPending,
  teamError,
  plingEnabled,
  onPlingChange,
  photoBanMode,
  onPhotoBanChange,
  photoBanPending,
  photoBanError,
}: {
  myColor: string | null;
  myTeam: ShiftTeam | null;
  targetNox: number;
  miljoSettings: MiljoSettings;
  onPickColor: (hex: string) => void;
  colorPending: boolean;
  colorError: string;
  onPickTeam: (team: ShiftTeam) => void;
  teamPending: boolean;
  teamError: string;
  plingEnabled: boolean;
  onPlingChange: (enabled: boolean) => void;
  // "Fotoförbud-läge": on hides every camera button and
  // image-upload field in the app. On by default.
  photoBanMode: boolean;
  onPhotoBanChange: (enabled: boolean) => void;
  photoBanPending: boolean;
  photoBanError: string;
}) {
  const queryClient = useQueryClient();
    const [userEmail, setUserEmail] = useState<string>("");
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data?.user?.email ?? "");
    });
  }, []);

  const [confirmClear, setConfirmClear] = useState(false);
  const [clearError, setClearError] = useState("");
  const [cleared, setCleared] = useState(false);
  const clearAll = useMutation({
    mutationFn: () => api.clearAllData({}),
    onSuccess: () => {
      setClearError("");
      setConfirmClear(false);
      setCleared(true);
    },
    onError: () =>
      setClearError("Det gick inte att rensa datan. Försök igen."),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["trim-entries"] });
      queryClient.invalidateQueries({ queryKey: ["nox-readings"] });
      queryClient.invalidateQueries({ queryKey: ["shifts"] });
      queryClient.invalidateQueries({ queryKey: ["drift-notices"] });
    },
  });

  return (
    <section
      aria-label="Inställningar"
      className="mt-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
    >
      <h2 className="text-lg font-semibold">Inställningar</h2>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3">
        <div>
          <p className="text-xs text-[var(--dim)]">Inloggad som</p>
          <p className="text-sm font-medium">{userEmail || "Inloggat konto"}</p>
        </div>
        <button
          type="button"
          onClick={async () => {
            await supabase.auth.signOut();
            window.location.reload();
          }}
          className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--fg)]"
        >
          Logga ut
        </button>
      </div>


      <div className="mt-4">
        <h3 className="font-semibold">
          Fotoförbud-läge (dölj kamerafunktioner)
        </h3>
        <div className="mt-2">
          <button
            type="button"
            role="switch"
            aria-checked={photoBanMode}
            aria-label="Fotoförbud-läge"
            disabled={photoBanPending}
            onClick={() => onPhotoBanChange(!photoBanMode)}
            className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 font-semibold disabled:opacity-50 ${
              photoBanMode
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                : "border-[var(--border)] text-[var(--dim)]"
            }`}
          >
            <span
              aria-hidden="true"
              className={`inline-block h-2.5 w-2.5 rounded-full ${
                photoBanMode ? "bg-[var(--on-accent)]" : "bg-[var(--dim)]"
              }`}
            />
            Fotoförbud-läge: {photoBanMode ? "På" : "Av"}
          </button>
        </div>
        <p className="mt-2 text-sm text-[var(--dim)]">
          Döljer alla kamerafunktioner så att appen kan användas
          tryggt på anläggningar med fotoförbud.
        </p>
        <p className="mt-1 text-sm text-[var(--dim)]">
          {photoBanMode
            ? "På: inga kameraknappar eller bilduppladdningar syns någonstans i appen — allt sker i text. Läget är på som standard."
            : "Av: kamerafunktionerna visas som vanligt — ”Logga med foto”, foto i Driftnotis och ”Fota låslista” i Bryt & lås."}
        </p>
        {photoBanPending && (
          <p className="mt-2 text-sm text-[var(--dim)]">
            Sparar fotoförbud-läget…
          </p>
        )}
        {photoBanError && (
          <p
            role="alert"
            className="mt-2 text-sm font-medium text-[var(--warn)]"
          >
            {photoBanError}
          </p>
        )}
      </div>

      <div className="mt-6">
        <h3 className="font-semibold">Din färg på kurvan — ”Jag kör”</h3>
        <p className="mt-1 text-sm text-[var(--dim)]">
          När du kör pannan ritas din del av NOx-kurvan i färgen du
          väljer här. Op2 — Operatör 2, den andra operatören på passet —
          visas alltid i vitt på kurvan. Det går inte att ändra.
        </p>
        <div className="mt-2">
          <ColorPicker
            value={myColor}
            onPick={onPickColor}
            disabled={colorPending}
          />
        </div>
        {colorPending && (
          <p className="mt-2 text-sm text-[var(--dim)]">Sparar färgen…</p>
        )}
        {colorError && (
          <p
            role="alert"
            className="mt-2 text-sm font-medium text-[var(--warn)]"
          >
            {colorError}
          </p>
        )}
      </div>

      <div className="mt-6">
        <h3 className="font-semibold">Ditt skiftlag</h3>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Bruket har sex skiftlag: A, B, C, D, E och F. Välj det lag du
          tillhör — passen du loggar märks med laget, och nya pass
          förifylls med det.
        </p>
        <div className="mt-2">
          <TeamPicker
            value={myTeam}
            onPick={onPickTeam}
            disabled={teamPending}
          />
        </div>
        {teamPending && (
          <p className="mt-2 text-sm text-[var(--dim)]">
            Sparar skiftlaget…
          </p>
        )}
        {teamError && (
          <p
            role="alert"
            className="mt-2 text-sm font-medium text-[var(--warn)]"
          >
            {teamError}
          </p>
        )}
      </div>

      <div className="mt-6">
        <h3 className="font-semibold">Brukets NOx-mål</h3>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Den röda mållinjen i NOx-kurvan. Standard är{" "}
          {DEFAULT_NOX_TARGET} mg/Nm³ — ändra om ert bruk har ett annat
          mål. Det går också att trycka på ”Mål {fmtNum(targetNox)}” i
          kurvans teckenförklaring för att ändra direkt där.
        </p>
        <div className="mt-2">
          <NoxTargetEditor targetNox={targetNox} />
        </div>
      </div>

      <div className="mt-6">
        <h3 className="font-semibold">Tim-påminnelsens pling</h3>
        <p className="mt-1 text-sm text-[var(--dim)]">
          En timme efter senaste loggningen under ett aktivt pass
          visas påminnelserutan — och om plinget är på låter ett
          kort pling. Är plinget av visas bara rutan, helt tyst.
          Plinget låter bara under aktivt pass och tystnar helt när
          passet slutar. Ljudet hörs bara medan appen är öppen;
          ”Testa pling” låser upp ljudet i mobilen direkt.
        </p>
        <div className="mt-2">
          <PlingControls enabled={plingEnabled} onChange={onPlingChange} />
        </div>
      </div>

      <div className="mt-6">
        <h3 className="font-semibold">Miljöförtjänst</h3>
        <div className="mt-2">
          <MiljoSettingsForm settings={miljoSettings} />
        </div>
      </div>

      <div className="mt-6 border-t border-[var(--border)] pt-4">
        <h3 className="font-semibold">Om appen och datan</h3>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Ingen koppling till pannans styrsystem. Fotot vid bildläsning
          sparas aldrig. Det gäller också fotot på bryt &amp;
          lås-pappret: det används bara för AI-läsningen, sparas
          aldrig och visas inte efteråt.
        </p>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Foton på en driftnotis (upp till tre per notis) sparas
          däremot, i högst 7 dagar — de raderas automatiskt efter 7
          dagar. När notisen markeras som återställd tas hela
          notisen bort direkt: text, positionsnummer och foto
          försvinner, och bara aktiva notiser syns i listan.
        </p>
        <p className="mt-1 text-sm text-[var(--dim)]">
          All loggad data ligger bara i den här appen, i ditt eget
          konto. Dina inställningar — fotoförbud-läge, färg,
          skiftlag, NOx-mål, tim-pling och miljöförtjänst — finns
          kvar även om du rensar
          loggen nedan.
        </p>
      </div>

      <div className="mt-6 border-t border-[var(--border)] pt-4">
        <h3 className="font-semibold">Säkerhetskopia</h3>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Ladda ner en kopia av hela loggen som en fil: trimningar,
          NOx-avläsningar, pass, driftnotiser, bryt &amp; lås-blad,
          pann-quiz och dina inställningar. Foton på driftnotiser
          ingår inte — de är tillfälliga och raderas efter högst 7
          dagar. Ta gärna en kopia före större steg, till exempel
          innan du rensar data nedan. Filen innehåller dina
          driftvärden, så förvara den som loggen själv.
        </p>
        <BackupExport />
      </div>

      <div className="mt-6 border-t border-[var(--border)] pt-4">
        <h3 className="font-semibold">Rensa data</h3>
        {!confirmClear ? (
          <>
            <button
              type="button"
              onClick={() => {
                setConfirmClear(true);
                setCleared(false);
              }}
              className="mt-2 w-full rounded-[var(--radius)] border-2 border-[var(--bad)] px-4 py-3 font-semibold text-[var(--bad)]"
            >
              Rensa all loggad data
            </button>
            {cleared && (
              <p className="mt-2 text-sm font-medium text-[var(--good)]">
                All loggad data är rensad. Dina inställningar finns
                kvar.
              </p>
            )}
          </>
        ) : (
          <div className="mt-2 rounded-[var(--radius)] border-2 border-[var(--bad)] p-3">
            <p className="font-semibold text-[var(--bad)]">
              Är du säker? Alla trimningar, avläsningar, pass,
              driftnotiser och bryt &amp; lås-blad raderas.
            </p>
            <p className="mt-1 text-sm text-[var(--dim)]">
              Det går inte att ångra. Appen och dina inställningar
              (fotoförbud-läge, färg, skiftlag, NOx-mål, tim-pling
              och miljöförtjänst)
              finns kvar.
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                disabled={clearAll.isPending}
                onClick={() => clearAll.mutate()}
                className="flex-1 rounded-[var(--radius)] bg-[var(--bad)] px-4 py-3 font-semibold text-white disabled:opacity-50"
              >
                {clearAll.isPending ? "Rensar…" : "Ja, rensa allt"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="flex-1 rounded-[var(--radius)] border border-[var(--border)] px-4 py-3 font-semibold"
              >
                Avbryt
              </button>
            </div>
          </div>
        )}
        {clearError && (
          <p
            role="alert"
            className="mt-2 text-sm font-medium text-[var(--warn)]"
          >
            {clearError}
          </p>
        )}
      </div>
    </section>
  );
}


function MiljoSection({
  entries,
  readings,
  settings,
}: {
  entries: Entry[];
  readings: Reading[];
  settings: MiljoSettings;
}) {
  const baseline = settings.baselineNox ?? MILJO_DEFAULT_BASELINE;
  const flueGas = settings.flueGasPerTds ?? MILJO_DEFAULT_FLUE_GAS;
  const valuePerKg = settings.noxValueSekPerKg ?? 0;

  const stats = useMemo(() => {
    type P = { t: number; value: number; op: Operator; loadTsd: number | null };
    const points: P[] = [];
    const isMgUnit = (u?: string | null) => !u || u.toLowerCase().startsWith("mg");
    for (const r of readings) {
      if (!isMgUnit(r.unit)) continue;
      points.push({
        t: new Date(r.occurred_at).getTime(),
        value: r.nox_value,
        op: (r.operator ?? "me") as Operator,
        loadTsd: r.load_tsd,
      });
    }
    for (const e of entries) {
      if (!isMgUnit(e.unit)) continue;
      const t = new Date(e.occurred_at).getTime();
      const op: Operator = (e.operator ?? "me") as Operator;
      points.push({ t, value: e.nox_before, op, loadTsd: e.load_tsd });
      if (e.nox_after != null) {
        points.push({ t, value: e.nox_after, op, loadTsd: e.load_tsd });
      }
    }
    points.sort((a, b) => a.t - b.t);
    const ownPoints = points.filter((p) => p.op === "me");
    const mePoints = ownPoints.length ? ownPoints : points;

    const avgMe = mePoints.length
      ? mePoints.reduce((a, p) => a + p.value, 0) / mePoints.length
      : null;
    // Load: prefer the load logged on his own points, fall back to any
    // logged load. Without a load the saved mass cannot be estimated.
    const loadOf = (xs: P[]) => {
      const vals = xs
        .map((p) => p.loadTsd)
        .filter((v): v is number => v != null);
      return vals.length
        ? vals.reduce((a, b) => a + b, 0) / vals.length
        : null;
    };
    const avgLoad = loadOf(mePoints) ?? loadOf(points);
    // Hours his points stand for: one hour each (his logging cadence),
    // or until the next logged point when it comes sooner.
    let meHours = 0;
    points.forEach((p, i) => {
      if (p.op !== "me") return;
      const next = points[i + 1];
      const gapH = next ? (next.t - p.t) / 3600_000 : 1;
      meHours += Math.max(0, Math.min(gapH, 1));
    });
    let savedKg: number | null = null;
    if (avgMe != null && avgLoad != null) {
      const delta = Math.max(0, baseline - avgMe);
      savedKg = (delta * flueGas * avgLoad * (meHours / 24)) / 1_000_000;
    }
    return { avgMe, avgLoad, meHours, meCount: mePoints.length, savedKg };
  }, [entries, readings, baseline, flueGas]);

  const reductionPct =
    stats.avgMe != null ? ((baseline - stats.avgMe) / baseline) * 100 : null;
  // The box itself changes colour with the result against the baseline:
  // green when his average is below it (förbättring), yellow when it is
  // exactly on it (oförändrat), red when it is above it (försämring).
  // No colour until he has logged points of his own.
  const miljoStatus =
    stats.avgMe == null
      ? null
      : stats.avgMe < baseline
        ? "improved"
        : stats.avgMe > baseline
          ? "worse"
          : "same";
  const miljoStatusLabel =
    miljoStatus === "improved"
      ? "Förbättring"
      : miljoStatus === "worse"
        ? "Försämring"
        : miljoStatus === "same"
          ? "Oförändrat"
          : null;
  const miljoStatusColor =
    miljoStatus === "improved"
      ? "var(--good)"
      : miljoStatus === "worse"
        ? "var(--bad)"
        : miljoStatus === "same"
          ? "var(--warn)"
          : null;
  const miljoBoxStyle =
    miljoStatusColor != null
      ? {
          backgroundColor: `color-mix(in srgb, ${miljoStatusColor} 12%, var(--surface))`,
          borderColor: miljoStatusColor,
        }
      : undefined;
  const valueSek =
    stats.savedKg != null && valuePerKg > 0
      ? stats.savedKg * valuePerKg
      : null;

  return (
    <section aria-label="Miljöförtjänst" className="mt-8">
      <h2 className="text-lg font-semibold">Miljöförtjänst</h2>
      <p className="mt-1 text-sm text-[var(--dim)]">
        Bara förbränningstrimning. Jämfört med baslinjen{" "}
        {fmtNum(baseline)} mg/Nm³, under tiden du själv kört och loggat.
      </p>


      <div
        className="mt-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
        style={miljoBoxStyle}
      >
        {stats.avgMe == null ? (
          <p className="text-[var(--dim)]">
            Inga avläsningar där du själv kör än. När du loggar NOx under
            din egen körning räknas miljöförtjänsten ut här.
          </p>
        ) : (
          <>
            {miljoStatusLabel && miljoStatusColor && (
              <p className="mb-3">
                <span
                  className="inline-block rounded-full border px-3 py-1 text-sm font-semibold"
                  style={{
                    color: miljoStatusColor,
                    borderColor: miljoStatusColor,
                  }}
                >
                  {miljoStatusLabel}
                </span>
              </p>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p
                  className="font-mono text-3xl font-semibold tabular-nums"
                  style={{
                    color:
                      reductionPct != null
                        ? deltaColor(-reductionPct)
                        : undefined,
                  }}
                >
                  {reductionPct != null
                    ? reductionPct > 0
                      ? `−${fmtNum(reductionPct)} %`
                      : `${fmtNum(Math.abs(reductionPct))} %`
                    : "—"}
                </p>
                <p className="text-sm text-[var(--dim)]">
                  {miljoStatus === "worse"
                    ? "högre NOx än baslinjen"
                    : miljoStatus === "same"
                      ? "samma NOx som baslinjen"
                      : "lägre NOx än baslinjen"}
                </p>
              </div>
              <div>
                <p className="font-mono text-3xl font-semibold tabular-nums">
                  {stats.savedKg != null ? fmtMass(stats.savedKg) : "—"}
                </p>
                <p className="text-sm text-[var(--dim)]">
                  uppskattat sparat NOx
                </p>
              </div>
            </div>
            <p className="mt-3 text-sm text-[var(--dim)]">
              Ditt snitt: {fmtNum(stats.avgMe)} mg/Nm³ mot baslinje{" "}
              {fmtNum(baseline)} mg/Nm³, under {fmtNum(stats.meHours)}{" "}
              loggade timmar
              {stats.avgLoad != null
                ? ` med snittlast ${fmtNum(stats.avgLoad)} ton TS/dygn`
                : ""}
              .
            </p>
            {stats.savedKg == null && (
              <p className="mt-1 text-sm text-[var(--dim)]">
                Sparad mängd kan inte uppskattas ännu: logga lasten (ton
                TS/dygn) i avläsningarna så räknas den ut.
              </p>
            )}
            {settings.showEconomy && (
              <p className="mt-2 text-sm">
                {valueSek != null ? (
                  <>
                    Ekonomiskt värde:{" "}
                    <span className="font-mono font-semibold tabular-nums">
                      ≈ {fmtKr(valueSek)}
                    </span>{" "}
                    <span className="text-[var(--dim)]">
                      ({fmtNum(valuePerKg)} kr per sparat kg NOx)
                    </span>
                  </>
                ) : (
                  <span className="text-[var(--dim)]">
                    Ekonomiskt värde: inget angivet (0 kr). Vill du se
                    förtjänsten i kronor fyller du i brukets siffra under
                    Inställningar — eller bockar ur ekonomi där så
                    försvinner raden helt.
                  </span>
                )}
              </p>
            )}
            <p className="mt-2 text-sm text-[var(--dim)]">
              Uppskattning, inte ett exakt värde: sparad mängd räknas som
              sänkt halt × rökgasvolym {flueGas.toLocaleString("sv-SE")}{" "}
              Nm³ per ton TS × last. Varje avläsning när du kör antas
              gälla i en timme, eller fram till nästa avläsning om den
              kommer snabbare.
            </p>
          </>
        )}
      </div>
    </section>
  );
}

// The latest shift as a bar split at the swap: who runs the boiler
// first, and who takes over at the fixed swap time. The two segments
// are sized by their real lengths — on weekdays the first stretch is
// longer than the second (4,5 h mot 3,5 h).
function ShiftTimeline({ shift }: { shift: Shift }) {
  const timing = shiftTiming(shift.start_at);
  const first = shift.first_operator;
  const second = secondOperator(first);
  const now = Date.now();
  const progress =
    now >= timing.start.getTime() && now <= timing.end.getTime()
      ? ((now - timing.start.getTime()) /
          (timing.end.getTime() - timing.start.getTime())) *
        100
      : null;
  const halfLabel = (op: "me" | "other") =>
    op === "me" ? "Du kör" : "Op2";
  const halfCls = (op: "me" | "other") =>
    op === "me"
      ? "bg-[var(--curve-me)] text-white"
      : "bg-[var(--curve-other)] text-[#14201a]";
  const kindLabel =
    timing.kind === "weekday"
      ? "Vardagspass"
      : timing.kind === "weekend-day"
        ? "Helgpass, dag"
        : "Helgpass, natt";
  return (
    <div className="mt-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
      <p className="font-medium">
        Senaste pass: {dayTimeFmt.format(timing.start)} →{" "}
        {fmtTime(timing.end)}
        <span className="ml-2 text-sm font-normal text-[var(--dim)]">
          {kindLabel}: {fmtNum(timing.firstHours)} +{" "}
          {fmtNum(timing.secondHours)} timmar
        </span>
      </p>
      <div className="relative mt-3">
        <div className="flex overflow-hidden rounded-[var(--radius)] border border-[var(--border)] text-sm font-medium">
          <div
            className={`px-3 py-2 ${halfCls(first)}`}
            style={{ flexGrow: timing.firstHours, flexBasis: 0 }}
          >
            {halfLabel(first)}
            <span className="block text-xs font-normal opacity-80">
              {fmtTime(timing.start)}–{fmtTime(timing.swap)}
            </span>
          </div>
          <div
            className={`px-3 py-2 ${halfCls(second)}`}
            style={{ flexGrow: timing.secondHours, flexBasis: 0 }}
          >
            {halfLabel(second)}
            <span className="block text-xs font-normal opacity-80">
              {fmtTime(timing.swap)}–{fmtTime(timing.end)}
            </span>
          </div>
        </div>
        {progress != null && (
          <div
            aria-hidden="true"
            className="absolute -top-1 -bottom-1 w-[2px] bg-[var(--warn)]"
            style={{ left: `${progress}%` }}
          />
        )}
      </div>
      <p className="mt-2 text-sm text-[var(--dim)]">
        Byte kl {fmtTime(timing.swap)}.
        {progress != null && " Den gula linjen är nu."}
      </p>
      {shift.note && <p className="mt-1 text-sm">{shift.note}</p>}
    </div>
  );
}

function OperatorSwatch({ op }: { op: Operator }) {
  return (
    <span
      aria-hidden="true"
      className="mr-1 inline-block h-2.5 w-2.5 rounded-full align-baseline"
      style={{
        background: op === "me" ? ME_COLOR : OTHER_COLOR,
        // Op2's white needs a thin ring to stay visible on light
        // surfaces; the operator's own colour reads on its own.
        boxShadow: op === "me" ? undefined : "0 0 0 1px var(--border)",
      }}
    />
  );
}

function localInputValue(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function parseNum(value: string): number | null {
  const n = Number(value.replace(",", "."));
  return value.trim() !== "" && Number.isFinite(n) ? n : null;
}

// True when a form field's text parses to a CO value over the limit —
// the field is then shown in red with a high-CO warning.
function isHighCoText(value: string): boolean {
  return isHighCoValue(parseNum(value));
}

function HighCoWarning() {
  return (
    <p role="alert" className="mt-1 text-sm font-semibold text-[var(--bad)]">
      Varning: hög CO — över 2 500 ppm. Sänk CO-toppen innan du trimmar
      NOx vidare.
    </p>
  );
}

type PhotoPayload = {
  dataBase64: string;
  mimeType: "image/jpeg" | "image/png";
  previewUrl: string;
};

// Prepares a picked photo for the read-off: downscales it to at most
// 1280 px wide and re-encodes it as JPEG at 85 % quality, which keeps
// the upload small and the read-off fast, and normalises phone formats
// (e.g. HEIC) the vision reader cannot take. Falls back to sending the
// original file when it already is a JPEG or PNG the canvas path could
// not handle.
async function preparePhoto(file: File): Promise<PhotoPayload> {
  const MAX_WIDTH = 1280;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_WIDTH / bitmap.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Ingen canvas-kontext.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.85),
    );
    if (!blob) throw new Error("Det gick inte att göra om bilden.");
    const { dataBase64 } = await fileToBase64(blob);
    return {
      dataBase64,
      mimeType: "image/jpeg",
      previewUrl: URL.createObjectURL(blob),
    };
  } catch {
    if (file.type === "image/jpeg" || file.type === "image/png") {
      const { dataBase64 } = await fileToBase64(file);
      return {
        dataBase64,
        mimeType: file.type,
        previewUrl: URL.createObjectURL(file),
      };
    }
    throw new Error(
      "Bildformatet stöds inte. Ta fotot med kameran i appen, eller välj en JPG- eller PNG-bild.",
    );
  }
}

// Prepares a picked photo for a driftnotis: downscales it to at most
// 1000 px wide and re-encodes it as JPEG at 80 % quality, so the
// stored photo stays small. Same canvas path (and same fallback) as
// preparePhoto, with the driftnotis size and quality.
async function prepareDriftPhoto(file: File): Promise<PhotoPayload> {
  const MAX_WIDTH = 1000;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_WIDTH / bitmap.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Ingen canvas-kontext.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.8),
    );
    if (!blob) throw new Error("Det gick inte att göra om bilden.");
    const { dataBase64 } = await fileToBase64(blob);
    return {
      dataBase64,
      mimeType: "image/jpeg",
      previewUrl: URL.createObjectURL(blob),
    };
  } catch {
    if (file.type === "image/jpeg" || file.type === "image/png") {
      const { dataBase64 } = await fileToBase64(file);
      return {
        dataBase64,
        mimeType: file.type,
        previewUrl: URL.createObjectURL(file),
      };
    }
    throw new Error(
      "Bildformatet stöds inte. Ta fotot med kameran i appen, eller välj en JPG- eller PNG-bild.",
    );
  }
}


// Prepares a photo of the Bryt & lås A4 paper for the AI row reading
// only: downscales to at most 2000 px wide and re-encodes as JPEG at
// 88 % quality — larger than the other photos, because the paper's
// rows (small print, position numbers) must stay readable. The photo
// is never stored and never shown afterwards (a filled-in form
// carries names and signatures), so no preview URL is made. Same
// canvas path and fallback as preparePhoto.
async function prepareLockoutPhoto(
  file: File,
): Promise<{ dataBase64: string; mimeType: "image/jpeg" | "image/png" }> {
  const MAX_WIDTH = 2000;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_WIDTH / bitmap.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Ingen canvas-kontext.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.88),
    );
    if (!blob) throw new Error("Det gick inte att göra om bilden.");
    const { dataBase64 } = await fileToBase64(blob);
    return { dataBase64, mimeType: "image/jpeg" };
  } catch {
    if (file.type === "image/jpeg" || file.type === "image/png") {
      const { dataBase64 } = await fileToBase64(file);
      return { dataBase64, mimeType: file.type };
    }
    throw new Error(
      "Bildformatet stöds inte. Ta fotot med kameran i appen, eller välj en JPG- eller PNG-bild.",
    );
  }
}

type FormState = {
  when: string;
  change: string;
  before: string;
  after: string;
  unit: "mg/Nm³" | "ppm";
  o2: string;
  loadPct: string;
  loadTsd: string;
  espNorthO2: string;
  espNorthCo: string;
  espMidO2: string;
  espMidCo: string;
  espSouthO2: string;
  espSouthCo: string;
  liquorTsPct: string;
  liquorTemp: string;
  operator: Operator;
  oilActive: boolean;
  note: string;
};

function blankForm(): FormState {
  return {
    when: localInputValue(new Date()),
    change: "",
    before: "",
    after: "",
    unit: "mg/Nm³",
    o2: "",
    loadPct: "",
    loadTsd: "",
    espNorthO2: "",
    espNorthCo: "",
    espMidO2: "",
    espMidCo: "",
    espSouthO2: "",
    espSouthCo: "",
    liquorTsPct: "",
    liquorTemp: "",
    operator: "me",
    oilActive: false,
    note: "",
  };
}

function formFromEntry(entry: Entry): FormState {
  return {
    when: localInputValue(new Date(entry.occurred_at)),
    change: entry.change,
    before: String(entry.nox_before),
    after: entry.nox_after != null ? String(entry.nox_after) : "",
    unit: entry.unit === "ppm" ? "ppm" : "mg/Nm³",
    o2: entry.o2 != null ? String(entry.o2) : "",
    loadPct: entry.load_pct != null ? String(entry.load_pct) : "",
    loadTsd: entry.load_tsd != null ? String(entry.load_tsd) : "",
    espNorthO2: entry.esp_north_o2 != null ? String(entry.esp_north_o2) : "",
    espNorthCo: entry.esp_north_co != null ? String(entry.esp_north_co) : "",
    espMidO2: entry.esp_mid_o2 != null ? String(entry.esp_mid_o2) : "",
    espMidCo: entry.esp_mid_co != null ? String(entry.esp_mid_co) : "",
    espSouthO2: entry.esp_south_o2 != null ? String(entry.esp_south_o2) : "",
    espSouthCo: entry.esp_south_co != null ? String(entry.esp_south_co) : "",
    liquorTsPct: entry.liquor_ts_pct != null ? String(entry.liquor_ts_pct) : "",
    liquorTemp: entry.liquor_temp != null ? String(entry.liquor_temp) : "",
    operator: entry.operator ?? "me",
    oilActive: entry.oil_active,
    note: entry.note ?? "",
  };
}

type ReadingFormState = {
  when: string;
  value: string;
  unit: "mg/Nm³" | "ppm";
  operator: Operator;
  o2: string;
  loadPct: string;
  loadTsd: string;
  espNorthO2: string;
  espNorthCo: string;
  espMidO2: string;
  espMidCo: string;
  espSouthO2: string;
  espSouthCo: string;
  liquorTsPct: string;
  liquorTemp: string;
  oilActive: boolean;
  note: string;
};

function blankReadingForm(): ReadingFormState {
  return {
    when: localInputValue(new Date()),
    value: "",
    unit: "mg/Nm³",
    operator: "me",
    o2: "",
    loadPct: "",
    loadTsd: "",
    espNorthO2: "",
    espNorthCo: "",
    espMidO2: "",
    espMidCo: "",
    espSouthO2: "",
    espSouthCo: "",
    liquorTsPct: "",
    liquorTemp: "",
    oilActive: false,
    note: "",
  };
}

function readingFormFromReading(r: Reading): ReadingFormState {
  return {
    when: localInputValue(new Date(r.occurred_at)),
    value: String(r.nox_value),
    unit: r.unit === "ppm" ? "ppm" : "mg/Nm³",
    operator: r.operator,
    o2: r.o2 != null ? String(r.o2) : "",
    loadPct: r.load_pct != null ? String(r.load_pct) : "",
    loadTsd: r.load_tsd != null ? String(r.load_tsd) : "",
    espNorthO2: r.esp_north_o2 != null ? String(r.esp_north_o2) : "",
    espNorthCo: r.esp_north_co != null ? String(r.esp_north_co) : "",
    espMidO2: r.esp_mid_o2 != null ? String(r.esp_mid_o2) : "",
    espMidCo: r.esp_mid_co != null ? String(r.esp_mid_co) : "",
    espSouthO2: r.esp_south_o2 != null ? String(r.esp_south_o2) : "",
    espSouthCo: r.esp_south_co != null ? String(r.esp_south_co) : "",
    liquorTsPct: r.liquor_ts_pct != null ? String(r.liquor_ts_pct) : "",
    liquorTemp: r.liquor_temp != null ? String(r.liquor_temp) : "",
    oilActive: r.oil_active,
    note: r.note ?? "",
  };
}

// --- Skifttoppen -----------------------------------------------------
// Points per shift team (skiftlag A–F), computed from the logged
// passes and the logs inside each pass's rota window. The ranking
// sorts on points PER PASS, so logging more does not win by itself:
//
//   NOx points per pass: the pass's mean NOx at pure liquor firing
//     (readings + completed trims' after-values; oil logs excluded)
//     against the baseline — every 10 mg/Nm³ below the baseline is
//     +1 point, every 10 mg above is −1, capped at ±5 per pass.
//   CO penalty: −2 points for the pass when CO went over 5000 ppm —
//     the mill's CO alarm limit — in any elfilter lane during pure
//     liquor firing. CO over 2500 ppm is only the app's early yellow
//     warning; it gives no deduction.
//   Oil firing (stödeldning): logs under oil never give minus points
//     and stay out of the NOx average. Each trim logged under oil
//     gives +2 kämparpoäng, capped at +6 per pass, so they cannot be
//     farmed by logging a lot under oil.
const TOPPEN_MAX_NOX_POINTS = 5;
// The mill's CO alarm limit: only CO above this costs points. The
// app's 2500 ppm limit (CO_LIMIT) stays as the early warning.
const CO_PENALTY_LIMIT = 5000;
const TOPPEN_CO_PENALTY = 2;
const TOPPEN_KAMPAR_PER_TRIM = 2;
const TOPPEN_KAMPAR_MAX_PER_PASS = 6;

type TeamStats = {
  team: ShiftTeam;
  passes: number;
  totalPoints: number;
  pointsPerPass: number | null;
  snittNox: number | null;
  kampar: number;
};

function teamStats(
  entries: Entry[],
  readings: Reading[],
  shifts: Shift[],
  baseline: number,
): TeamStats[] {
  type Agg = {
    passes: number;
    totalPoints: number;
    kampar: number;
    noxSum: number;
    noxCount: number;
  };
  const blank = (): Agg => ({
    passes: 0,
    totalPoints: 0,
    kampar: 0,
    noxSum: 0,
    noxCount: 0,
  });
  const byTeam = new Map<ShiftTeam, Agg>();
  // The points penalty follows the alarm limit (5000 ppm), not the
  // 2500 ppm early warning used for the red/yellow display.
  const hasPenaltyCo = (row: {
    esp_north_co: number | null;
    esp_mid_co: number | null;
    esp_south_co: number | null;
  }) =>
    (row.esp_north_co != null && row.esp_north_co > CO_PENALTY_LIMIT) ||
    (row.esp_mid_co != null && row.esp_mid_co > CO_PENALTY_LIMIT) ||
    (row.esp_south_co != null && row.esp_south_co > CO_PENALTY_LIMIT);

  for (const s of shifts) {
    const team = s.shift_team;
    if (team == null) continue;
    const agg = byTeam.get(team) ?? blank();
    agg.passes += 1;
    const timing = shiftTiming(s.start_at);
    const startMs = timing.start.getTime();
    const endMs = timing.end.getTime();
    const inPass = (iso: string) => {
      const t = new Date(iso).getTime();
      return t >= startMs && t < endMs;
    };
    let noxSum = 0;
    let noxCount = 0;
    let highCo = false;
    let oilTrims = 0;
    for (const e of entries) {
      if (!inPass(e.occurred_at)) continue;
      if (e.oil_active) {
        oilTrims += 1;
        continue;
      }
      if (hasPenaltyCo(e)) highCo = true;
      if (e.nox_after != null) {
        noxSum += e.nox_after;
        noxCount += 1;
      }
    }
    for (const r of readings) {
      if (!inPass(r.occurred_at)) continue;
      if (r.oil_active) continue;
      if (hasPenaltyCo(r)) highCo = true;
      noxSum += r.nox_value;
      noxCount += 1;
    }
    let points = 0;
    if (noxCount > 0) {
      const avg = noxSum / noxCount;
      points += Math.max(
        -TOPPEN_MAX_NOX_POINTS,
        Math.min(TOPPEN_MAX_NOX_POINTS, (baseline - avg) / 10),
      );
      agg.noxSum += noxSum;
      agg.noxCount += noxCount;
    }
    if (highCo) points -= TOPPEN_CO_PENALTY;
    const kampar = Math.min(
      TOPPEN_KAMPAR_PER_TRIM * oilTrims,
      TOPPEN_KAMPAR_MAX_PER_PASS,
    );
    points += kampar;
    agg.kampar += kampar;
    agg.totalPoints += points;
    byTeam.set(team, agg);
  }

  return SHIFT_TEAMS.map((team) => {
    const agg = byTeam.get(team) ?? blank();
    return {
      team,
      passes: agg.passes,
      totalPoints: agg.totalPoints,
      pointsPerPass: agg.passes > 0 ? agg.totalPoints / agg.passes : null,
      snittNox: agg.noxCount > 0 ? agg.noxSum / agg.noxCount : null,
      kampar: agg.kampar,
    };
  }).sort((a, b) => {
    if (a.pointsPerPass == null && b.pointsPerPass == null) {
      return a.team.localeCompare(b.team);
    }
    if (a.pointsPerPass == null) return 1;
    if (b.pointsPerPass == null) return -1;
    if (b.pointsPerPass !== a.pointsPerPass) {
      return b.pointsPerPass - a.pointsPerPass;
    }
    return b.totalPoints - a.totalPoints;
  });
}

// The winner on top of the ladder: a small animated figure standing
// on the number-1 step, holding a flag with the leading team's
// letter. The figure's helmet and shirt use the operator's own curve
// colour — when another team takes first place, only the flag's
// letter changes.
function WinnerFigure({
  team,
  colorHex,
  pointsPerPass,
}: {
  team: ShiftTeam;
  colorHex: string;
  pointsPerPass: number | null;
}) {
  return (
    <div className="flex items-center gap-3">
      <svg
        viewBox="0 0 120 112"
        className="winner-figure h-24 w-[6.5rem] shrink-0"
        role="img"
        aria-label={`Vinnarfigur som håller en flagga med bokstaven ${team}`}
      >
        {/* Raised arm, shoulder to hand on the pole. */}
        <line x1="72" y1="54" x2="86" y2="36" stroke={colorHex} strokeWidth="6" strokeLinecap="round" />
        {/* Arm hanging down. */}
        <line x1="48" y1="54" x2="40" y2="72" stroke={colorHex} strokeWidth="6" strokeLinecap="round" />
        {/* Legs and boots. */}
        <rect x="52" y="76" width="6" height="18" fill="#475569" />
        <rect x="63" y="76" width="6" height="18" fill="#475569" />
        <rect x="49" y="92" width="11" height="4" rx="2" fill="#334155" />
        <rect x="61" y="92" width="11" height="4" rx="2" fill="#334155" />
        {/* Torso in his colour. */}
        <rect x="48" y="48" width="24" height="30" rx="4" fill={colorHex} />
        {/* Head and helmet in his colour. */}
        <circle cx="60" cy="37" r="11" fill="#eec39a" />
        <path d="M49 35 A11 11 0 0 1 71 35 Z" fill={colorHex} />
        <rect x="46" y="34" width="28" height="3.5" rx="1.75" fill={colorHex} />
        {/* Flag pole. */}
        <line x1="86" y1="4" x2="86" y2="42" stroke="#94a3b8" strokeWidth="2.5" />
        {/* The flag: waves around its pole end; only the letter changes. */}
        <g
          className="winner-flag"
          style={{ transformOrigin: "86px 8px", transformBox: "view-box" }}
        >
          <path
            d="M86 5 H117 L111.5 13 L117 21 H86 Z"
            fill="#f8faf8"
            stroke="#94a3b8"
            strokeWidth="1"
          />
          <text
            x="100"
            y="18"
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill={colorHex}
          >
            {team}
          </text>
        </g>
        {/* Podium step 1. */}
        <rect x="28" y="96" width="64" height="13" rx="2" fill="#64748b" />
        <text
          x="60"
          y="107"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill="#f8faf8"
        >
          1
        </text>
      </svg>
      <div>
        <p className="text-lg font-semibold">Skiftlag {team} leder</p>
        <p className="text-sm text-[var(--dim)]">
          {pointsPerPass != null
            ? `${fmtSigned(pointsPerPass)} poäng per pass just nu.`
            : "Förstaplatsen just nu."}
        </p>
      </div>
    </div>
  );
}

function SkifttoppenSection({
  entries,
  readings,
  shifts,
  baseline,
  myTeam,
  myColorHex,
}: {
  entries: Entry[];
  readings: Reading[];
  shifts: Shift[];
  baseline: number;
  myTeam: ShiftTeam | null;
  myColorHex: string | null;
}) {
  const stats = teamStats(entries, readings, shifts, baseline);
  const anyPasses = stats.some((s) => s.passes > 0);
  // The ladder is sorted best-first, so the leader is the first team
  // that actually has logged passes.
  const leader = stats.find((s) => s.passes > 0) ?? null;
  return (
    <section aria-label="Skifttoppen" className="mt-8">
      <h2 className="text-lg font-semibold">Skifttoppen — skiftlag A–F</h2>
      <p className="mt-1 text-sm text-[var(--dim)]">
        Poäng per pass mot baslinjen {fmtNum(baseline)} mg/Nm³. Rankingen
        sorteras på poäng per pass, så det lönar sig inte att bara logga
        mer. Bara pass med valt skiftlag räknas, och bara loggar inom
        passets tid.
      </p>
      {leader && (
        <div className="mt-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2">
          <WinnerFigure
            team={leader.team}
            colorHex={myColorHex ?? ME_HEX}
            pointsPerPass={leader.pointsPerPass}
          />
        </div>
      )}
      <ol className="mt-3 space-y-2">
        {stats.map((s, i) => (
          <li
            key={s.team}
            className="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2"
          >
            <span className="font-mono text-lg font-semibold tabular-nums">
              {i + 1}.
            </span>
            <span className="font-semibold">
              Skiftlag {s.team}
              {myTeam === s.team ? " (ditt lag)" : ""}
            </span>
            {s.passes > 0 ? (
              <>
                <span className="ml-auto font-mono text-xl font-semibold tabular-nums">
                  {fmtSigned(s.pointsPerPass ?? 0)} p/pass
                </span>
                <span className="basis-full text-sm text-[var(--dim)]">
                  Totalt {fmtSigned(s.totalPoints)} p · Snitt-NOx{" "}
                  {s.snittNox != null
                    ? `${fmtNum(s.snittNox)} mg/Nm³ (ren lutdrift)`
                    : "—"}{" "}
                  · {s.passes} {s.passes === 1 ? "pass" : "pass"} ·
                  Kämparpoäng +{fmtNum(s.kampar)}
                </span>
              </>
            ) : (
              <span className="ml-auto text-sm text-[var(--dim)]">
                Inga pass loggade än
              </span>
            )}
          </li>
        ))}
      </ol>
      {!anyPasses && (
        <p className="mt-2 text-sm text-[var(--dim)]">
          Inget lag har loggade pass än — topplistan fylls på när passen
          loggas med skiftlag.
        </p>
      )}
      <details className="mt-3">
        <summary className="cursor-pointer text-sm font-medium">
          Så räknas poängen
        </summary>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[var(--dim)]">
          <li>
            NOx-poäng per pass: passets snitt-NOx vid ren lutdrift
            (avläsningar och trimningars eftervärden) jämförs med
            baslinjen. Varje 10 mg/Nm³ under baslinjen ger +1 poäng,
            varje 10 mg över ger −1 — som mest +5 eller −5 poäng per
            pass.
          </li>
          <li>
            CO-avdrag: går CO över 5 000 ppm (larmgränsen) i något
            elfilter under passet vid ren lutdrift dras 2 poäng för
            passet. Den gula varningen vid 2 500 ppm ger inget avdrag —
            den visar bara att CO är på väg upp, innan larmet går.
          </li>
          <li>
            Olja på pannan (stödeldning): loggar under oljedrift ger
            aldrig minuspoäng och räknas inte in i snitt-NOx. Varje
            trimning som loggas under oljedrift ger +2 kämparpoäng, som
            mest +6 per pass — de går alltså inte att samla på sig genom
            att bara logga mer under olja.
          </li>
          <li>
            Rankingen sorteras på poäng per pass (totalsumman delad med
            antal pass). Totalsumma, snitt-NOx för ren lutdrift och
            antal pass visas för varje lag.
          </li>
        </ul>
      </details>
    </section>
  );
}

// --- Driftnotiser -------------------------------------------------------
// The general plant notice board: valves, pumps, the soda dissolver,
// the liquor line — anything worth telling the next shift about. A
// notice shows its position number (tag) in bold, its category, the
// description, the shift team and the time, plus clickable photo
// thumbnails (up to three per notice — there can be a long way
// between valves, and several locks to show) while the photos still
// exist. The photos are stored for at most 7 days and then deleted
// automatically, with a small note where they used to be, while the
// notice stays active. Marking the notice "Återställd" deletes the
// whole notice at once — text, position number and photos — so
// only active notices show in the list. Every notice also has
// "Dela / skicka till kollega": it opens a panel with a ready-made
// message text
// (position number, category, description, shift team, time) that
// can be sent as an SMS, shared via the phone's share sheet, or
// copied — the panel states plainly that the text goes as an
// ordinary message, not into the colleague's app.
const DRIFT_CATEGORIES = ["Panna / NOx", "Övrig drift"] as const;
type DriftCategory = (typeof DRIFT_CATEGORIES)[number];
const DRIFT_PHOTO_MAX = 3;

// The ready-made message text for sending one drift notice to a
// colleague who also has the app: position number, category,
// description, shift team and time on their own lines, so it reads
// well as an SMS and is easy for the colleague to copy from. The
// text goes as an ordinary message — it is NOT inserted into the
// colleague's app; he adds the notice in his own app himself if he
// wants it there. The share panel says exactly that.
function driftNoticeShareText(notice: DriftNotice): string {
  const lines = ["Driftnotis från EasyOp"];
  if (notice.position_number) {
    lines.push(`Positionsnummer: ${notice.position_number}`);
  }
  lines.push(`Kategori: ${notice.category}`);
  lines.push(`Beskrivning: ${notice.description}`);
  lines.push(
    notice.shift_team != null
      ? `Skiftlag: ${notice.shift_team}`
      : "Skiftlag: ej angivet",
  );
  lines.push(`Tidpunkt: ${fmtWhen(notice.created_at)}`);
  return lines.join("\n");
}

function DriftNoticesSection({
  myTeam,
  readIds,
  onMarkRead,
  photoBanMode,
}: {
  myTeam: ShiftTeam | null;
  // Ids of notices the operator has acknowledged with "OK (läst)".
  // Kept locally (localStorage) by the parent; a read notice stays
  // active in the list until it is marked "Återställd".
  readIds: number[];
  onMarkRead: (id: number) => void;
  // "Fotoförbud-läge" on: no photo upload in the form and no
  // stored notice photos shown — the notices themselves stay, in
  // pure text. The photos are hidden, never deleted by the mode.
  photoBanMode: boolean;
}) {
  const queryClient = useQueryClient();
  const noticesQuery = useQuery({
    queryKey: ["drift-notices"],
    queryFn: () => api.listDriftNotices({ limit: 200 }),
  });
  const notices = noticesQuery.data?.notices ?? [];
  const invalidateNotices = () =>
    queryClient.invalidateQueries({ queryKey: ["drift-notices"] });

  const [formOpen, setFormOpen] = useState(false);
    const [showNoticeInfo, setShowNoticeInfo] = useState(false);

  const [fPosition, setFPosition] = useState("");
  const [fDescription, setFDescription] = useState("");
  const [fCategory, setFCategory] = useState<DriftCategory>("Övrig drift");
   const [fTeams, setFTeams] = useState<string[]>([...SHIFT_TEAMS]);

  const [fPhotos, setFPhotos] = useState<PhotoPayload[]>([]);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [listError, setListError] = useState("");
  const [confirmResolveId, setConfirmResolveId] = useState<number | null>(
    null,
  );
  // Which notice's "Dela / skicka till kollega" panel is open, and
  // which notice's text was just copied (for the "Kopierad!" note).
  const [shareId, setShareId] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [lightbox, setLightbox] = useState<{
    url: string;
    label: string;
  } | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [cameraOpen, setCameraOpen] = useState(false);

  // Lock page scroll while the large photo is open, and let Escape
  // close it — same pattern as the full-screen curve.
  useEffect(() => {
    if (!lightbox) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightbox]);

  function revokeFPhotos(photos: PhotoPayload[]) {
    photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
  }

  const addNotice = useMutation({
    mutationFn: (body: Parameters<typeof api.addDriftNotice>[0]) =>
      api.addDriftNotice(body),
    onSuccess: () => {
      setFormOpen(false);
      setFPosition("");
      setFDescription("");
           setFTeams([...SHIFT_TEAMS]);

     
      revokeFPhotos(fPhotos);
      setFPhotos([]);
      setFormError("");
    },
    onError: () =>
      setFormError("Det gick inte att spara driftnotisen. Försök igen."),
    onSettled: invalidateNotices,
  });

  const resolveNotice = useMutation({
    mutationFn: (id: number) => api.resolveDriftNotice({ id }),
    onSuccess: () => {
      setConfirmResolveId(null);
      setListError("");
    },
    onError: () =>
      setListError("Det gick inte att ta bort notisen. Försök igen."),
    onSettled: invalidateNotices,
  });

  function openForm() {
    setFPosition("");
    setFDescription("");
    setFCategory("Övrig drift");
       setFTeams([...SHIFT_TEAMS]);

    revokeFPhotos(fPhotos);
    setFPhotos([]);
    setFormError("");
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setFormError("");
    revokeFPhotos(fPhotos);
    setFPhotos([]);
  }

  // Copy the notice's ready-made message text to the clipboard, so
  // the operator can paste it into any messaging app. Falls back to
  // a temporary textarea where the async clipboard API is missing.
  async function copyNoticeText(notice: DriftNotice) {
    const text = driftNoticeShareText(notice);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(notice.id);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        setCopiedId(notice.id);
      } catch {
        setCopiedId(null);
      }
      document.body.removeChild(ta);
    }
  }

  // Open the phone's own share sheet with the notice text (the
  // operator picks SMS, Messenger, mail…). A cancelled sheet is
  // not an error.
  async function shareNoticeText(notice: DriftNotice) {
    try {
      await navigator.share({ text: driftNoticeShareText(notice) });
    } catch {
      // The operator closed the share sheet — nothing to do.
    }
  }

  function onDriftPhotoPicked(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    void addDriftPhotos(files);
  }

  async function addDriftPhotos(files: File[]) {
    // Fotoförbud-läge: no photo can be attached, whatever path
    // led here.
    if (photoBanMode || files.length === 0) return;
    setFormError("");
    const room = DRIFT_PHOTO_MAX - fPhotos.length;
    if (room <= 0) {
      setFormError(
        `Högst ${DRIFT_PHOTO_MAX} foton per notis. Ta bort ett foto först om du vill byta.`,
      );
      return;
    }
    const picked = files.slice(0, room);
    setPhotoBusy(true);
    try {
      const payloads: PhotoPayload[] = [];
      for (const file of picked) {
        payloads.push(await prepareDriftPhoto(file));
      }
      setFPhotos((prev) => [...prev, ...payloads].slice(0, DRIFT_PHOTO_MAX));
      if (files.length > room) {
        setFormError(
          `Högst ${DRIFT_PHOTO_MAX} foton per notis — de första ${room} lades till.`,
        );
      }
    } catch (error) {
      setFormError(
        error instanceof Error && error.message
          ? error.message
          : "Det gick inte att använda fotot. Försök igen.",
      );
    } finally {
      setPhotoBusy(false);
    }
  }

  function removeDriftPhoto(index: number) {
    setFPhotos((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== index);
    });
  }

  function submitNotice(event: FormEvent) {
    event.preventDefault();
    const description = fDescription.trim();
    if (!description) {
      setFormError("Skriv en beskrivning av vad notisen gäller.");
      return;
    }
    if (fTeams.length === 0) {
      setFormError("Välj minst ett skiftlag som ska se notisen.");
      return;
    }
    setFormError("");
    addNotice.mutate({
      positionNumber: fPosition.trim() === "" ? null : fPosition.trim(),
           shiftTeams: fTeams,
      shiftTeam: fTeams.length > 0 ? fTeams.join(", ") : null,
      description: fDescription.trim(),

       photos: fPhotos,

        
    });
  }

  const inputClsLocal =
    "w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-base text-[var(--text)]";
  const labelClsLocal = "block text-sm font-medium text-[var(--dim)] mb-1";

  return (
    <section aria-label="Driftnotiser" className="mt-8">
      {!photoBanMode && cameraOpen && (
        <RearCameraCapture
          title="Foto till driftnotisen"
          hint="Fota objektet eller ventilen."
          onCapture={(file) => {
            setCameraOpen(false);
            void addDriftPhotos([file]);
          }}
          onClose={() => setCameraOpen(false)}
          onUseGallery={() => {
            setCameraOpen(false);
            photoInputRef.current?.click();
          }}
        />
      )}
       <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Driftnotiser</h2>
        <button
          type="button"
          onClick={() => setShowNoticeInfo((v) => !v)}
          aria-expanded={showNoticeInfo}
          className={`rounded-full border px-3 py-1 text-sm font-medium ${
            showNoticeInfo
              ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
              : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg)]"
          }`}
        >
          {showNoticeInfo ? "Dölj info" : "Info"}
        </button>
      </div>

      {showNoticeInfo && (
        <p className="mt-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3 text-sm text-[var(--dim)]">
          Allmänna driftmeddelanden i anläggningen – ventiler, pumpar,
          sodalösaren, lutlinjen och annat värt att föra vidare till
          nästa skift.{" "}
          {photoBanMode
            ? "Fotoförbud-läge är på, så notiserna är ren text utan foton."
            : "Upp till tre foton per notis sparas i högst 7 dagar."}{" "}
                  När objektet är återställt trycker du "Återställd" och bekräftar –
            då tas hela notisen bort (text, positionsnummer och foto),
            så bara aktiva notiser syns i listan. En ny notis
            markeras med "Ny" och visar en sifferbricka på Driftnotis i menyn
            tills du trycker "OK (läst)" på notisen – den ligger ändå
            kvar som aktiv tills den markeras som återställd. Med "Dela

          / skicka till kollega”
          på en notis får du en färdig text att skicka som meddelande
          till en kollega som har appen – texten går som ett vanligt
          meddelande, inte direkt in i kollegans app.
        </p>
      )}


      {!formOpen ? (
        <button
          type="button"
          onClick={openForm}
          className="mt-3 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-semibold"
        >
          + Ny driftnotis
        </button>
      ) : (
        <form
          onSubmit={submitNotice}
          className="mt-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
        >
          <h3 className="text-lg font-semibold">Ny driftnotis</h3>

          <div className="mt-4">
            <label htmlFor="drift-position" className={labelClsLocal}>
              Positionsnummer (om du vill)
            </label>
            <input
              {...FIELDS.addDriftNotice.positionNumber}
              id="drift-position"
              type="text"
              autoCapitalize="characters"
              autoCorrect="off"
              className={`${inputClsLocal} font-mono uppercase tabular-nums`}
              placeholder="t.ex. 876OS761 eller PU6464"
              value={fPosition}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setFPosition(e.target.value.toUpperCase())
              }
            />
            <p className="mt-1 text-sm text-[var(--dim)]">
              Skrivs automatiskt med versaler.
            </p>
          </div>

          <div className="mt-4">
            <label htmlFor="drift-description" className={labelClsLocal}>
              Beskrivning
            </label>
            <textarea
              {...FIELDS.addDriftNotice.description}
              id="drift-description"
              rows={3}
              className={inputClsLocal}
              placeholder="t.ex. Mekrenat på sodalösaren för att spara vitlut"
              value={fDescription}
              onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                setFDescription(e.target.value)
              }
            />
          </div>

          <div className="mt-4">
            <span className={labelClsLocal}>Kategori</span>
            <div className="flex gap-2" role="group" aria-label="Kategori">
              {DRIFT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={fCategory === cat}
                  onClick={() => setFCategory(cat)}
                  className={`flex-1 rounded-[var(--radius)] border px-3 py-2.5 font-medium ${
                    fCategory === cat
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                      : "border-[var(--border)]"
                  }`}
                >
                  {cat}
                </button>
                                      ))}
              </div>
            </div>
 <div className="mt-4">
              <span className={labelClsLocal}>Skiftlag som ska se notisen (alla förvalda)</span>
              <div className="mt-1 flex flex-wrap gap-2">
                            {SHIFT_TEAMS.map((team) => {

                  const active = fTeams.includes(team);
                  return (
                    <button
                      key={team}
                      type="button"
                      onClick={() =>
                        setFTeams((prev) =>
                          prev.includes(team)
                            ? prev.length > 1
                              ? prev.filter((t) => t !== team)
                              : prev
                            : [...prev, team]
                        )
                      }
                      className={`rounded-[var(--radius)] border px-3 py-2 text-sm font-medium ${
                        active
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                          : "border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                      }`}
                    >
                      {team}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-sm text-[var(--dim)]">
                Valt: {fTeams.join(", ")}. Minst ett skiftlag måste vara valt.
              </p>
            </div>

          {!photoBanMode && (
          <div className="mt-4">
            <span className={labelClsLocal}>
              Foton av objekten (max {DRIFT_PHOTO_MAX}, om du vill)
            </span>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              aria-label="Välj foton av objekten eller ventilerna"
              onChange={onDriftPhotoPicked}
            />
            {fPhotos.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {fPhotos.map((photo, index) => (
                  <li key={photo.previewUrl} className="w-28">
                    <img
                      src={photo.previewUrl}
                      alt={`Ditt foto ${index + 1} av objektet`}
                      className="h-28 w-28 rounded-[var(--radius)] border border-[var(--border)] object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeDriftPhoto(index)}
                      aria-label={`Ta bort foto ${index + 1}`}
                      className="mt-1 w-full rounded-[var(--radius)] border border-[var(--border)] px-2 py-1.5 text-sm font-medium"
                    >
                      Ta bort
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {fPhotos.length < DRIFT_PHOTO_MAX && (
              <button
                type="button"
                disabled={photoBusy}
                onClick={() => setCameraOpen(true)}
                className={`${fPhotos.length > 0 ? "mt-2 " : ""}w-full rounded-[var(--radius)] border border-[var(--border)] px-4 py-3 font-medium disabled:opacity-50`}
              >
                {photoBusy
                  ? "Förbereder fotot…"
                  : fPhotos.length > 0
                    ? `Ta foto med bakkameran (${fPhotos.length}/${DRIFT_PHOTO_MAX})`
                    : "Ta foto med bakkameran"}
              </button>
            )}
            {fPhotos.length < DRIFT_PHOTO_MAX && (
              <button
                type="button"
                disabled={photoBusy}
                onClick={() => photoInputRef.current?.click()}
                className="mt-2 w-full rounded-[var(--radius)] border border-[var(--border)] px-4 py-3 font-medium disabled:opacity-50"
              >
                Välj från galleri / filer
              </button>
            )}
            {fPhotos.length >= DRIFT_PHOTO_MAX && (
              <p className="mt-1 text-sm text-[var(--dim)]">
                Max {DRIFT_PHOTO_MAX} foton i den här notisen.
              </p>
            )}
            <p className="mt-1 text-sm text-[var(--dim)]">
              Varje foto skalas ner till högst 1000 px bredd (JPEG,
              80 %). Fotonen sparas i högst 7 dagar, och hela notisen
              — text, positionsnummer och foto — tas bort när den
              markeras som återställd. Det kan vara långt
              mellan olika ventiler — lägg till ett foto per ställe,
              upp till {DRIFT_PHOTO_MAX} stycken.
            </p>
          </div>
          )}

          {formError && (
            <p role="alert" className="mt-3 text-sm font-medium text-[var(--warn)]">
              {formError}
            </p>
          )}

          <div className="mt-4 flex gap-3 pb-safe">
            <button
              type="submit"
              disabled={addNotice.isPending || photoBusy}
              className="flex-1 rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 font-semibold text-[var(--on-accent)] disabled:opacity-50"
            >
              {addNotice.isPending ? "Sparar…" : "Spara driftnotis"}
            </button>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-[var(--radius)] border border-[var(--border)] px-4 py-3 font-medium"
            >
              Avbryt
            </button>
          </div>
        </form>
      )}

      {listError && (
        <p role="alert" className="mt-3 text-sm font-medium text-[var(--warn)]">
          {listError}
        </p>
      )}

      {noticesQuery.isPending ? (
        <p className="mt-4 text-[var(--dim)]">Laddar driftnotiser…</p>
      ) : noticesQuery.isError ? (
        <div className="mt-4">
          <p className="text-[var(--warn)]">
            Driftnotiserna kunde inte laddas.
          </p>
          <button
            type="button"
            onClick={() => noticesQuery.refetch()}
            className="mt-2 rounded-[var(--radius)] border border-[var(--border)] px-4 py-2 font-medium"
          >
            Försök igen
          </button>
        </div>
      ) : notices.length === 0 ? (
        <p className="mt-4 text-[var(--dim)]">
          Inga aktiva driftnotiser. Lägg till en med knappen ovan —
          till exempel en ventil, en pump eller något på sodalösaren
          som nästa skift behöver veta.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {notices.map((notice) => {
            const photoExpiresAt = new Date(
              new Date(notice.created_at).getTime() + 7 * 24 * 3600_000,
            );
            return (
              <li
                key={notice.id}
                className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
              >
                              {photoBanMode && notice.photo_urls.length > 0 ? (
                <p className="mb-2 text-sm text-[var(--dim)]">
                  Foto dolt i fotoförbud-läge – det finns kvar och
                  visas igen när läget stängs av i Inställningar.
                </p>
              ) : notice.photo_urls.length > 0 ? (
                <div className="mb-3">
                  <div className="flex flex-wrap gap-2">
                    {notice.photo_urls.map((url, index) => (
                      <button
                        key={url}
                        type="button"
                        onClick={() =>
                          setLightbox({
                            url,
                            label:
                              notice.position_number ??
                              notice.description,
                          })
                        }
                        aria-label={`Visa foto ${index + 1} av ${notice.photo_urls.length} för ${
                          notice.position_number ?? "driftnotisen"
                        } i stort format`}
                        className="block w-full"
                      >
                        <img
                          src={url}
                          alt={`Foto ${index + 1} av ${notice.position_number ?? "objektet i driftnotisen"}`}
                          className="h-48 w-full rounded-[var(--radius)] border border-[var(--border)] object-cover"
                        />
                      </button>
                    ))}
                  </div>
                  <p className="mt-1 text-sm text-[var(--dim)]">
                    Tryck på ett foto för att se det stort.{" "}
                    {notice.photo_urls.length > 1
                      ? "Fotonen raderas"
                      : "Fotot raderas"}{" "}
                    automatiskt {fmtWhen(photoExpiresAt.toISOString())}.
                  </p>
                </div>
              ) : notice.photo_had ? (
                <p className="mb-2 text-sm text-[var(--dim)]">
                  {notice.photo_delete_reason === "expired_7d"
                    ? "Foto raderat efter 7 dagar"
                    : "Foto raderat"}
                </p>
              ) : null}

                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  {notice.position_number && (
                    <span className="font-mono text-lg font-bold tabular-nums">
                      {notice.position_number}
                    </span>
                  )}
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-sm font-medium ${
                      notice.category === "Panna / NOx"
                        ? "border-[var(--accent)] text-[var(--accent)]"
                        : "border-[var(--border)] text-[var(--dim)]"
                    }`}
                  >
                    {notice.category}
                  </span>
                  {readIds.includes(notice.id) ? (
                    <span className="rounded-full border border-[var(--border)] px-2.5 py-0.5 text-sm font-medium text-[var(--dim)]">
                      Läst
                    </span>
                  ) : (
                    <span className="rounded-full bg-[var(--good)] px-2.5 py-0.5 text-sm font-bold text-white">
                      Ny
                    </span>
                  )}
                  <span className="ml-auto text-sm text-[var(--dim)]">
                    {fmtWhen(notice.created_at)}
                  </span>
                </div>

                <p className="mt-2 leading-relaxed">{notice.description}</p>

                <p className="mt-1 text-sm text-[var(--dim)]">
                  {notice.shift_team != null
                    ? `Skiftlag ${notice.shift_team}`
                    : "Inget skiftlag angivet"}
                </p>

          
                {confirmResolveId === notice.id ? (
                    <div className="mt-3 rounded-[var(--radius)] border border-[var(--border)] p-3">
                      <p className="font-medium">
                        Är objektet återställt? Hela notisen tas bort
                        då — text, positionsnummer
                        {notice.photo_urls.length > 0 ? " och foto" : ""}{" "}
                        försvinner och går inte att få tillbaka.
                      </p>
                      <div className="mt-2 flex gap-2">
                        <button
                          type="button"
                          disabled={resolveNotice.isPending}
                          onClick={() => resolveNotice.mutate(notice.id)}
                          className="flex-1 rounded-[var(--radius)] bg-[var(--accent)] px-3 py-2 font-semibold text-[var(--on-accent)] disabled:opacity-50"
                        >
                          {resolveNotice.isPending
                            ? "Tar bort…"
                            : "Ja, återställd — ta bort notisen"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmResolveId(null)}
                          className="flex-1 rounded-[var(--radius)] border border-[var(--border)] px-3 py-2 font-medium"
                        >
                          Avbryt
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {!readIds.includes(notice.id) && (
                        <button
                          type="button"
                          onClick={() => onMarkRead(notice.id)}
                          aria-label={`Markera driftnotisen ${notice.position_number ?? ""} som läst`}
                          className="rounded-[var(--radius)] bg-[var(--good)] px-4 py-2 font-bold text-[var(--on-accent)]"
                        >
                          OK (läst)
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setListError("");
                          setConfirmResolveId(notice.id);
                        }}
                        className="rounded-[var(--radius)] border border-[var(--border)] px-4 py-2 font-semibold"
                      >
                        Återställd
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCopiedId(null);
                          setShareId(
                            shareId === notice.id ? null : notice.id,
                          );
                        }}
                        aria-expanded={shareId === notice.id}
                        aria-label={`Dela driftnotisen ${notice.position_number ?? ""} med en kollega`}
                        className="rounded-[var(--radius)] border border-[var(--border)] px-4 py-2 font-semibold"
                      >
                        Dela / skicka till kollega
                      </button>
                                        {!photoBanMode && notice.photo_urls.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox({
                          url: notice.photo_urls[0],
                          label:
                            notice.position_number ?? notice.description,
                        })
                      }
                      className="rounded-[var(--radius)] bg-[var(--good)] px-4 py-2 font-semibold text-white"
                    >
                      {notice.photo_urls.length > 1
                        ? `Bilder (${notice.photo_urls.length})`
                        : "Bild"}
                    </button>
                  )}

                    </div>
                  )}

                {shareId === notice.id &&
                  (() => {
                    const shareText = driftNoticeShareText(notice);
                    const canShare =
                      typeof navigator !== "undefined" &&
                      typeof navigator.share === "function";
                    return (
                      <div className="mt-3 rounded-[var(--radius)] border border-[var(--border)] p-3">
                        <p className="font-medium">
                          Skicka notisen till en kollega
                        </p>
                        <p className="mt-1 text-sm text-[var(--dim)]">
                          Texten skickas som ett vanligt meddelande —
                          den läggs inte in automatiskt i kollegans
                          app. Kollegan får själv lägga in notisen i
                          sin egen app om han vill ha den där.
                        </p>
                        <pre className="mt-2 whitespace-pre-wrap rounded-[var(--radius)] bg-[var(--bg)] p-3 font-sans text-sm leading-relaxed">
                          {shareText}
                        </pre>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <a
                            href={`sms:?&body=${encodeURIComponent(shareText)}`}
                            aria-label={`Skicka driftnotisen ${notice.position_number ?? ""} som SMS`}
                            className="rounded-[var(--radius)] bg-[var(--accent)] px-4 py-2 font-semibold text-[var(--on-accent)]"
                          >
                            Skicka som SMS
                          </a>
                          {canShare && (
                            <button
                              type="button"
                              onClick={() => shareNoticeText(notice)}
                              className="rounded-[var(--radius)] border border-[var(--border)] px-4 py-2 font-semibold"
                            >
                              Dela…
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => copyNoticeText(notice)}
                            className="rounded-[var(--radius)] border border-[var(--border)] px-4 py-2 font-semibold"
                          >
                            {copiedId === notice.id
                              ? "Kopierad!"
                              : "Kopiera texten"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setShareId(null)}
                            className="rounded-[var(--radius)] border border-[var(--border)] px-4 py-2 font-medium"
                          >
                            Stäng
                          </button>
                        </div>
                      </div>
                    );
                  })()}
              </li>
            );
          })}
        </ul>
      )}

      {!photoBanMode && lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Foto i stort format"
          className="fixed inset-0 z-50 flex flex-col bg-black/95 p-4"
          onClick={() => setLightbox(null)}
        >
          <img
            src={lightbox.url}
            alt={`Foto av ${lightbox.label} i stort format`}
            className="min-h-0 w-full flex-1 object-contain"
          />
          <button
            type="button"
            onClick={() => setLightbox(null)}
            className="mx-auto mt-3 w-full max-w-sm rounded-[var(--radius)] bg-white px-4 py-3 font-semibold text-black pb-safe"
          >
            Stäng
          </button>
        </div>
      )}
    </section>
  );
}

// --- Bryt & lås --------------------------------------------------------
// A personal overview aid for lockout work, modelled on the mill's real
// "Låslista & Tillträdestillstånd" form. The operator photographs the
// mill's official A4 paper (rear camera, like every photo button);
// AI reads title/object, department, position number and the
// work-order rows off the photo into a tick list for him to check
// against the paper — never person names or signatures, and the
// photo itself is used for that reading only: never stored, never
// shown afterwards, because a filled-in form carries names and
// signatures — or he types
// the rows by hand when the photo cannot be read. Each row carries
// the form's columns (Operatör: Låst, Provstart, Upplåst; Underhåll:
// Återställd, Bruten, Brytkort IDnr as text); the sheet carries
// Avdelning, Datum, IDNr, Särskilda risker, Övrig information, the
// Dränering / Tillstånd slutet utrymme / Gasmätning / Ex Klass ticks
// and a free-text note. The filled-in sheet can be shown as a print
// view laid out like the form and saved/shared as an image — the
// filled-in form only, never the photo. Sheets are stored
// server-side without any photo until deleted. It NEVER
// replaces the mill's official lockout paper, lock cards, locks or
// signatures — the tab, the editor and every printout say so plainly.
const LOCKOUT_DISCLAIMER =
  "Hjälpmedel för egen överblick — ersätter inte brukets officiella bryt o lås, brytkort eller signaturer.";

type LockoutDraftItem = {
  key: string;
  label: string;
  locked: boolean;
  testStarted: boolean;
  unlocked: boolean;
  restored: boolean;
  broken: boolean;
  lockCardId: string;
};

type LockoutDraft = {
  id: number | null;
  title: string;
  department: string;
  sheetDate: string;
  idNr: string;
  specialRisks: string;
  otherInfo: string;
  drainage: boolean;
  confinedSpace: boolean;
  gasMeasurement: boolean;
  exClass: boolean;
  note: string;
  // Shift teams the sheet is marked as shared with; empty = private
  // (default for new sheets). Local marking only — see
  // LockoutSharingRow.
  sharedTeams: ShiftTeam[];
  items: LockoutDraftItem[];
  createdAt: string | null;
};

function lockoutCounts(
  items: {
    locked: boolean;
    testStarted: boolean;
    unlocked: boolean;
    restored: boolean;
    broken: boolean;
  }[],
) {
  return {
    total: items.length,
    locked: items.filter((i) => i.locked).length,
    testStarted: items.filter((i) => i.testStarted).length,
    unlocked: items.filter((i) => i.unlocked).length,
    restored: items.filter((i) => i.restored).length,
    broken: items.filter((i) => i.broken).length,
  };
}

// The form's sheet-level operator ticks, in form order.
const LOCKOUT_SHEET_TICKS = [
  ["drainage", "Dränering"],
  ["confinedSpace", "Tillstånd slutet utrymme"],
  ["gasMeasurement", "Gasmätning"],
  ["exClass", "Ex Klass"],
] as const;

function LockoutDisclaimer() {
  return (
    <p
      role="note"
      className="rounded-[var(--radius)] border-2 border-[var(--warn)] bg-amber-100 px-3 py-2.5 font-semibold leading-snug text-amber-950 dark:bg-amber-950 dark:text-amber-100"
    >
      ⚠ {LOCKOUT_DISCLAIMER}
    </p>
  );
}

// Badge text for a sheet's sharing marking, e.g. "Delas med: Skift E"
// or "Delas med: Alla skift". Null when private (no teams picked).
function lockoutSharingBadge(teams: readonly ShiftTeam[]): string | null {
  if (teams.length === 0) return null;
  if (teams.length >= SHIFT_TEAMS.length) return "Delas med: Alla skift";
  return `Delas med: Skift ${teams.join(", ")}`;
}

// "Dela denna låslista med skift:" — one toggle button per shift
// team (A–F) plus "Alla". No team picked = private (the default).
// The app has no shared database, so this is a marking of which
// teams the list concerns; it sends nothing to other phones, and
// the row says so plainly so nobody thinks a colleague sees the
// list live.
function LockoutSharingRow({
  teams,
  onChange,
  disabled,
}: {
  teams: readonly ShiftTeam[];
  onChange: (next: ShiftTeam[]) => void;
  disabled?: boolean;
}) {
  const allPicked = teams.length >= SHIFT_TEAMS.length;
  const btnCls = (on: boolean) =>
    `min-h-[44px] min-w-[44px] rounded-[var(--radius)] border-2 px-3 py-2 text-base font-bold disabled:opacity-50 ${
      on
        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
        : "border-[var(--border)] bg-[var(--bg)] text-[var(--text)]"
    }`;
  return (
    <div>
      <p className="text-sm font-semibold">Dela denna låslista med skift:</p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {SHIFT_TEAMS.map((team) => {
          const on = teams.includes(team);
          return (
            <button
              key={team}
              type="button"
              disabled={disabled}
              aria-pressed={on}
              aria-label={`Dela med skift ${team}`}
              onClick={() =>
                onChange(
                  on
                    ? teams.filter((t) => t !== team)
                    : SHIFT_TEAMS.filter(
                        (t) => t === team || teams.includes(t),
                      ),
                )
              }
              className={btnCls(on)}
            >
              {team}
            </button>
          );
        })}
        <button
          type="button"
          disabled={disabled}
          aria-pressed={allPicked}
          aria-label="Dela med alla skift"
          onClick={() => onChange(allPicked ? [] : [...SHIFT_TEAMS])}
          className={btnCls(allPicked)}
        >
          Alla
        </button>
      </div>
      <p className="mt-1.5 text-xs leading-snug text-[var(--dim)]">
        {teams.length === 0
          ? "Privat — bara på din egen enhet. "
          : ""}
        Markering för vilka skift listan gäller — skickas inte till
        andras telefoner ännu (kräver delad version).
      </p>
    </div>
  );
}

// The long how-to text for Bryt & lås, folded away behind "Visa
// guide & instruktioner" — closed by default, so the sheets and
// the tick list come first on screen and the instructions are one
// tap away when he wants them. The same guide shows on the sheet
// list and in the editor.
function LockoutGuide({ photoBanMode }: { photoBanMode: boolean }) {
  return (
    <details className="mt-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]">
      <summary className="flex cursor-pointer items-center justify-between gap-2 px-3 py-2.5 font-semibold">
        Visa guide &amp; instruktioner
        <span aria-hidden="true" className="text-[var(--dim)]">
          ▾
        </span>
      </summary>
      <div className="space-y-3 px-3 pb-3 leading-relaxed text-[var(--dim)]">
        {photoBanMode ? (
          <p>
            Fotoförbud-läge är på, så kamerafunktionerna är dolda.
            Skriv av brukets{" "}
            <strong className="text-[var(--text)]">
              Låslista &amp; Tillträdestillstånd
            </strong>{" "}
            (A4) manuellt: titel, avdelning, positionsnummer och
            arbetsorderraderna, rad för rad, kontrollerat mot
            pappret.
          </p>
        ) : (
          <p>
            Ta ett foto av brukets{" "}
            <strong className="text-[var(--text)]">
              Låslista &amp; Tillträdestillstånd
            </strong>{" "}
            (A4) med bakkameran, rakt framifrån så raderna går att
            läsa. AI läser titel, avdelning, positionsnummer och
            arbetsorderraderna till en bocklista som du kontrollerar
            mot pappret — namn och signaturer läses aldrig av, och
            fotot används bara för AI-läsningen: det sparas aldrig
            och visas inte efteråt, eftersom ett ifyllt formulär
            innehåller namn och signaturer. Vill du läsa raderna igen
            tar du ett nytt foto.
          </p>
        )}
        <p>
          Bocka sedan formulärets kolumner rad för rad:{" "}
          <strong className="text-[var(--text)]">Operatör</strong>{" "}
          (Låst, Provstart, Upplåst) och{" "}
          <strong className="text-[var(--text)]">Underhåll</strong>{" "}
          (Återställd, Bruten, Brytkort IDnr), fyll i risker och
          notis, och spara eller skriv ut det ifyllda bladet i
          formulärets uppställning.
          {!photoBanMode &&
            " Går raderna inte att läsa från fotot skriver du dem manuellt."}
        </p>
      </div>
    </details>
  );
}

// "Heads up! – Stanna upp & tänk efter" — a quick on-the-spot risk
// check folded away right under the yellow disclaimer, on both the
// sheet list and in the editor, so it is one tap away before he
// turns or breaks anything out in the plant. Five big ticks; the
// tick state lives only on screen (never stored) and can be reset
// for the next job. Completing all five brings up the Safety
// First operator for ~2.5 s (tap anywhere to dismiss) and counts
// the run-through once in the discreet "Gjorda riskcheckar: N"
// line — saved server-side in settings so it survives between
// visits. Un-ticking and re-ticking the same list neither counts
// again nor is needed to see the operator again on re-completion;
// only resetting the list arms the counter for the next job. It
// is a memory aid only and says so: it never replaces the mill's
// formal risk assessment in SSG.
const HEADS_UP_CHECKS = [
  "Rätt skyddsutrustning på (hjälm, visir, handskar, gaslarm, hörselskydd)?",

  "Koll på heta ytor, tryck, ånga eller lut/kemikalier?",
  "Säker flyktväg, fri yta och bra belysning?",
  "Kontrollrummet informerat (eller dubbelbemanning vid behov)?",
  "Rätt objekt och positionsnummer dubbelkollat på skylten?",
] as const;

function HeadsUpCheck() {
  const queryClient = useQueryClient();
  const [checked, setChecked] = useState<boolean[]>(
    HEADS_UP_CHECKS.map(() => false),
  );
  const doneCount = checked.filter(Boolean).length;
  const allDone = doneCount === HEADS_UP_CHECKS.length;
  // The saved run-through counter, from the shared settings query.
  const settingsQuery = useQuery({
    queryKey: ["settings"],
    queryFn: () => api.getSettings({}),
  });
  const headsUpCount = settingsQuery.data?.heads_up_count ?? null;
  const recordCheck = useMutation({
    mutationFn: () => api.recordHeadsUpCheck({}),
    onSuccess: (data) => {
      queryClient.setQueryData(
        ["settings"],
        (old: ApiResponse<typeof api, "getSettings"> | undefined) =>
          old ? { ...old, heads_up_count: data.count } : old,
      );
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["settings"] }),
  });
  // countedRef: this list has already been counted once, so
  // un-ticking and re-ticking it does not count again — only
  // "Nollställ riskchecken" arms it for the next job.
  // wasAllDoneRef: the Safety First operator shows on each fresh
  // completion (the transition into all five ticked).
  const countedRef = useRef(false);
  const wasAllDoneRef = useRef(false);
  useEffect(() => {
    if (allDone && !wasAllDoneRef.current) {
      celebrate("safety");
      if (!countedRef.current) {
        countedRef.current = true;
        recordCheck.mutate();
      }
    }
    wasAllDoneRef.current = allDone;
    // recordCheck is stable enough for this one-shot; the refs
    // above are what keep it to once per list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allDone]);
  return (
    <details className="mt-3 rounded-[var(--radius)] border-2 border-[var(--warn)] bg-[var(--surface)]">
      <summary className="flex cursor-pointer items-center justify-between gap-2 px-3 py-3 font-semibold">
        <span>
          Heads up! – Stanna upp &amp; tänk efter (snabb riskcheck)
          {doneCount > 0 && (
            <span
              className={
                allDone
                  ? "ml-2 font-bold text-[var(--good)]"
                  : "ml-2 text-[var(--dim)]"
              }
            >
              {doneCount}/{HEADS_UP_CHECKS.length}
              {allDone ? " ✓" : ""}
            </span>
          )}
        </span>
        <span aria-hidden="true" className="shrink-0 text-[var(--dim)]">
          ▾
        </span>
      </summary>
      <div className="px-3 pb-3">
        <p className="text-sm text-[var(--dim)]">
          Stanna upp på plats och bocka av innan du vrider eller
          bryter.
        </p>
        <ul className="mt-2 space-y-2">
          {HEADS_UP_CHECKS.map((text, index) => {
            const on = checked[index] ?? false;
            return (
              <li key={text}>
                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-[var(--radius)] border px-3 py-3 leading-snug ${
                    on
                      ? "border-[var(--good)] bg-[var(--bg)]"
                      : "border-[var(--border)] bg-[var(--bg)]"
                  }`}
                >
                  <input
                    type="checkbox"
                    aria-label={text}
                    checked={on}
                    onChange={() =>
                      setChecked((prev) =>
                        prev.map((value, i) =>
                          i === index ? !value : value,
                        ),
                      )
                    }
                    className="h-7 w-7 shrink-0 accent-[var(--accent)]"
                  />
                  <span className={on ? "text-[var(--dim)]" : ""}>
                    {text}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
        {allDone && (
          <p className="mt-3 font-semibold text-[var(--good)]">
            Alla {HEADS_UP_CHECKS.length} kollade — kör försiktigt.
          </p>
        )}
        {doneCount > 0 && (
          <button
            type="button"
            onClick={() => {
              setChecked(HEADS_UP_CHECKS.map(() => false));
              countedRef.current = false;
            }}
            className="mt-3 rounded-[var(--radius)] border border-[var(--border)] px-3 py-1.5 text-sm font-medium"
          >
            Nollställ riskchecken
          </button>
        )}
        {headsUpCount != null && (
          <p className="mt-3 text-xs font-medium text-[var(--dim)]">
            Gjorda riskcheckar:{" "}
            <span className="font-bold tabular-nums text-[var(--text)]">
              {headsUpCount}
            </span>
          </p>
        )}
        <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">
          Snabb minneshjälp på plats — ersätter inte brukets
          formella riskbedömning i SSG.
        </p>
      </div>
    </details>
  );
}

// Wraps text to a max width on a canvas, word by word (long words
// like position numbers are kept whole on their own line).
function wrapCanvasText(
  ctx2d: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
    let line = words[0] ?? "";
    for (const word of words.slice(1)) {
      const candidate = `${line} ${word}`;
      if (ctx2d.measureText(candidate).width <= maxWidth) {
        line = candidate;
      } else {
        lines.push(line);
        line = word;
      }
    }
    lines.push(line);
  }
  return lines;
}

// Draws the filled-in sheet as one tall PNG laid out like the mill's
// "Låslista & Tillträdestillstånd": heading, disclaimer, title/object,
// Avdelning/Datum/IDNr, the form's table (Operatör: Låst,
// Provstart, Upplåst; Underhåll: Återställd, Bruten, Brytkort IDnr),
// Särskilda risker, Övrig information, the Dränering / Tillstånd
// slutet utrymme / Gasmätning / Ex Klass ticks and the note — so it
// can be saved, shared and printed as a single filled-in page. The
// photo of the paper is never part of it.
async function buildLockoutPrintImage(draft: LockoutDraft): Promise<Blob> {
  const items = draft.items.filter((i) => i.label.trim() !== "");
  const W = 1240;
  const MARGIN = 56;
  const CONTENT = W - MARGIN * 2;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  const ctx2d = canvas.getContext("2d");
  if (!ctx2d) throw new Error("Bilden gick inte att skapa.");
  const FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

  // Text blocks measured up front so the canvas height fits.
  const measure = (font: string, text: string, width: number) => {
    ctx2d.font = font;
    return text.trim() ? wrapCanvasText(ctx2d, text.trim(), width) : [];
  };
  const disclaimerLines = measure(`600 32px ${FONT}`, `⚠ ${LOCKOUT_DISCLAIMER}`, CONTENT - 48);
  const titleLines = measure(`700 42px ${FONT}`, draft.title, CONTENT);
  const metaParts = [
    draft.department.trim() ? `Avdelning: ${draft.department.trim()}` : "",
    draft.sheetDate.trim() ? `Datum: ${draft.sheetDate.trim()}` : "",
    draft.idNr.trim() ? `IDNr: ${draft.idNr.trim()}` : "",
  ].filter(Boolean);
  const metaLines = measure(`500 34px ${FONT}`, metaParts.join("    "), CONTENT);
  const riskLines = measure(`400 34px ${FONT}`, draft.specialRisks, CONTENT - 48);
  const otherLines = measure(`400 34px ${FONT}`, draft.otherInfo, CONTENT - 48);
  const noteLines = measure(`400 34px ${FONT}`, draft.note, CONTENT - 48);
  const labelW = 372;
  const tickW = 108;
  const idW = CONTENT - labelW - tickW * 5;
  ctx2d.font = `500 32px ${FONT}`;
  const rowLines = items.map((item) =>
    wrapCanvasText(ctx2d, item.label.trim(), labelW - 28).slice(0, 4),
  );
  const rowHeights = rowLines.map((lines) => Math.max(72, lines.length * 40 + 26));

  const headerH = 104;
  const disclaimerH = disclaimerLines.length * 42 + 38;
  const titleH = titleLines.length ? titleLines.length * 52 + 14 : 0;
  const metaH = metaLines.length ? metaLines.length * 44 + 8 : 0;
  const stampH = 48;
  const tableHeaderH = 116;
  const tableH = tableHeaderH + rowHeights.reduce((a, b) => a + b, 0);
  const boxH = (lines: string[]) => (lines.length ? lines.length * 44 + 92 : 0);
  const ticksH = 96;
  const footerH = 104;
  canvas.height =
    MARGIN + headerH + disclaimerH + 22 + titleH + metaH + stampH +
    tableH + 24 +
    (riskLines.length ? boxH(riskLines) + 20 : 0) +
    (otherLines.length ? boxH(otherLines) + 20 : 0) +
    ticksH + (noteLines.length ? 20 + boxH(noteLines) : 0) +
    footerH + MARGIN;

  ctx2d.fillStyle = "#ffffff";
  ctx2d.fillRect(0, 0, canvas.width, canvas.height);
  ctx2d.fillStyle = "#111111";
  ctx2d.textBaseline = "top";
  let y = MARGIN;

  ctx2d.font = `800 52px ${FONT}`;
  ctx2d.fillText("Låslista & Tillträdestillstånd", MARGIN, y);
  y += headerH;

  ctx2d.strokeStyle = "#b45309";
  ctx2d.lineWidth = 4;
  ctx2d.strokeRect(MARGIN, y, CONTENT, disclaimerH);
  ctx2d.font = `600 32px ${FONT}`;
  disclaimerLines.forEach((line, i) => {
    ctx2d.fillText(line, MARGIN + 24, y + 19 + i * 42);
  });
  y += disclaimerH + 22;

  if (titleLines.length) {
    ctx2d.font = `700 42px ${FONT}`;
    titleLines.forEach((line, i) => ctx2d.fillText(line, MARGIN, y + i * 52));
    y += titleH;
  }
  if (metaLines.length) {
    ctx2d.font = `500 34px ${FONT}`;
    metaLines.forEach((line, i) => ctx2d.fillText(line, MARGIN, y + i * 44));
    y += metaH;
  }
  ctx2d.font = `400 30px ${FONT}`;
  ctx2d.fillStyle = "#444444";
  const when = draft.createdAt ? `Blad skapat ${fmtWhen(draft.createdAt)} · ` : "";
  ctx2d.fillText(`${when}Utskrivet ${fmtWhen(new Date().toISOString())}`, MARGIN, y);
  ctx2d.fillStyle = "#111111";
  y += stampH;

  // The form's table: group header (Operatör / Underhåll) over the
  // five tick columns and Brytkort IDnr.
  const tickHeads = ["Låst", "Prov-\nstart", "Upplåst", "Åter-\nställd", "Bruten"];
  const colX = tickHeads.map((_, i) => MARGIN + labelW + tickW * i);
  const idX = MARGIN + labelW + tickW * 5;
  ctx2d.fillStyle = "#111111";
  ctx2d.fillRect(MARGIN, y, CONTENT, tableHeaderH);
  ctx2d.fillStyle = "#ffffff";
  ctx2d.font = `700 30px ${FONT}`;
  const centerText = (text: string, x: number, w: number, yy: number) => {
    const tw = ctx2d.measureText(text).width;
    ctx2d.fillText(text, x + (w - tw) / 2, yy);
  };
  centerText("Operatör", MARGIN + labelW, tickW * 3, y + 10);
  centerText("Underhåll", MARGIN + labelW + tickW * 3, tickW * 2 + idW, y + 10);
  ctx2d.strokeStyle = "#555555";
  ctx2d.lineWidth = 2;
  ctx2d.beginPath();
  ctx2d.moveTo(MARGIN + labelW, y + 52);
  ctx2d.lineTo(MARGIN + CONTENT, y + 52);
  ctx2d.stroke();
  ctx2d.font = `700 27px ${FONT}`;
  ctx2d.fillText("Arbetsorder / objekt", MARGIN + 14, y + 72);
  tickHeads.forEach((head, i) => {
    head.split("\n").forEach((line, li) =>
      centerText(line, colX[i] ?? MARGIN, tickW, y + 58 + li * 30),
    );
  });
  centerText("Brytkort", idX, idW, y + 58);
  centerText("IDnr", idX, idW, y + 88);
  ctx2d.fillStyle = "#111111";
  y += tableHeaderH;

  items.forEach((item, rowIndex) => {
    const rowH = rowHeights[rowIndex] ?? 72;
    if (rowIndex % 2 === 1) {
      ctx2d.fillStyle = "#f2f2f2";
      ctx2d.fillRect(MARGIN, y, CONTENT, rowH);
      ctx2d.fillStyle = "#111111";
    }
    ctx2d.strokeStyle = "#bbbbbb";
    ctx2d.lineWidth = 2;
    ctx2d.strokeRect(MARGIN, y, CONTENT, rowH);
    [...colX, idX].forEach((x) => {
      ctx2d.beginPath();
      ctx2d.moveTo(x, y);
      ctx2d.lineTo(x, y + rowH);
      ctx2d.stroke();
    });
    ctx2d.font = `500 32px ${FONT}`;
    (rowLines[rowIndex] ?? []).forEach((line, i) => {
      ctx2d.fillText(line, MARGIN + 14, y + 15 + i * 40);
    });
    const ticks = [item.locked, item.testStarted, item.unlocked, item.restored, item.broken];
    ticks.forEach((ticked, i) => {
      const cx = (colX[i] ?? MARGIN) + tickW / 2;
      const cy = y + rowH / 2;
      const box = 40;
      ctx2d.strokeStyle = "#111111";
      ctx2d.lineWidth = 4;
      ctx2d.strokeRect(cx - box / 2, cy - box / 2, box, box);
      if (ticked) {
        ctx2d.strokeStyle = "#15803d";
        ctx2d.lineWidth = 9;
        ctx2d.lineCap = "round";
        ctx2d.lineJoin = "round";
        ctx2d.beginPath();
        ctx2d.moveTo(cx - 14, cy + 1);
        ctx2d.lineTo(cx - 4, cy + 12);
        ctx2d.lineTo(cx + 16, cy - 14);
        ctx2d.stroke();
      }
    });
    if (item.lockCardId.trim()) {
      ctx2d.font = `600 30px ${FONT}`;
      const idLines = wrapCanvasText(ctx2d, item.lockCardId.trim(), idW - 16).slice(0, 3);
      idLines.forEach((line, i) => centerText(line, idX, idW, y + 16 + i * 36));
    }
    y += rowH;
  });
  y += 24;

  const drawBox = (heading: string, lines: string[]) => {
    if (!lines.length) return;
    const h = boxH(lines);
    ctx2d.strokeStyle = "#999999";
    ctx2d.lineWidth = 2;
    ctx2d.strokeRect(MARGIN, y, CONTENT, h);
    ctx2d.fillStyle = "#111111";
    ctx2d.font = `700 32px ${FONT}`;
    ctx2d.fillText(heading, MARGIN + 24, y + 16);
    ctx2d.font = `400 34px ${FONT}`;
    lines.forEach((line, i) => ctx2d.fillText(line, MARGIN + 24, y + 66 + i * 44));
    y += h + 20;
  };
  drawBox("Särskilda risker", riskLines);
  drawBox("Övrig information", otherLines);

  // Sheet-level ticks in one row of four.
  ctx2d.font = `600 28px ${FONT}`;
  LOCKOUT_SHEET_TICKS.forEach(([field, label], i) => {
    const x = MARGIN + (CONTENT / 4) * i;
    const on = draft[field];
    ctx2d.strokeStyle = "#111111";
    ctx2d.lineWidth = 4;
    ctx2d.strokeRect(x, y + 6, 36, 36);
    if (on) {
      ctx2d.strokeStyle = "#15803d";
      ctx2d.lineWidth = 8;
      ctx2d.lineCap = "round";
      ctx2d.lineJoin = "round";
      ctx2d.beginPath();
      ctx2d.moveTo(x + 7, y + 25);
      ctx2d.lineTo(x + 15, y + 34);
      ctx2d.lineTo(x + 30, y + 13);
      ctx2d.stroke();
    }
    ctx2d.fillStyle = "#111111";
    wrapCanvasText(ctx2d, label, CONTENT / 4 - 56)
      .slice(0, 2)
      .forEach((line, li) => ctx2d.fillText(line, x + 48, y + 4 + li * 34));
  });
  y += ticksH;

  if (noteLines.length) {
    y += 20;
    drawBox("Notis", noteLines);
    y -= 20;
  }

  y += 24;
  ctx2d.font = `400 29px ${FONT}`;
  ctx2d.fillStyle = "#444444";
  wrapCanvasText(ctx2d, "Utskrift från EasyOp. " + LOCKOUT_DISCLAIMER, CONTENT)
    .forEach((line, i) => ctx2d.fillText(line, MARGIN, y + i * 38));

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!blob) throw new Error("Bilden gick inte att skapa.");
  return blob;
}

// The print view: the filled-in sheet as one clean white page —
// tick table and note, never the photo — with buttons to save/share
// it as an image (for printing) or print it directly where the
// device allows.
function LockoutPrintView({
  draft,
  onClose,
}: {
  draft: LockoutDraft;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const items = draft.items.filter((i) => i.label.trim() !== "");

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("printing-lockout");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.body.classList.remove("printing-lockout");
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  async function makeFile(): Promise<File> {
    const blob = await buildLockoutPrintImage(draft);
    const stamp = new Date().toISOString().slice(0, 10);
    return new File([blob], `bryt-och-las-${stamp}.png`, {
      type: "image/png",
    });
  }

  async function saveImage() {
    setBusy(true);
    setError("");
    try {
      const file = await makeFile();
      const url = URL.createObjectURL(file);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch {
      setError("Bilden gick inte att spara. Försök igen.");
    } finally {
      setBusy(false);
    }
  }

  async function shareImage() {
    setBusy(true);
    setError("");
    try {
      const file = await makeFile();
      if (
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({ files: [file], title: "Bryt & lås" });
      } else {
        setError(
          "Dela bild stöds inte här. Använd ”Spara som bild” i stället.",
        );
      }
    } catch {
      // A cancelled share sheet is not an error.
    } finally {
      setBusy(false);
    }
  }

  const tickCell = (ticked: boolean) => (
    <span
      aria-label={ticked ? "Ibockad" : "Inte ibockad"}
      className={`inline-flex h-6 w-6 items-center justify-center rounded border-2 text-base font-bold sm:h-7 sm:w-7 sm:text-lg ${
        ticked
          ? "border-green-700 text-green-700"
          : "border-neutral-400 text-transparent"
      }`}
    >
      ✓
    </span>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Utskriftsvy för bryt och lås"
      className="fixed inset-0 z-[60] overflow-y-auto bg-neutral-300"
    >
      <div className="lockout-print mx-auto my-4 w-[min(98vw,900px)] bg-white p-4 text-neutral-900 shadow sm:p-5">
        <h3 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Låslista &amp; Tillträdestillstånd
        </h3>
        <p className="mt-3 rounded border-2 border-amber-700 px-3 py-2 font-semibold leading-snug">
          ⚠ {LOCKOUT_DISCLAIMER}
        </p>
        {draft.title.trim() && (
          <p className="mt-4 text-xl font-bold">{draft.title.trim()}</p>
        )}
        {(draft.department.trim() || draft.sheetDate.trim() || draft.idNr.trim()) && (
          <p className="mt-1 flex flex-wrap gap-x-5 gap-y-1 font-medium">
            {draft.department.trim() && (
              <span>Avdelning: {draft.department.trim()}</span>
            )}
            {draft.sheetDate.trim() && <span>Datum: {draft.sheetDate.trim()}</span>}
            {draft.idNr.trim() && <span>IDNr: {draft.idNr.trim()}</span>}
          </p>
        )}
        <p className="mt-1 text-sm text-neutral-600">
          {draft.createdAt ? `Blad skapat ${fmtWhen(draft.createdAt)} · ` : ""}
          Utskrivet {fmtWhen(new Date().toISOString())}
        </p>
        <table className="mt-4 w-full table-fixed border-collapse">
          <colgroup>
            <col style={{ width: "30%" }} />
            <col style={{ width: "9.5%" }} />
            <col style={{ width: "10.5%" }} />
            <col style={{ width: "10%" }} />
            <col style={{ width: "11%" }} />
            <col style={{ width: "9.5%" }} />
            <col style={{ width: "19.5%" }} />
          </colgroup>
          <thead>
            <tr className="bg-neutral-900 text-white">
              <th className="px-1.5 py-1.5 text-left text-xs font-bold sm:text-sm" rowSpan={2}>
                Arbetsorder / objekt
              </th>
              <th className="border-l border-neutral-600 px-1 py-1.5 text-center text-xs font-bold sm:text-sm" colSpan={3}>
                Operatör
              </th>
              <th className="border-l border-neutral-600 px-1 py-1.5 text-center text-xs font-bold sm:text-sm" colSpan={3}>
                Underhåll
              </th>
            </tr>
            <tr className="bg-neutral-900 text-white">
              {["Låst", "Provstart", "Upplåst", "Återställd", "Bruten", "Brytkort IDnr"].map(
                (head) => (
                  <th
                    key={head}
                    className="break-words border-l border-neutral-600 px-0 py-1.5 text-center text-[10px] font-bold leading-tight sm:text-[13px]"
                  >
                    {head}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={item.key} className={index % 2 === 1 ? "bg-neutral-100" : ""}>
                <td className="break-words border border-neutral-300 px-1.5 py-2 text-sm font-medium sm:text-base">
                  {item.label.trim()}
                </td>
                {[item.locked, item.testStarted, item.unlocked, item.restored, item.broken].map(
                  (ticked, i) => (
                    <td key={i} className="border border-neutral-300 px-0.5 py-2 text-center">
                      {tickCell(ticked)}
                    </td>
                  ),
                )}
                <td className="break-words border border-neutral-300 px-1 py-2 text-center text-sm font-semibold sm:text-base">
                  {item.lockCardId.trim()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && (
          <p className="mt-3 text-neutral-600">Inga rader på bladet.</p>
        )}
        {draft.specialRisks.trim() && (
          <div className="mt-4 rounded border border-neutral-400 px-3 py-2">
            <p className="font-bold">Särskilda risker</p>
            <p className="mt-1 whitespace-pre-wrap leading-relaxed">
              {draft.specialRisks.trim()}
            </p>
          </div>
        )}
        {draft.otherInfo.trim() && (
          <div className="mt-3 rounded border border-neutral-400 px-3 py-2">
            <p className="font-bold">Övrig information</p>
            <p className="mt-1 whitespace-pre-wrap leading-relaxed">
              {draft.otherInfo.trim()}
            </p>
          </div>
        )}
        <ul className="mt-4 grid grid-cols-2 gap-2 font-medium sm:grid-cols-4">
          {LOCKOUT_SHEET_TICKS.map(([field, label]) => (
            <li key={field} className="flex items-center gap-2">
              {tickCell(draft[field])}
              <span className="leading-tight">{label}</span>
            </li>
          ))}
        </ul>
        {draft.note.trim() && (
          <div className="mt-4 rounded border border-neutral-400 px-3 py-2">
            <p className="font-bold">Notis</p>
            <p className="mt-1 whitespace-pre-wrap leading-relaxed">
              {draft.note.trim()}
            </p>
          </div>
        )}
        <p className="mt-4 text-sm text-neutral-600">
          Utskrift från EasyOp. {LOCKOUT_DISCLAIMER}
        </p>
      </div>

      <div className="no-print sticky bottom-0 border-t border-neutral-300 bg-white px-4 pb-safe pt-3">
        {error && (
          <p role="alert" className="mb-2 font-medium text-[var(--warn)]">
            {error}
          </p>
        )}
        <div className="mx-auto flex w-[min(96vw,820px)] flex-wrap gap-2 pb-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => void saveImage()}
            className="flex-1 rounded-[var(--radius)] bg-[var(--accent)] px-2 py-3 text-[15px] font-semibold text-[var(--on-accent)] disabled:opacity-50"
          >
            {busy ? "Skapar bilden…" : "Spara som bild"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void shareImage()}
            className="flex-1 rounded-[var(--radius)] border border-neutral-400 px-2 py-3 text-[15px] font-semibold text-neutral-900 disabled:opacity-50"
          >
            Dela bild
          </button>
          <button
            type="button"
            onClick={() => {
              try {
                window.print();
              } catch {
                setError(
                  "Utskrift öppnas inte i appen. Spara som bild och skriv ut bilden i stället.",
                );
              }
            }}
            className="flex-1 rounded-[var(--radius)] border border-neutral-400 px-2 py-3 text-[15px] font-semibold text-neutral-900"
          >
            Skriv ut
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-[var(--radius)] border border-neutral-400 px-3 py-3 text-[15px] font-semibold text-neutral-900"
          >
            Stäng
          </button>
        </div>
        <p className="mx-auto w-[min(96vw,820px)] pb-3 text-sm text-neutral-600">
          ”Spara som bild” ger en ifylld bild i formulärets uppställning — kolumner, risker och notis,
          utan foto — som du kan skriva ut eller skicka vidare.
        </p>
      </div>
    </div>
  );
}

function BrytLasSection({ photoBanMode }: { photoBanMode: boolean }) {
  const queryClient = useQueryClient();
  const sheetsQuery = useQuery({
    queryKey: ["lockout-sheets"],
    queryFn: () => api.listLockoutSheets({ limit: 100 }),
  });
  const sheets = sheetsQuery.data?.sheets ?? [];
  const invalidateSheets = () =>
    queryClient.invalidateQueries({ queryKey: ["lockout-sheets"] });

  const [draft, setDraft] = useState<LockoutDraft | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiMessage, setAiMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [printOpen, setPrintOpen] = useState(false);
  const [focusKey, setFocusKey] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const keySeqRef = useRef(0);
  const nextKey = () => `row-${Date.now()}-${(keySeqRef.current += 1)}`;

  const saveSheet = useMutation({
    mutationFn: async (d: LockoutDraft) => {
      const items = d.items
        .filter((i) => i.label.trim() !== "")
        .map((i) => ({
          label: i.label.trim(),
          locked: i.locked,
          testStarted: i.testStarted,
          unlocked: i.unlocked,
          restored: i.restored,
          broken: i.broken,
          lockCardId: i.lockCardId.trim() === "" ? null : i.lockCardId.trim(),
        }));
      const fields = {
        title: d.title.trim() === "" ? null : d.title.trim(),
        department: d.department.trim() === "" ? null : d.department.trim(),
        sheetDate: d.sheetDate.trim() === "" ? null : d.sheetDate.trim(),
        idNr: d.idNr.trim() === "" ? null : d.idNr.trim(),
        specialRisks:
          d.specialRisks.trim() === "" ? null : d.specialRisks.trim(),
        otherInfo: d.otherInfo.trim() === "" ? null : d.otherInfo.trim(),
        drainage: d.drainage,
        confinedSpace: d.confinedSpace,
        gasMeasurement: d.gasMeasurement,
        exClass: d.exClass,
        note: d.note.trim() === "" ? null : d.note.trim(),
        sharedTeams: d.sharedTeams,
      };
      if (d.id != null) {
        return api.updateLockoutSheet({ id: d.id, ...fields, items });
      }
      return api.createLockoutSheet({ ...fields, items });
    },
    onSuccess: (data) => {
      setFormError("");
      setSavedMessage("Sparat.");
      setDraft((prev) =>
        prev
          ? {
              ...prev,
              id: data.sheet.id,
              createdAt: data.sheet.created_at,
            }
          : prev,
      );
    },
    onError: () =>
      setFormError("Det gick inte att spara bladet. Försök igen."),
    onSettled: invalidateSheets,
  });

  const deleteSheet = useMutation({
    mutationFn: (id: number) => api.deleteLockoutSheet({ id }),
    onSuccess: () => {
      setConfirmDelete(false);
      setDraft(null);
    },
    onError: () =>
      setFormError("Det gick inte att ta bort bladet. Försök igen."),
    onSettled: invalidateSheets,
  });

  // Sharing marking toggled straight from the sheet card in the
  // list; saved immediately, without opening the sheet.
  const [sharingError, setSharingError] = useState("");
  const setSharedTeams = useMutation({
    mutationFn: (args: { id: number; sharedTeams: ShiftTeam[] }) =>
      api.setLockoutSharedTeams(args),
    onSuccess: () => setSharingError(""),
    onError: () =>
      setSharingError("Det gick inte att spara delningen. Försök igen."),
    onSettled: invalidateSheets,
  });

  function openSheet(sheet: LockoutSheet) {
    setAiMessage("");
    setFormError("");
    setSavedMessage("");
    setConfirmDelete(false);
    setDraft({
      id: sheet.id,
      title: sheet.title ?? "",
      department: sheet.department ?? "",
      sheetDate: sheet.sheet_date ?? "",
      idNr: sheet.id_nr ?? "",
      specialRisks: sheet.special_risks ?? "",
      otherInfo: sheet.other_info ?? "",
      drainage: sheet.drainage,
      confinedSpace: sheet.confined_space,
      gasMeasurement: sheet.gas_measurement,
      exClass: sheet.ex_class,
      note: sheet.note ?? "",
      sharedTeams: sheet.shared_teams,
      items: sheet.items.map((item) => ({
        key: nextKey(),
        label: item.label,
        locked: item.locked,
        testStarted: item.test_started,
        unlocked: item.unlocked,
        restored: item.restored,
        broken: item.broken,
        lockCardId: item.lock_card_id ?? "",
      })),
      createdAt: sheet.created_at,
    });
  }

  function openNew() {
    setAiMessage("");
    setFormError("");
    setSavedMessage("");
    setConfirmDelete(false);
    setDraft({
      id: null,
      title: "",
      department: "",
      sheetDate: "",
      idNr: "",
      specialRisks: "",
      otherInfo: "",
      drainage: false,
      confinedSpace: false,
      gasMeasurement: false,
      exClass: false,
      note: "",
      sharedTeams: [],
      items: [],
      createdAt: null,
    });
  }

  // Saves the given draft if it already exists on the server (ticks
  // and text edits save themselves); a brand-new sheet is saved with
  // the explicit button so a half-made sheet is not stored by accident.
  function autosave(next: LockoutDraft) {
    if (next.id != null) saveSheet.mutate(next);
  }

  function updateDraft(next: LockoutDraft, save: boolean) {
    setDraft(next);
    setSavedMessage("");
    if (save) autosave(next);
  }

  // AI reads the rows off the photo into the tick list. Existing
  // ticked rows are never wiped: new labels are merged in, and the
  // operator checks every row against the paper himself.
  async function readRowsWithAi(
    payload: { dataBase64: string; mimeType: "image/jpeg" | "image/png" },
    base: LockoutDraft,
  ): Promise<LockoutDraft> {
    setAiBusy(true);
    setAiMessage("AI läser raderna på pappret…");
    try {
      const result = await api.readLockoutPhoto({
        dataBase64: payload.dataBase64,
        mimeType: payload.mimeType,
      });
      const existingLabels = new Set(
        base.items
          .map((i) => i.label.trim().toLocaleLowerCase("sv-SE"))
          .filter(Boolean),
      );
      const newRows = result.rows.filter(
        (row) => !existingLabels.has(row.trim().toLocaleLowerCase("sv-SE")),
      );
      const kept = base.items.filter((i) => i.label.trim() !== "");
      const items: LockoutDraftItem[] = [
        ...kept,
        ...newRows.map((label) => ({
          key: nextKey(),
          label,
          locked: false,
          testStarted: false,
          unlocked: false,
          restored: false,
          broken: false,
          lockCardId: "",
        })),
      ];
      const next: LockoutDraft = {
        ...base,
        title:
          base.title.trim() === "" && result.title ? result.title : base.title,
        department:
          base.department.trim() === "" && result.department
            ? result.department
            : base.department,
        items,
      };
      setDraft(next);
      if (result.rows.length === 0) {
        setAiMessage(
          "AI kunde inte läsa några rader säkert från fotot. Skriv raderna manuellt nedan — eller ta ett skarpare foto rakt framifrån och försök igen.",
        );
      } else if (newRows.length === 0) {
        setAiMessage(
          "AI läste pappret, men raderna fanns redan i listan. Kontrollera dem ändå mot pappret.",
        );
      } else {
        setAiMessage(
          `AI läste ${newRows.length} ${newRows.length === 1 ? "rad" : "rader"} från pappret. Kontrollera varje rad och positionsnummer mot det officiella pappret — AI kan läsa fel. Rätta eller ta bort rader som inte stämmer, och lägg till sådant som saknas.`,
        );
      }
      return next;
    } catch {
      setAiMessage(
        "Det gick inte att läsa raderna med AI just nu. Fotot sparas inte — skriv raderna manuellt nedan, eller ta ett nytt foto.",
      );
      return base;
    } finally {
      setAiBusy(false);
    }
  }
  const [localPhoto, setLocalPhoto] = useState<string | null>(null);

  async function onPhotoFile(file: File) {
    // Fotoförbud-läge: the paper is never photographed or read
    // from an image — rows are typed by hand.
    if (photoBanMode || !draft) return;
    setFormError("");
    setPhotoBusy(true);
        try {

        const payload = await prepareLockoutPhoto(file);
      setLocalPhoto(`data:${payload.mimeType};base64,${payload.dataBase64}`);
    

      autosave(next);
    } catch (error) {
      setFormError(
        error instanceof Error && error.message
          ? error.message
          : "Det gick inte att använda fotot. Försök igen.",
      );
    } finally {
      setPhotoBusy(false);
    }
  }

  function submitDraft() {
    if (!draft) return;
    const hasRow = draft.items.some((i) => i.label.trim() !== "");
    if (!hasRow && draft.title.trim() === "") {
      setFormError(
        photoBanMode
          ? "Skriv minst en rad från pappret innan du sparar."
          : "Ta ett foto av pappret så AI läser raderna, eller skriv minst en rad innan du sparar. Fotot i sig sparas aldrig.",
      );
      return;
    }
    setFormError("");
    saveSheet.mutate(draft);
  }

  const inputCls =
    "w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-base text-[var(--text)]";
  const labelCls = "block text-sm font-medium text-[var(--dim)] mb-1";

  if (!draft) {
    return (
      <section aria-label="Bryt och lås" className="mt-2">
        <h2 className="text-lg font-semibold">Bryt &amp; lås</h2>
        <div className="mt-2">
          <LockoutDisclaimer />
        </div>
        <HeadsUpCheck />
        <LockoutGuide photoBanMode={photoBanMode} />
        <button
          type="button"
          onClick={openNew}
          className="mt-3 w-full rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3.5 text-lg font-bold text-[var(--on-accent)]"
        >
          + Nytt bryt &amp; lås-blad
        </button>

        {sheetsQuery.isPending ? (
          <p className="mt-4 text-[var(--dim)]">Laddar blad…</p>
        ) : sheetsQuery.isError ? (
          <div className="mt-4">
            <p className="text-[var(--warn)]">Bladen kunde inte laddas.</p>
            <button
              type="button"
              onClick={() => sheetsQuery.refetch()}
              className="mt-2 rounded-[var(--radius)] border border-[var(--border)] px-4 py-2 font-medium"
            >
              Försök igen
            </button>
          </div>
        ) : sheets.length === 0 ? (
          <p className="mt-4 text-[var(--dim)]">
            {photoBanMode
              ? "Inga blad ännu. Tryck på knappen ovan och skriv av papprets rader manuellt, så får du dem som bocklista här."
              : "Inga blad ännu. Tryck på knappen ovan och fota pappret, så får du raderna som bocklista här."}
          </p>
        ) : (
          <>
          {sharingError && (
            <p role="alert" className="mt-3 font-semibold text-[var(--warn)]">
              {sharingError}
            </p>
          )}
          <ul className="mt-4 space-y-3">
            {sheets.map((sheet) => {
              const counts = lockoutCounts(
                sheet.items.map((i) => ({
                  locked: i.locked,
                  testStarted: i.test_started,
                  unlocked: i.unlocked,
                  restored: i.restored,
                  broken: i.broken,
                })),
              );
              const allTicked =
                counts.total > 0 &&
                counts.locked === counts.total &&
                counts.testStarted === counts.total &&
                counts.unlocked === counts.total &&
                counts.restored === counts.total;
              const sharingBadge = lockoutSharingBadge(sheet.shared_teams);
              return (
                <li
                  key={sheet.id}
                  className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3"
                >
                  <button
                    type="button"
                    onClick={() => openSheet(sheet)}
                    aria-label={`Öppna bryt och lås-bladet ${sheet.title ?? fmtWhen(sheet.created_at)}`}
                    className="flex w-full gap-3 text-left"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">
                        {sheet.title ?? "Bryt & lås-blad"}
                      </span>
                      <span className="block text-sm text-[var(--dim)]">
                        {[
                          sheet.department,
                          sheet.sheet_date,
                          sheet.id_nr ? `IDNr ${sheet.id_nr}` : null,
                          fmtWhen(sheet.created_at),
                          sheet.note,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                      <span className="mt-1.5 flex flex-wrap gap-1.5 text-sm font-medium">
                        <span className="rounded-full border border-[var(--border)] px-2 py-0.5 tabular-nums">
                          Låst {counts.locked}/{counts.total}
                        </span>
                        <span className="rounded-full border border-[var(--border)] px-2 py-0.5 tabular-nums">
                          Provstart {counts.testStarted}/{counts.total}
                        </span>
                        <span className="rounded-full border border-[var(--border)] px-2 py-0.5 tabular-nums">
                          Upplåst {counts.unlocked}/{counts.total}
                        </span>
                        <span className="rounded-full border border-[var(--border)] px-2 py-0.5 tabular-nums">
                          Återställd {counts.restored}/{counts.total}
                        </span>
                        <span className="rounded-full border border-[var(--border)] px-2 py-0.5 tabular-nums">
                          Bruten {counts.broken}/{counts.total}
                        </span>
                        {allTicked && (
                          <span className="rounded-full bg-[var(--good)] px-2 py-0.5 font-bold text-white">
                            Allt ibockat i appen
                          </span>
                        )}
                        {sharingBadge ? (
                          <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 font-bold text-[var(--on-accent)]">
                            {sharingBadge}
                          </span>
                        ) : (
                          <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[var(--dim)]">
                            Privat
                          </span>
                        )}
                      </span>
                    </span>
                  </button>
                  <div className="mt-3 border-t border-[var(--border)] pt-3">
                    <LockoutSharingRow
                      teams={sheet.shared_teams}
                      disabled={setSharedTeams.isPending}
                      onChange={(next) =>
                        setSharedTeams.mutate({
                          id: sheet.id,
                          sharedTeams: next,
                        })
                      }
                    />
                  </div>
                </li>
              );
            })}
          </ul>
          </>
        )}
      </section>
    );
  }

  const counts = lockoutCounts(
    draft.items.filter((i) => i.label.trim() !== ""),
  );
  const allTicked =
    counts.total > 0 &&
    counts.locked === counts.total &&
    counts.testStarted === counts.total &&
    counts.unlocked === counts.total &&
    counts.restored === counts.total;

  const tickButton = (
    item: LockoutDraftItem,
    field: "locked" | "testStarted" | "unlocked" | "restored" | "broken",
    text: string,
  ) => {
    const on = item[field];
    return (
      <button
        type="button"
        aria-pressed={on}
        aria-label={`${text} för ${item.label.trim() || "raden"}`}
        onClick={() => {
          const next: LockoutDraft = {
            ...draft,
            items: draft.items.map((i) =>
              i.key === item.key ? { ...i, [field]: !i[field] } : i,
            ),
          };
          updateDraft(next, true);
        }}
        className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-[var(--radius)] border-2 px-3.5 py-2 text-base font-semibold ${
          on
            ? "border-[var(--good)] bg-[var(--good)] text-white"
            : "border-[var(--border)] bg-[var(--bg)] text-[var(--text)]"
        }`}
      >
        {text}
        <span
          aria-hidden="true"
          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 text-xl font-bold ${
            on ? "border-white text-white" : "border-[var(--dim)] text-transparent"
          }`}
        >
          ✓
        </span>
      </button>
    );
  };

  return (
    <section aria-label="Bryt och lås" className="mt-2">
      {!photoBanMode && cameraOpen && (
        <RearCameraCapture
          title="Foto av bryt-och-lås-pappret"
          hint="Fota hela A4-pappret rakt framifrån, så raderna går att läsa. Fotot används bara för AI-läsningen och sparas inte."
          onCapture={(file) => {
            setCameraOpen(false);
            void onPhotoFile(file);
          }}
          onClose={() => setCameraOpen(false)}
          onUseGallery={() => {
            setCameraOpen(false);
            photoInputRef.current?.click();
          }}
        />
      )}
      {printOpen && (
        <LockoutPrintView draft={draft} onClose={() => setPrintOpen(false)} />
      )}

      <button
        type="button"
        onClick={() => setDraft(null)}
        className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-semibold"
      >
        ← Alla blad
      </button>
      <h2 className="mt-3 text-lg font-semibold">
        {draft.id != null ? "Bryt & lås-blad" : "Nytt bryt & lås-blad"}
      </h2>
      <div className="mt-2">
        <LockoutDisclaimer />
      </div>
      <HeadsUpCheck />
      <LockoutGuide photoBanMode={photoBanMode} />

      <div className="mt-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3">
        <LockoutSharingRow
          teams={draft.sharedTeams}
          onChange={(next) =>
            updateDraft({ ...draft, sharedTeams: next }, true)
          }
        />
        {lockoutSharingBadge(draft.sharedTeams) && (
          <p className="mt-2">
            <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-sm font-bold text-[var(--on-accent)]">
              {lockoutSharingBadge(draft.sharedTeams)}
            </span>
          </p>
        )}
      </div>

           {!photoBanMode && (
            <div className="mt-4">
              <span className={labelCls}>Foto av pappret (sparas bara lokalt i telefonen)</span>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                aria-label="Välj foto av bryt-och-lås-pappret"
                onChange={(event: ChangeEvent<HTMLInputElement>) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (file) void onPhotoFile(file);
                }}
              />
              <button
                type="button"
                disabled={photoBusy}
                onClick={() => setCameraOpen(true)}
                className="mt-2 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-semibold disabled:opacity-50"
              >
                {photoBusy
                  ? "Förbereder fotot..."
                  : localPhoto
                    ? "Ta nytt foto av pappret"
                    : "Ta foto av pappret med bakkameran"}
              </button>
              <button
                type="button"
                disabled={photoBusy}
                onClick={() => photoInputRef.current?.click()}
                className="mt-2 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-semibold disabled:opacity-50"
              >
                Välj från galleri / filer
              </button>
              {localPhoto && (
                <div className="mt-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-2">
                  <img
                    src={localPhoto}
                    alt="Foto av bryt-och-lås-pappret"
                    className="max-h-[420px] w-full rounded-[var(--radius)] object-contain"
                  />
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-xs text-[var(--dim)]">
                      Visas bara på din skärm – skickas ingenstans.
                    </span>
                    <button
                      type="button"
                      onClick={() => setLocalPhoto(null)}
                      className="rounded-[var(--radius)] border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--bad)]"
                    >
                      Ta bort foto
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}


      <div className="mt-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-semibold">Rader att bocka av</h3>
          {counts.total > 0 && (
            <span className="text-sm font-medium text-[var(--dim)] tabular-nums">
              Låst {counts.locked}/{counts.total} · Provstart{" "}
              {counts.testStarted}/{counts.total} · Upplåst{" "}
              {counts.unlocked}/{counts.total} · Återställd{" "}
              {counts.restored}/{counts.total} · Bruten{" "}
              {counts.broken}/{counts.total}
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Kontrollera varje rad mot det officiella pappret. Bockarna
          här är bara din egen överblick.
        </p>
        {allTicked && (
          <p className="mt-2 rounded-[var(--radius)] border border-[var(--good)] bg-[var(--surface)] px-3 py-2 font-semibold text-[var(--good)]">
            Alla rader är ibockade i appen. Stäm av mot det officiella
            pappret, brytkorten och låsen innan arbetet går vidare.
          </p>
        )}
        {draft.items.length === 0 ? (
          <p className="mt-3 text-[var(--dim)]">
            {photoBanMode
              ? "Inga rader ännu. Lägg till papprets rader manuellt nedan."
              : "Inga rader ännu. Ta ett foto av pappret så läser AI raderna, eller lägg till dem manuellt nedan."}
          </p>
        ) : (
          <ul className="mt-3 space-y-4">
            {draft.items.map((item, index) => (
              <li
                key={item.key}
                className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
              >
                <div className="flex items-center gap-2">
                  <span className="shrink-0 font-mono text-sm font-bold text-[var(--dim)] tabular-nums">
                    {index + 1}.
                  </span>
                  <input
                    {...FIELDS.createLockoutSheet.items.label}
                    type="text"
                    autoFocus={focusKey === item.key}
                    aria-label={`Arbetsorder eller objekt på rad ${index + 1}`}
                    className="min-w-0 flex-1 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-base font-medium text-[var(--text)]"
                    placeholder="t.ex. 742PU211 Slampump / MREP-A byte motor"
                    value={item.label}
                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                      setDraft({
                        ...draft,
                        items: draft.items.map((i) =>
                          i.key === item.key
                            ? { ...i, label: e.target.value }
                            : i,
                        ),
                      })
                    }
                    onBlur={() => autosave(draft)}
                  />
                  <button
                    type="button"
                    aria-label={`Ta bort rad ${index + 1}${item.label.trim() ? ` (${item.label.trim()})` : ""}`}
                    onClick={() => {
                      const next: LockoutDraft = {
                        ...draft,
                        items: draft.items.filter((i) => i.key !== item.key),
                      };
                      updateDraft(next, item.label.trim() !== "");
                    }}
                    className="shrink-0 rounded-[var(--radius)] border border-[var(--border)] px-2.5 py-2 text-sm font-medium"
                  >
                    Ta bort
                  </button>
                </div>
                <p className="mt-4 text-sm font-bold text-[var(--dim)]">
                  Operatör
                </p>
                <div className="mt-2 space-y-2">
                  {tickButton(item, "locked", "Låst")}
                  {tickButton(item, "testStarted", "Provstart")}
                  {tickButton(item, "unlocked", "Upplåst")}
                </div>
                <p className="mt-4 text-sm font-bold text-[var(--dim)]">
                  Underhåll
                </p>
                <div className="mt-2 space-y-2">
                  {tickButton(item, "restored", "Återställd")}
                  {tickButton(item, "broken", "Bruten")}
                  <div className="flex min-h-[52px] items-center justify-between gap-3 rounded-[var(--radius)] border-2 border-[var(--border)] bg-[var(--bg)] px-3.5 py-2">
                    <label
                      htmlFor={`lockout-brytkort-${item.key}`}
                      className="text-base font-semibold"
                    >
                      Brytkort IDnr
                      <span className="sr-only">
                        {" "}
                        för {item.label.trim() || "raden"}
                      </span>
                    </label>
                    <input
                      {...FIELDS.createLockoutSheet.items.lockCardId}
                      id={`lockout-brytkort-${item.key}`}
                      type="text"
                      className="w-28 shrink-0 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-center text-base font-semibold text-[var(--text)]"
                      placeholder="IDnr"
                      value={item.lockCardId}
                      onChange={(e: ChangeEvent<HTMLInputElement>) =>
                        setDraft({
                          ...draft,
                          items: draft.items.map((i) =>
                            i.key === item.key
                              ? { ...i, lockCardId: e.target.value }
                              : i,
                          ),
                        })
                      }
                      onBlur={() => autosave(draft)}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
        <button
          type="button"
          onClick={() => {
            const key = nextKey();
            setFocusKey(key);
            setDraft({
              ...draft,
              items: [
                ...draft.items,
                {
                  key,
                  label: "",
                  locked: false,
                  testStarted: false,
                  unlocked: false,
                  restored: false,
                  broken: false,
                  lockCardId: "",
                },
              ],
            });
          }}
          className="mt-3 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-semibold"
        >
          + Lägg till rad manuellt
        </button>
      </div>

      <div className="mt-6">
        <h3 className="font-semibold">Bladets uppgifter</h3>
        <label htmlFor="lockout-title" className={`${labelCls} mt-3`}>
          Titel / objekt
        </label>
        <input
          {...FIELDS.createLockoutSheet.title}
          id="lockout-title"
          type="text"
          className={inputCls}
          placeholder="t.ex. Slampump 742PU211 Motorbyte"
          value={draft.title}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setDraft({ ...draft, title: e.target.value })
          }
          onBlur={() => autosave(draft)}
        />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="lockout-department" className={labelCls}>
            Avdelning
          </label>
          <input
            {...FIELDS.createLockoutSheet.department}
            id="lockout-department"
            type="text"
            className={inputCls}
            placeholder="t.ex. VitLut/Mixeri"
            value={draft.department}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setDraft({ ...draft, department: e.target.value })
            }
            onBlur={() => autosave(draft)}
          />
        </div>
        <div>
          <label htmlFor="lockout-date" className={labelCls}>
            Datum
          </label>
          <input
            id="lockout-date"
            type="date"
            aria-label="Datum"
            className={inputCls}
            value={draft.sheetDate}
            onChange={(e: ChangeEvent<HTMLInputElement>) => {
              const next = { ...draft, sheetDate: e.target.value };
              setDraft(next);
              autosave(next);
            }}
          />
        </div>
        <div>
          <label htmlFor="lockout-idnr" className={labelCls}>
            IDNr
          </label>
          <input
            {...FIELDS.createLockoutSheet.idNr}
            id="lockout-idnr"
            type="text"
            className={inputCls}
            placeholder="Formulärets IDNr"
            value={draft.idNr}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setDraft({ ...draft, idNr: e.target.value })
            }
            onBlur={() => autosave(draft)}
          />
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor="lockout-risks" className={labelCls}>
          Särskilda risker
        </label>
        <textarea
          {...FIELDS.createLockoutSheet.specialRisks}
          id="lockout-risks"
          rows={2}
          className={inputCls}
          placeholder="Som på formuläret — skriv själv, AI läser inte den här rutan."
          value={draft.specialRisks}
          onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
            setDraft({ ...draft, specialRisks: e.target.value })
          }
          onBlur={() => autosave(draft)}
        />
      </div>
      <div className="mt-3">
        <label htmlFor="lockout-other" className={labelCls}>
          Övrig information
        </label>
        <textarea
          {...FIELDS.createLockoutSheet.otherInfo}
          id="lockout-other"
          rows={2}
          className={inputCls}
          placeholder="Som på formuläret."
          value={draft.otherInfo}
          onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
            setDraft({ ...draft, otherInfo: e.target.value })
          }
          onBlur={() => autosave(draft)}
        />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {LOCKOUT_SHEET_TICKS.map(([field, label]) => {
          const on = draft[field];
          return (
            <button
              key={field}
              type="button"
              aria-pressed={on}
              aria-label={label}
              onClick={() => {
                const next: LockoutDraft = { ...draft, [field]: !on };
                updateDraft(next, true);
              }}
              className={`flex min-h-[52px] items-center justify-between gap-2 rounded-[var(--radius)] border-2 px-3 py-2 text-left text-sm font-semibold leading-tight ${
                on
                  ? "border-[var(--good)] bg-[var(--good)] text-white"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--text)]"
              }`}
            >
              {label}
              <span
                aria-hidden="true"
                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 text-lg font-bold ${
                  on
                    ? "border-white text-white"
                    : "border-[var(--dim)] text-transparent"
                }`}
              >
                ✓
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        <label htmlFor="lockout-note" className={labelCls}>
          Notis
        </label>
        <textarea
          {...FIELDS.createLockoutSheet.note}
          id="lockout-note"
          rows={3}
          className={inputCls}
          placeholder="t.ex. Ventilen trög — mek informerad. Brytkort på plats vid pumpen."
          value={draft.note}
          onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
            setDraft({ ...draft, note: e.target.value })
          }
          onBlur={() => autosave(draft)}
        />
      </div>

      {formError && (
        <p role="alert" className="mt-3 font-medium text-[var(--warn)]">
          {formError}
        </p>
      )}
      {savedMessage && !saveSheet.isPending && (
        <p role="status" className="mt-3 font-medium text-[var(--good)]">
          {savedMessage}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={saveSheet.isPending || aiBusy || photoBusy}
          onClick={submitDraft}
          className="flex-1 rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3.5 font-bold text-[var(--on-accent)] disabled:opacity-50"
        >
          {saveSheet.isPending ? "Sparar…" : "Spara bladet"}
        </button>
        <button
          type="button"
          onClick={() => setPrintOpen(true)}
          className="flex-1 rounded-[var(--radius)] border-2 border-[var(--accent)] px-4 py-3.5 font-bold text-[var(--accent)]"
        >
          Utskriftsvy
        </button>
      </div>
      <p className="mt-2 text-sm text-[var(--dim)]">
        I utskriftsvyn ser du det ifyllda bladet i formulärets
        uppställning — kolumner, risker och notis, utan foto — och
        kan spara det som bild för utskrift eller dela det.
        {draft.id != null
          ? " Bockar och text sparas automatiskt när du ändrar dem."
          : ""}
      </p>

      {draft.id != null &&
        (confirmDelete ? (
          <div className="mt-5 rounded-[var(--radius)] border-2 border-[var(--bad)] p-3">
            <p className="font-semibold text-[var(--bad)]">
              Ta bort bladet ur appen? Rader, bockar och notis
              försvinner och går inte att få tillbaka. Det officiella
              pappret och brytkorten påverkas inte.
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                disabled={deleteSheet.isPending}
                onClick={() => {
                  if (draft.id != null) deleteSheet.mutate(draft.id);
                }}
                className="flex-1 rounded-[var(--radius)] bg-[var(--bad)] px-4 py-3 font-semibold text-white disabled:opacity-50"
              >
                {deleteSheet.isPending ? "Tar bort…" : "Ja, ta bort bladet"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="flex-1 rounded-[var(--radius)] border border-[var(--border)] px-4 py-3 font-semibold"
              >
                Avbryt
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="mt-5 w-full rounded-[var(--radius)] border border-[var(--border)] px-4 py-2.5 font-medium text-[var(--dim)]"
          >
            Ta bort bladet ur appen
          </button>
        ))}
    </section>
  );
}

// The average NOx of one pass at pure liquor firing, the same way
// Skifttoppen and the pass summary count it: readings plus completed
// trims' after-values inside the pass's rota window, oil logs
// excluded. Returns null when the pass has no such values.
function passAvgNox(
  entries: Entry[],
  readings: Reading[],
  shift: Shift,
): { avg: number; count: number } | null {
  const timing = shiftTiming(shift.start_at);
  const startMs = timing.start.getTime();
  const endMs = timing.end.getTime();
  const inPass = (iso: string) => {
    const t = new Date(iso).getTime();
    return t >= startMs && t < endMs;
  };
  let sum = 0;
  let count = 0;
  for (const e of entries) {
    if (!inPass(e.occurred_at) || e.oil_active) continue;
    if (e.nox_after != null) {
      sum += e.nox_after;
      count += 1;
    }
  }
  for (const r of readings) {
    if (!inPass(r.occurred_at) || r.oil_active) continue;
    sum += r.nox_value;
    count += 1;
  }
  return count > 0 ? { avg: sum / count, count } : null;
}

// --- Pann-quiz ---------------------------------------------------------
// The kravlöst time-killer for quiet night-shift hours: a realistic
// recovery-boiler scenario ("Vad gör du nu?") with three answers.
// Picking one shows at once whether it was right, with a short sharp
// explanation of what happens in the boiler. "Rätt i rad" (streak)
// and the quiz points live in their own server row, completely
// separate from the Skifttoppen NOx points. The six starter scenarios
// below are constants; AI-generated questions ("Generera ny klurig
// fråga") and operator-written ones ("+ Lägg till eget scenario",
// from a real event, so colleagues can test it) are stored server-side
// and join the same bank. Options are shuffled each time a question
// is shown, so the right answer moves around.

type QuizQuestion = {
  key: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  badge: string;
  dbId: number | null;
};

const BUILTIN_QUIZ: QuizQuestion[] = [
  {
    key: "builtin-1",
    question:
      "Smältbädden börjar plötsligt svartna på flera ställen och förbränningen tappar fart utan att lasten ändrats. Vad är en klassisk, lömsk orsak du bör kolla direkt?",
    options: [
      "Primärluften är för snål — öppna på rejält så bädden får syre och vaknar igen.",
      "Brännlutsförvärmaren — kall lut ger för stora droppar som lägger sig blött och kväver bädden (risk för panntripp!).",
      "Sotblåsningen har gått för hårt och kylt ner eldstaden — pausa den en stund så temperaturen kommer tillbaka.",
    ],
    correctIndex: 1,
    explanation:
      "Kall lut är segare och sprutas i för stora droppar. De hinner inte torka i flykten utan landar blöta på bädden, som svartnar och kvävs — reduktionen faller och i värsta fall trippar pannan. Kolla luttemperaturen och förvärmarens ånga direkt, det är en lömsk klassiker eftersom lasten ser oförändrad ut.",
    badge: "Verkligt fall",
    dbId: null,
  },
  {
    key: "builtin-2",
    question:
      "CO i Elfilter Mitten skjuter i höjden till 8 000 ppm — långt över larmgränsen på 5 000 ppm — medan Norr och Söder ligger lugnt runt 150 ppm. Du vill sänka NOx. Vad gör du?",
    options: [
      "Bromsar NOx-trimningen och prioriterar att få ner CO-toppen (t.ex. justera luftfördelning/övre luft) innan du sänker total luft.",
      "Sänker total luft ändå — NOx är det som räknas, och CO i ett enda stråk brukar rätta till sig.",
      "Stänger av Elfilter Mitten så dess CO inte längre syns i medelvärdet, och trimmar vidare på Norr och Söder.",
    ],
    correctIndex: 0,
    explanation:
      "8 000 ppm är en ordentlig CO-spik, långt över larmgränsen på 5 000 ppm — och att det bara är Mitten som sticker iväg betyder ojämn förbränning: ett stråk går för fett medan resten ser lugnt ut. Sänker du total luft för NOx skull driver du spiken ännu högre. Få ner CO-toppen först med luftfördelningen, trimma NOx sen.",
    badge: "Sodapanna",
    dbId: null,
  },
  {
    key: "builtin-3",
    question:
      "TS-halten i brännluten sjunker oväntat från 82 % till 78 %. Hur påverkar det pannan och droppstorleken om du inte gör något?",
    options: [
      "Tunnare lut sprutas finare, så förbränningen blir hetare och bädden piggnar till av sig själv.",
      "Ingen större skillnad — det är samma mängd torrsubstans, bara lite mer vatten som följer med.",
      "Mer vatten i pannan sänker bäddtemperaturen och ger grövre droppar — risk för sämre reduktion och kallare bädd om du inte parerar med luttemperatur/luft.",
    ],
    correctIndex: 2,
    explanation:
      "Fyra procentenheter lägre TS är mycket extra vatten som ska avdunstas i eldstaden — det kyler bädden och ger grövre droppar som torkar sämre. Resultatet blir kallare bädd och sämre reduktion om du inte parerar, till exempel med högre luttemperatur eller justerad luft.",
    badge: "Sodapanna",
    dbId: null,
  },
  {
    key: "builtin-4",
    question:
      "Trycket i primärluftlådan stiger märkbart samtidigt som luftflödet inte ökar. Vad är mest sannolikt på gång?",
    options: [
      "Fläkten har börjat ge mer än den visar — flödesmätningen hänger bara inte med.",
      "Primärluftportarna börjar sätta igen av smälta/slagg — dags att spetta/rensa portarna så luftfördelningen runt bädden inte blir sned.",
      "Lasten har i praktiken ökat, så pannan drar mer luft genom samma öppningar.",
    ],
    correctIndex: 1,
    explanation:
      "Stigande tryck utan mer flöde betyder att motståndet ökar — portarna växer igen av smälta och slagg. Luften fördelas då snett runt bädden med kalla och heta zoner som följd. Spetta och rensa portarna innan fördelningen blir riktigt sned.",
    badge: "Sodapanna",
    dbId: null,
  },
  {
    key: "builtin-5",
    question:
      "Du kör stödeldning med olja under en störning. Hur påverkar det NOx-bildningen och hur bör du tänka kring trimning?",
    options: [
      "Oljebrännarna ger högre flamtemperatur och annat luftbehov vilket driver upp NOx — fokusera på stabil och säker förbränning snarare än att pressa NOx-kurvan.",
      "Oljan brinner renare än luten, så NOx sjunker — passa på att trimma extra hårt medan den går.",
      "NOx påverkas inte av oljan, det är bara lutens kväve som räknas — kör trimningen som vanligt.",
    ],
    correctIndex: 0,
    explanation:
      "Oljeflamman är hetare än lutförbränningen och driver termisk NOx, samtidigt som luftbehovet ändras. Under en störning med stödeldning är stabil och säker förbränning det som gäller — NOx-kurvan får vänta tills pannan går rent på lut igen.",
    badge: "Sodapanna",
    dbId: null,
  },
  {
    key: "builtin-6",
    question:
      "Sotblåsningen hänger sig i ett stråk nära överhettarna under ett nattpass. Vad är viktigast att ha koll på?",
    options: [
      "Att stråket blir extra rent — låt den gå klart i lugn och ro, det är bara bra för värmeöverföringen.",
      "Matarvattentemperaturen, så ekonomisern inte kyls för mycket av den extra ångan.",
      "Ångtryck, rökgastemperaturer och risken för erosion/skador på tuber om ångstrålen står stilla på samma punkt.",
    ],
    correctIndex: 2,
    explanation:
      "En ångstråle som står stilla på samma punkt eroderar tuberna — det kan gå fortare än man tror, och samtidigt drar den ånga och stör ångtryck och rökgastemperaturer. Få stopp på blåsaren eller åtgärda enligt rutin, och håll koll på tryck och temperaturer under tiden.",
    badge: "Sodapanna",
    dbId: null,
  },
];

function shuffledOrder(): number[] {
  const order = [0, 1, 2];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = order[i] ?? 0;
    order[i] = order[j] ?? 0;
    order[j] = tmp;
  }
  return order;
}

// "Sodahuskommittén – Rekommendationer & Stöd" — a searchable
// shortcut to the key Sodahuskommittén recommendations, folded
// away at the bottom of the Pann-quiz tab so the start page stays
// clean. The search filters the cards locally (code, title,
// summary and keywords; å/ä/ö-insensitive). Each card links out
// to the original document on sodahuskommitten.se in a new tab;
// where no direct document link is verified (B9, the D series)
// the card links to the committee's front page instead of
// guessing a PDF address, and says so on the card. Titles are the
// documents' own; note that B8 utgåva 4 summarises and replaces
// the older C8, which the C8 card says plainly. The mill's own
// operating instructions always come first.
type SodahusRecommendation = {
  code: string;
  title: string;
  summary: string;
  keywords: string;
  url: string;
  direct: boolean;
};

const SODAHUS_RECOMMENDATIONS: SodahusRecommendation[] = [
  {
    code: "C1",
    title:
      "Säker eldning av sodapannan, hantering av risker och kritiska tillstånd",
    summary:
      "Utgåva 7, mars 2025. Villkor och förhållningsregler för säker eldning av svartlut och hjälpbränslen, risker vid driftstörningar och vid vistelse och arbete i sodahuset.",
    keywords:
      "eldning lut hjälpbränsle olja metanol kritiska tillstånd driftstörning uppstart nedeldning sodahus risker",
    url: "http://sodahuskommitten.se/sites/default/files/rekommendationer/C1_7_2025.pdf",
    direct: true,
  },
  {
    code: "C8",
    title:
      "Åtgärder vid befarad eller konstaterad vatteninträngning i en sodapannas eldstad",
    summary:
      "Vad som ska göras vid befarad eller konstaterad vatteninträngning i eldstaden, och när nödnedeldning och snabbtömning ska utföras. Obs: B8 utgåva 4 sammanfattar och ersätter C8 — börja där.",
    keywords:
      "vatteninträngning vatten eldstad tubläckage läckage smältavattenexplosion nödnedeldning snabbtömning",
    url: "http://www.sodahuskommitten.se/sites/default/files/rekommendationer/C8_3_2014.pdf",
    direct: true,
  },
  {
    code: "B8",
    title: "Nödnedeldning och snabbtömning av sodapannor",
    summary:
      "Tekniska anordningar för nödnedeldning och snabbtömning, inklusive utrustning för kontroll och funktionsprovning av systemen. Sammanfattar och ersätter tidigare B8 och C8.",
    keywords:
      "nödnedeldning snabbtömning nödstopp snabbstopp vatteninträngning smältavattenexplosion provning funktionskontroll",
    url: "http://www.sodahuskommitten.se/sites/default/files/rekommendationer/B8_4_2018.pdf",
    direct: true,
  },
  {
    code: "B9",
    title: "Ångsotningssystem och sotblåsare till sodapannor",
    summary:
      "Ångsotningssystem och sotblåsare: utformning, sotångtryck och dränering, och risker som tuberosion och kondensat i lansrör.",
    keywords:
      "sotblåsare sotblåsning ångsotning sotånga lansrör erosion kondensat dränering",
    url: "http://sodahuskommitten.se/",
    direct: false,
  },
  {
    code: "B18",
    title: "Sodapannans säkerhetssystem",
    summary:
      "Instrumenterade säkerhetssystem (SIS) och säkerhetsfunktioner (SIF) som för pannan till ett säkert tillstånd när ordinarie styrsystem inte räcker — förreglingar, planering, drift och underhåll.",
    keywords:
      "säkerhetssystem förreglingar sis sif instrumentering pannskydd sil säkerhetsfunktion",
    url: "http://sodahuskommitten.se/sites/default/files/rekommendationer/B18_3_2025.pdf",
    direct: true,
  },
  {
    code: "D1–D14",
    title: "Underhåll, inspektion och svetsning i sodapanna",
    summary:
      "D-serien om inspektion och underhåll — t.ex. D3 minsta godstjocklek hos vattentuber, D4 reparations- och underhållssvetsning (inklusive compoundtuber) och D6 tillsyn och journalföring.",
    keywords:
      "underhåll inspektion svetsning godstjocklek vattentuber compoundtuber tillsyn journalföring vattentvättning d3 d4 d6",
    url: "http://sodahuskommitten.se/",
    direct: false,
  },
];

// Lowercase and strip diacritics so "sotblasare" finds
// "sotblåsare" and "vattenintrangning" finds "vatteninträngning".
function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function SodahusSection() {
  const [query, setQuery] = useState("");
  const needle = normalizeSearchText(query.trim());
  const matches = SODAHUS_RECOMMENDATIONS.filter(
    (rec) =>
      needle === "" ||
      normalizeSearchText(
        `${rec.code} ${rec.title} ${rec.summary} ${rec.keywords}`,
      ).includes(needle),
  );
  return (
    <details className="mt-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]">
      <summary className="flex cursor-pointer items-center justify-between gap-2 px-3 py-3 font-semibold">
        Sodahuskommittén – Rekommendationer &amp; Stöd
        <span aria-hidden="true" className="shrink-0 text-[var(--dim)]">
          ▾
        </span>
      </summary>
      <div className="px-3 pb-3">
        <p
          role="note"
          className="rounded-[var(--radius)] border-2 border-[var(--warn)] bg-amber-100 px-3 py-2.5 font-semibold leading-snug text-amber-950 dark:bg-amber-950 dark:text-amber-100"
        >
          ⚠ Öppnar Sodahuskommitténs originaldokument — följ alltid
          brukets egna driftinstruktioner i första hand.
        </p>
        <label
          htmlFor="sodahus-search"
          className="mb-1 mt-3 block text-sm font-medium text-[var(--dim)]"
        >
          Sök rekommendation
        </label>
        <input
          id="sodahus-search"
          type="search"
          value={query}
          onChange={(event: ChangeEvent<HTMLInputElement>) =>
            setQuery(event.target.value)
          }
          placeholder="T.ex. C1, sotblåsare, vatteninträngning…"
          className="w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-base text-[var(--text)]"
        />
        {matches.length === 0 ? (
          <div className="mt-3">
            <p className="text-[var(--dim)]">
              Ingen träff på ”{query.trim()}” bland korten här. Prova
              en kod (C1, B8…) eller ett ord som sotblåsare eller
              svetsning — eller leta vidare på sodahuskommitten.se.
            </p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-2 rounded-[var(--radius)] border border-[var(--border)] px-3 py-1.5 text-sm font-medium"
            >
              Visa alla rekommendationer
            </button>
          </div>
        ) : (
          <ul className="mt-3 space-y-2">
            {matches.map((rec) => (
              <li key={rec.code}>
                <a
                  href={rec.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${rec.code}: ${rec.title} — ${
                    rec.direct
                      ? "öppna originalet på sodahuskommitten.se"
                      : "öppna sodahuskommitten.se"
                  }`}
                  className="block rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-3"
                >
                  <span className="flex items-start gap-2.5">
                    <span className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 font-mono text-sm font-bold">
                      {rec.code}
                    </span>
                    <span className="font-semibold leading-snug">
                      {rec.title}
                    </span>
                  </span>
                  <span className="mt-1.5 block text-sm leading-relaxed text-[var(--dim)]">
                    {rec.summary}
                  </span>
                  <span className="mt-2 block text-sm font-semibold text-[var(--accent)]">
                    {rec.direct
                      ? "Öppna originalet ↗"
                      : "Öppna sodahuskommitten.se ↗"}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </details>
  );
}

function PannQuizSection() {
  const queryClient = useQueryClient();
  const quizQuery = useQuery({
    queryKey: ["quiz"],
    queryFn: () => api.getQuiz({}),
  });
  const addedQuestions: QuizQuestion[] = (
    quizQuery.data?.questions ?? []
  ).map((q) => ({
    key: `db-${q.id}`,
    question: q.question,
    options: q.options,
    correctIndex: q.correct_index,
    explanation: q.explanation,
    badge: q.source === "ai" ? "AI-fråga" : "Eget scenario",
    dbId: q.id,
  }));
  const allQuestions = [...BUILTIN_QUIZ, ...addedQuestions];
  const state = quizQuery.data?.state;

  // The question on screen, the shuffled option order for it, and
  // which option (by its stored index) the operator picked — null
  // until he answers. seenKeys keeps a round from repeating a
  // question until the whole bank has been through.
  const [currentKey, setCurrentKey] = useState("builtin-1");
  const [order, setOrder] = useState<number[]>(() => shuffledOrder());
  const [picked, setPicked] = useState<number | null>(null);
  const [seenKeys, setSeenKeys] = useState<string[]>(["builtin-1"]);
  const [scoreError, setScoreError] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(
    null,
  );
  const [resetConfirm, setResetConfirm] = useState(false);

  const current =
    allQuestions.find((q) => q.key === currentKey) ??
    (BUILTIN_QUIZ[0] as QuizQuestion);

  function showQuestion(q: QuizQuestion) {
    setCurrentKey(q.key);
    setOrder(shuffledOrder());
    setPicked(null);
    setScoreError(null);
    setSeenKeys((prev) =>
      prev.includes(q.key) ? prev : [...prev, q.key],
    );
  }

  function nextQuestion() {
    const unseen = allQuestions.filter(
      (q) => q.key !== current.key && !seenKeys.includes(q.key),
    );
    const pool =
      unseen.length > 0
        ? unseen
        : allQuestions.filter((q) => q.key !== current.key);
    const next = pool[Math.floor(Math.random() * pool.length)];
    if (!next) return;
    if (unseen.length === 0) setSeenKeys([next.key]);
    showQuestion(next);
  }

  const recordAnswer = useMutation({
    mutationFn: (correct: boolean) => api.recordQuizAnswer({ correct }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["quiz"] }),
    onError: () =>
      setScoreError(
        "Svaret visades, men poängen gick inte att spara. Försök igen på nästa fråga.",
      ),
  });

  function pick(origIndex: number) {
    if (picked != null) return;
    setPicked(origIndex);
    recordAnswer.mutate(origIndex === current.correctIndex);
  }

  const generateQuestion = useMutation({
    mutationFn: () =>
      api.generateQuizQuestion({
        avoid: allQuestions.map((q) => q.question),
      }),
    onSuccess: (data) => {
      setAiError(null);
      void queryClient.invalidateQueries({ queryKey: ["quiz"] });
      showQuestion({
        key: `db-${data.question.id}`,
        question: data.question.question,
        options: data.question.options,
        correctIndex: data.question.correct_index,
        explanation: data.question.explanation,
        badge: "AI-fråga",
        dbId: data.question.id,
      });
    },
    onError: () =>
      setAiError(
        "Det gick inte att generera en ny fråga just nu. Försök igen om en stund.",
      ),
  });

  // The own-scenario form: a real event, three options, which one is
  // right, and the explanation colleagues get after answering.
  const [formOpen, setFormOpen] = useState(false);
  const [fQuestion, setFQuestion] = useState("");
  const [fOptions, setFOptions] = useState<string[]>(["", "", ""]);
  const [fCorrect, setFCorrect] = useState(0);
  const [fExplanation, setFExplanation] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const addQuestion = useMutation({
    mutationFn: () =>
      api.addQuizQuestion({
        question: fQuestion.trim(),
        optionA: (fOptions[0] ?? "").trim(),
        optionB: (fOptions[1] ?? "").trim(),
        optionC: (fOptions[2] ?? "").trim(),
        correctIndex: fCorrect,
        explanation: fExplanation.trim(),
      }),
    onSuccess: (data) => {
      setFormError(null);
      setFormOpen(false);
      setFQuestion("");
      setFOptions(["", "", ""]);
      setFCorrect(0);
      setFExplanation("");
      void queryClient.invalidateQueries({ queryKey: ["quiz"] });
      showQuestion({
        key: `db-${data.question.id}`,
        question: data.question.question,
        options: data.question.options,
        correctIndex: data.question.correct_index,
        explanation: data.question.explanation,
        badge: "Eget scenario",
        dbId: data.question.id,
      });
    },
    onError: () =>
      setFormError("Det gick inte att spara frågan. Försök igen."),
  });

  function submitOwnQuestion(e: FormEvent) {
    e.preventDefault();
    if (!fQuestion.trim()) {
      setFormError("Skriv scenariot först — vad händer i pannan?");
      return;
    }
    if (fOptions.some((o) => !o.trim())) {
      setFormError("Alla tre svarsalternativen behövs (A, B och C).");
      return;
    }
    if (!fExplanation.trim()) {
      setFormError(
        "Skriv förklaringen som visas efter svaret — varför är det rätta svaret rätt?",
      );
      return;
    }
    setFormError(null);
    addQuestion.mutate();
  }

  const deleteQuestion = useMutation({
    mutationFn: (id: number) => api.deleteQuizQuestion({ id }),
    onSuccess: (_data, id) => {
      setDeleteConfirmId(null);
      void queryClient.invalidateQueries({ queryKey: ["quiz"] });
      if (current.dbId === id) {
        const fallback =
          BUILTIN_QUIZ[Math.floor(Math.random() * BUILTIN_QUIZ.length)];
        if (fallback) showQuestion(fallback);
      }
    },
    onError: () => setDeleteConfirmId(null),
  });

  const resetScore = useMutation({
    mutationFn: () => api.resetQuizScore({}),
    onSuccess: () => {
      setResetConfirm(false);
      void queryClient.invalidateQueries({ queryKey: ["quiz"] });
    },
    onError: () => setResetConfirm(false),
  });

  const letters = ["A", "B", "C"];
  const answeredCorrectly =
    picked != null && picked === current.correctIndex;
  const correctLetter =
    letters[order.indexOf(current.correctIndex)] ?? "";

  return (
    <section aria-label="Pann-quiz" className="mt-2">
      <h2 className="text-lg font-semibold">Pann-quiz</h2>
      <p className="mt-1 text-sm text-[var(--dim)]">
        Vad gör du nu? Ett kravlöst spel för lugna timmar på passet.
        Quizpoängen är helt egna — Skifttoppen påverkas inte. Rätt svar
        ger 10 quizpoäng.
      </p>

      {/* Score row: streak, quiz points, right/total. */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-center">
          <p className="font-mono text-2xl font-semibold tabular-nums">
            {state ? state.streak : "–"}
          </p>
          <p className="text-xs font-medium text-[var(--dim)]">
            Rätt i rad
            {state && state.best_streak > 0
              ? ` · bästa ${state.best_streak}`
              : ""}
          </p>
        </div>
        <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-center">
          <p className="font-mono text-2xl font-semibold tabular-nums">
            {state ? state.total_points : "–"}
          </p>
          <p className="text-xs font-medium text-[var(--dim)]">
            Quizpoäng
          </p>
        </div>
        <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-center">
          <p className="font-mono text-2xl font-semibold tabular-nums">
            {state ? `${state.correct}/${state.answered}` : "–"}
          </p>
          <p className="text-xs font-medium text-[var(--dim)]">
            Rätt totalt
          </p>
        </div>
      </div>
      {quizQuery.isError && (
        <p className="mt-2 text-sm text-[var(--bad)]" role="alert">
          Quizpoängen och de tillagda frågorna kunde inte laddas.{" "}
          <button
            type="button"
            onClick={() => void quizQuery.refetch()}
            className="font-semibold underline"
          >
            Försök igen
          </button>
        </p>
      )}

      {/* The scenario and its three answers. */}
      <div className="mt-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
        <span className="inline-block rounded-full border border-[var(--border)] px-2.5 py-0.5 text-xs font-semibold text-[var(--dim)]">
          {current.badge}
        </span>
        <p className="mt-3 text-lg font-medium leading-snug">
          {current.question}
        </p>
        <div className="mt-4 space-y-2">
          {order.map((origIndex, slot) => {
            const isCorrect = origIndex === current.correctIndex;
            const isPicked = picked === origIndex;
            const revealed = picked != null;
            return (
              <button
                key={origIndex}
                type="button"
                disabled={revealed}
                onClick={() => pick(origIndex)}
                aria-label={`Svar ${letters[slot]}: ${current.options[origIndex] ?? ""}`}
                className={`flex w-full items-start gap-3 rounded-[var(--radius)] border px-3 py-3 text-left text-base leading-snug ${
                  revealed && isCorrect
                    ? "border-[var(--good)] bg-[var(--good)]/10 font-medium"
                    : revealed && isPicked
                      ? "border-[var(--bad)] bg-[var(--bad)]/10"
                      : revealed
                        ? "border-[var(--border)] opacity-60"
                        : "border-[var(--border)] bg-[var(--bg)]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                    revealed && isCorrect
                      ? "bg-[var(--good)] text-white"
                      : revealed && isPicked
                        ? "bg-[var(--bad)] text-white"
                        : "bg-[var(--accent)] text-[var(--on-accent)]"
                  }`}
                >
                  {revealed && isCorrect
                    ? "✓"
                    : revealed && isPicked
                      ? "✗"
                      : letters[slot]}
                </span>
                <span>{current.options[origIndex]}</span>
              </button>
            );
          })}
        </div>

        {picked != null && (
          <div className="mt-4" role="status">
            <p
              className={`text-lg font-bold ${
                answeredCorrectly
                  ? "text-[var(--good)]"
                  : "text-[var(--bad)]"
              }`}
            >
              {answeredCorrectly
                ? `Rätt! +10 quizpoäng${
                    state && state.streak >= 2
                      ? ` — ${state.streak} rätt i rad!`
                      : ""
                  }`
                : `Fel. Rätt svar var ${correctLetter}.`}
            </p>
            <p className="mt-2 leading-relaxed">{current.explanation}</p>
            {scoreError && (
              <p className="mt-2 text-sm text-[var(--bad)]">
                {scoreError}
              </p>
            )}
            <button
              type="button"
              onClick={nextQuestion}
              className="mt-4 w-full rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 text-base font-semibold text-[var(--on-accent)]"
            >
              Nästa fråga
            </button>
          </div>
        )}
      </div>

      {/* New questions: AI-generated or the operator's own. */}
      <div className="mt-4 space-y-2">
        <button
          type="button"
          disabled={generateQuestion.isPending}
          onClick={() => {
            setAiError(null);
            generateQuestion.mutate();
          }}
          className="w-full rounded-[var(--radius)] border border-[var(--accent)] px-4 py-3 text-base font-semibold text-[var(--accent)] disabled:opacity-50"
        >
          {generateQuestion.isPending
            ? "AI tänker ut ett scenario…"
            : "Generera ny klurig fråga (AI)"}
        </button>
        {aiError && (
          <p className="text-sm text-[var(--bad)]" role="alert">
            {aiError}
          </p>
        )}
        <button
          type="button"
          aria-expanded={formOpen}
          onClick={() => setFormOpen((open) => !open)}
          className="w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base font-semibold"
        >
          {formOpen ? "Stäng formuläret" : "+ Lägg till eget scenario"}
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={submitOwnQuestion}
          className="mt-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
        >
          <p className="text-sm text-[var(--dim)]">
            Skriv en egen verklig händelse från pannan så kollegorna kan
            testa den. Svarsalternativen blandas när frågan visas, så
            det rätta svaret hamnar inte alltid på samma plats.
          </p>
          <div className="mt-3">
            <label htmlFor="quiz-question" className={labelCls}>
              Scenariot — vad händer i pannan?
            </label>
            <textarea
              id="quiz-question"
              {...FIELDS.addQuizQuestion.question}
              value={fQuestion}
              onChange={(e) => setFQuestion(e.target.value)}
              rows={3}
              placeholder="T.ex. Rökgastemperaturen efter ekonomisern stiger sakta under natten fast lasten är jämn. Vad gör du?"
              className={inputCls}
            />
          </div>
          <div className="mt-3">
            <label htmlFor="quiz-option-A" className={labelCls}>
              Svar A
            </label>
            <textarea
              id="quiz-option-A"
              {...FIELDS.addQuizQuestion.optionA}
              value={fOptions[0] ?? ""}
              onChange={(e) =>
                setFOptions((prev) =>
                  prev.map((o, j) => (j === 0 ? e.target.value : o)),
                )
              }
              rows={2}
              className={inputCls}
            />
          </div>
          <div className="mt-3">
            <label htmlFor="quiz-option-B" className={labelCls}>
              Svar B
            </label>
            <textarea
              id="quiz-option-B"
              {...FIELDS.addQuizQuestion.optionB}
              value={fOptions[1] ?? ""}
              onChange={(e) =>
                setFOptions((prev) =>
                  prev.map((o, j) => (j === 1 ? e.target.value : o)),
                )
              }
              rows={2}
              className={inputCls}
            />
          </div>
          <div className="mt-3">
            <label htmlFor="quiz-option-C" className={labelCls}>
              Svar C
            </label>
            <textarea
              id="quiz-option-C"
              {...FIELDS.addQuizQuestion.optionC}
              value={fOptions[2] ?? ""}
              onChange={(e) =>
                setFOptions((prev) =>
                  prev.map((o, j) => (j === 2 ? e.target.value : o)),
                )
              }
              rows={2}
              className={inputCls}
            />
          </div>
          <div className="mt-3">
            <span className={labelCls}>Vilket svar är rätt?</span>
            <div
              className="flex gap-2"
              role="group"
              aria-label="Vilket svar är rätt?"
            >
              {letters.map((letter, i) => (
                <button
                  key={letter}
                  type="button"
                  aria-pressed={fCorrect === i}
                  aria-label={`Svar ${letter} är rätt`}
                  onClick={() => setFCorrect(i)}
                  className={`flex-1 rounded-[var(--radius)] border px-3 py-2 font-semibold ${
                    fCorrect === i
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                      : "border-[var(--border)]"
                  }`}
                >
                  {letter}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3">
            <label htmlFor="quiz-explanation" className={labelCls}>
              Förklaring som visas efter svaret
            </label>
            <textarea
              id="quiz-explanation"
              {...FIELDS.addQuizQuestion.explanation}
              value={fExplanation}
              onChange={(e) => setFExplanation(e.target.value)}
              rows={3}
              placeholder="Varför är det rätta svaret rätt — och vad händer i pannan om man gör fel?"
              className={inputCls}
            />
          </div>
          {formError && (
            <p className="mt-3 text-sm text-[var(--bad)]" role="alert">
              {formError}
            </p>
          )}
          <button
            type="submit"
            disabled={addQuestion.isPending}
            className="mt-4 w-full rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 text-base font-semibold text-[var(--on-accent)] disabled:opacity-50"
          >
            {addQuestion.isPending ? "Sparar…" : "Spara scenariot"}
          </button>
        </form>
      )}

      {/* The question bank: starter scenarios plus added ones, which
          can be deleted. And a quiet way to start the score over. */}
      <details className="mt-5">
        <summary className="cursor-pointer text-sm font-semibold text-[var(--dim)]">
          Frågebanken ({allQuestions.length} frågor)
        </summary>
        <p className="mt-2 text-sm text-[var(--dim)]">
          {BUILTIN_QUIZ.length} startscenarion
          {addedQuestions.length > 0
            ? ` + ${addedQuestions.length} tillagda (AI och egna)`
            : ""}
          . Frågorna blandas så samma fråga inte kommer två gånger i
          rad.
        </p>
        {addedQuestions.length > 0 && (
          <ul className="mt-2 space-y-2">
            {addedQuestions.map((q) => (
              <li
                key={q.key}
                className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2"
              >
                <p className="text-xs font-semibold text-[var(--dim)]">
                  {q.badge}
                </p>
                <p className="mt-0.5 text-sm leading-snug">{q.question}</p>
                {q.dbId != null &&
                  (deleteConfirmId === q.dbId ? (
                    <span className="mt-2 flex gap-2">
                      <button
                        type="button"
                        disabled={deleteQuestion.isPending}
                        onClick={() =>
                          q.dbId != null &&
                          deleteQuestion.mutate(q.dbId)
                        }
                        className="rounded-[var(--radius)] bg-[var(--bad)] px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
                      >
                        Ja, ta bort frågan
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(null)}
                        className="rounded-[var(--radius)] border border-[var(--border)] px-3 py-1.5 text-sm font-medium"
                      >
                        Behåll
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(q.dbId)}
                      className="mt-2 rounded-[var(--radius)] border border-[var(--border)] px-3 py-1.5 text-sm font-medium"
                    >
                      Ta bort
                    </button>
                  ))}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4">
          {resetConfirm ? (
            <span className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={resetScore.isPending}
                onClick={() => resetScore.mutate()}
                className="rounded-[var(--radius)] bg-[var(--bad)] px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
              >
                Ja, nollställ quizpoängen
              </button>
              <button
                type="button"
                onClick={() => setResetConfirm(false)}
                className="rounded-[var(--radius)] border border-[var(--border)] px-3 py-1.5 text-sm font-medium"
              >
                Avbryt
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setResetConfirm(true)}
              className="text-sm font-medium text-[var(--dim)] underline"
            >
              Nollställ quizpoängen
            </button>
          )}
        </div>
      </details>

      {/* Sodahuskommittén shortcut, folded away at the very bottom
          of the tab so the quiz — and the start page — stay clean. */}
      <SodahusSection />
    </section>
  );
}

// --- Passammanfattning (skiftbytes-sammanfattning) --------------------
// A short summary of the latest logged pass, meant for the shift
// change: the pass's average NOx at pure liquor firing, its best
// completed trim, the CO peaks per elfilter lane, and the pass's own
// miljöförtjänst against the baseline — something to glance at when
// sitting down at the changeover, and to hand over to the next
// operator. Everything is computed from the logs inside the pass's
// rota window; nothing is stored separately.
// The previous pass's average NOx is shown too, as a plain neutral
// number labelled only "Föregående pass" — no operator name, no
// colour, no better/worse wording and no ranking — so he can compare
// it with his own pass's average without it pointing at anyone.
function ShiftSummarySection({
  entries,
  readings,
  shifts,
  settings,
}: {
  entries: Entry[];
  readings: Reading[];
  shifts: Shift[];
  settings: MiljoSettings;
}) {
  const shift = shifts[0];
  const prevShift = shifts[1];
  const prevAvg = useMemo(
    () =>
      prevShift ? passAvgNox(entries, readings, prevShift) : null,
    [entries, readings, prevShift],
  );
  const baseline = settings.baselineNox ?? MILJO_DEFAULT_BASELINE;
  const flueGas = settings.flueGasPerTds ?? MILJO_DEFAULT_FLUE_GAS;
  const valuePerKg = settings.noxValueSekPerKg ?? 0;

  const stats = useMemo(() => {
    if (!shift) return null;
    const timing = shiftTiming(shift.start_at);
    const startMs = timing.start.getTime();
    const endMs = timing.end.getTime();
    const inPass = (iso: string) => {
      const t = new Date(iso).getTime();
      return t >= startMs && t < endMs;
    };
    // Snitt-NOx vid ren lutdrift, som i Skifttoppen: avläsningar och
    // färdiga trimningars eftervärden, oljeloggar undantagna.
    let noxSum = 0;
    let noxCount = 0;
    // CO-topparna räknas över alla loggar i passet — en CO-topp är en
    // CO-topp även under oljedrift.
    const coMax: (number | null)[] = [null, null, null];
    const noteCo = (row: ContextLike) => {
      const vals = [row.esp_north_co, row.esp_mid_co, row.esp_south_co];
      vals.forEach((v, i) => {
        if (v == null) return;
        const cur = coMax[i];
        if (cur == null || v > cur) coMax[i] = v;
      });
    };
    for (const e of entries) {
      if (!inPass(e.occurred_at)) continue;
      noteCo(e);
      if (e.oil_active) continue;
      if (e.nox_after != null) {
        noxSum += e.nox_after;
        noxCount += 1;
      }
    }
    for (const r of readings) {
      if (!inPass(r.occurred_at)) continue;
      noteCo(r);
      if (r.oil_active) continue;
      noxSum += r.nox_value;
      noxCount += 1;
    }
    // Bästa trimningen i passet: den färdiga trimning som sänkte NOx
    // mest i procent.
    let best: { entry: Entry; pct: number } | null = null;
    for (const e of entries) {
      const afterValue = effectiveNoxAfter(e);
      if (!inPass(e.occurred_at) || afterValue == null) continue;
      const pct = pctOf(e.nox_before, afterValue);
      if (pct == null) continue;
      if (best == null || pct < best.pct) best = { entry: e, pct };
    }
    // Passets miljöförtjänst, med samma räkning som Miljöförtjänst-
    // rutan men bara inom passets fönster: hans egna punkter (ren
    // lutdrift, mg/Nm³) mot baslinjen.
    type P = {
      t: number;
      value: number;
      op: Operator;
      loadTsd: number | null;
    };
    const points: P[] = [];
     const isMgUnit = (u?: string | null) => !u || u.toLowerCase().startsWith("mg");
    for (const r of readings) {
      if (!isMgUnit(r.unit) || r.oil_active || !inPass(r.occurred_at))
        continue;
      points.push({
        t: new Date(r.occurred_at).getTime(),
        value: r.nox_value,
        op: (r.operator ?? "me") as Operator,
        loadTsd: r.load_tsd,
      });
    }
    for (const e of entries) {
      if (!isMgUnit(e.unit) || e.oil_active || !inPass(e.occurred_at))
        continue;
      const t = new Date(e.occurred_at).getTime();
      const op: Operator = (e.operator ?? "me") as Operator;
      points.push({ t, value: e.nox_before, op, loadTsd: e.load_tsd });
      if (e.nox_after != null) {
        points.push({ t, value: e.nox_after, op, loadTsd: e.load_tsd });
      }
    }
    points.sort((a, b) => a.t - b.t);
    const ownPoints = points.filter((p) => p.op === "me");
    const mePoints = ownPoints.length ? ownPoints : points;

    const avgMe = mePoints.length
      ? mePoints.reduce((a, p) => a + p.value, 0) / mePoints.length
      : null;
    const loadOf = (xs: P[]) => {
      const vals = xs
        .map((p) => p.loadTsd)
        .filter((v): v is number => v != null);
      return vals.length
        ? vals.reduce((a, b) => a + b, 0) / vals.length
        : null;
    };
    const avgLoad = loadOf(mePoints) ?? loadOf(points);
    let meHours = 0;
    points.forEach((p, i) => {
      if (p.op !== "me") return;
      const next = points[i + 1];
      const gapH = next ? (next.t - p.t) / 3600_000 : 1;
      meHours += Math.max(0, Math.min(gapH, 1));
    });
    let savedKg: number | null = null;
    if (avgMe != null && avgLoad != null) {
      savedKg =
        (Math.max(0, baseline - avgMe) * flueGas * avgLoad * (meHours / 24)) /
        1_000_000;
    }
    const reductionPct =
      avgMe != null ? ((baseline - avgMe) / baseline) * 100 : null;
    return {
      timing,
      avgNox: noxCount > 0 ? noxSum / noxCount : null,
      noxCount,
      coMax,
      best,
      reductionPct,
      savedKg,
    };
  }, [entries, readings, shift, baseline, flueGas]);

  if (!shift || !stats) return null;
  const { timing } = stats;
  const coNames = ["Norr", "Mitten", "Söder"];
  const valueSek =
    stats.savedKg != null && valuePerKg > 0
      ? stats.savedKg * valuePerKg
      : null;

  return (
    <section aria-label="Sammanfattning av passet" className="mt-8">
      <h2 className="text-lg font-semibold">Sammanfattning av passet</h2>
      <p className="mt-1 text-sm text-[var(--dim)]">
        Senaste passet: {dayTimeFmt.format(timing.start)} →{" "}
        {fmtTime(timing.end)}
        {shift.shift_team != null ? ` · Skiftlag ${shift.shift_team}` : ""}.
        Till skiftbytet — så här gick passet, att titta på när du sätter
        dig och att lämna över till nästa operatör.
      </p>
      <div className="mt-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="font-mono text-2xl font-semibold tabular-nums">
              {stats.avgNox != null
                ? `${fmtNum(stats.avgNox)} mg/Nm³`
                : "—"}
            </p>
            <p className="text-sm text-[var(--dim)]">
              Snitt-NOx i passet (ren lutdrift, {stats.noxCount}{" "}
              {stats.noxCount === 1 ? "värde" : "värden"})
            </p>
          </div>
          <div>
            <p
              className="font-mono text-2xl font-semibold tabular-nums"
              style={{
                color:
                  stats.reductionPct != null
                    ? deltaColor(-stats.reductionPct)
                    : undefined,
              }}
            >
              {stats.reductionPct != null
                ? stats.reductionPct > 0
                  ? `−${fmtNum(stats.reductionPct)} %`
                  : `${fmtNum(Math.abs(stats.reductionPct))} %`
                : "—"}
            </p>
            <p className="text-sm text-[var(--dim)]">
              Miljöförtjänst i passet mot baslinjen {fmtNum(baseline)}{" "}
              mg/Nm³
              {stats.savedKg != null
                ? ` · ≈ ${fmtMass(stats.savedKg)} NOx sparat`
                : ""}
              {settings.showEconomy && valueSek != null
                ? ` · ≈ ${fmtKr(valueSek)}`
                : ""}
            </p>
          </div>
        </div>
        {prevAvg && (
          <p className="mt-3 text-sm text-[var(--dim)]">
            Föregående pass: snitt-NOx {fmtNum(prevAvg.avg)} mg/Nm³ (ren
            lutdrift, {prevAvg.count}{" "}
            {prevAvg.count === 1 ? "värde" : "värden"}).
          </p>
        )}
        <div className="mt-4">
          <p className="text-sm font-medium text-[var(--dim)]">
            Bästa trimningen
          </p>
          {stats.best ? (
            <p className="mt-1">
              {stats.best.entry.change}:{" "}
              <span className="font-mono tabular-nums">
                {fmtNum(stats.best.entry.nox_before)} →{" "}
                {fmtNum(effectiveNoxAfter(stats.best.entry) ?? 0)}
                {isAutoNoxAfter(stats.best.entry) ? " (auto)" : ""}{" "}
                {stats.best.entry.unit}
              </span>{" "}
              <span
                className="font-mono font-semibold tabular-nums"
                style={{ color: deltaColor(stats.best.pct) }}
              >
                ({fmtPct(stats.best.pct)})
              </span>
            </p>
          ) : (
            <p className="mt-1 text-sm text-[var(--dim)]">
              Ingen färdig trimning i passet än — bästa trimningen visas
              när ett eftervärde finns, ifyllt eller automatiskt hämtat
              från vanlig loggning.
            </p>
          )}
        </div>
        <div className="mt-4">
          <p className="text-sm font-medium text-[var(--dim)]">
            CO-toppar i passet
          </p>
          {stats.coMax.some((v) => v != null) ? (
            <ul className="mt-1 space-y-0.5 font-mono text-sm tabular-nums">
              {stats.coMax.map(
                (v, i) =>
                  v != null && (
                    <li key={coNames[i]}>
                      <span className="font-sans font-medium">
                        Elfilter {coNames[i]}:
                      </span>{" "}
                      <span
                        className={
                          isHighCoValue(v)
                            ? "font-bold text-[var(--bad)]"
                            : undefined
                        }
                      >
                        högst {fmtNum(v)} ppm
                      </span>
                      {isHighCoValue(v) && (
                        <span className="font-sans font-semibold text-[var(--bad)]">
                          {" — över 2 500!"}
                        </span>
                      )}
                    </li>
                  ),
              )}
            </ul>
          ) : (
            <p className="mt-1 text-sm text-[var(--dim)]">
              Inga CO-värden loggade i passet.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

// --- Chattloggning ----------------------------------------------------
// The chat bubble: log a NOx reading by writing it the way he writes
// it in the chat with Noor — "NOx 190 jag kör" or "NOx 190 op2 kör".
// The reading is saved through the ordinary addReading action (unit
// mg/Nm³ unless he writes ppm; "olja" in the message marks
// stödeldning), so it lands in the curve, the lists and Skifttoppen
// exactly like a reading from the form or the hourly quick-log.
//
// The two halves may arrive in separate messages, as they do in the
// real chat ("NOx 164" … "Op kör"): whichever half is missing, the
// chat asks for it — with tappable "Jag kör" / "Op2 kör" replies
// when the value is known — and never guesses who runs the boiler.
// A message it cannot read gets the example back, nothing is logged.
//
// After the "Loggat: NOx …, …, HH:MM." reply the chat deletes
// itself: a few seconds later the messages are cleared and the panel
// closes, ready empty for the next log. The chat text itself is
// never stored anywhere — only the logged reading is. Right after a
// log, a "Ta bort senaste loggningen" button sits under the reply
// (and the panel stays open a little longer) so a test value or a
// misheard number can be taken back on the spot; the same removal
// is also on the "Senaste" row at the top of Logg & Kurva.
//
// The microphone button beside the input listens with the browser's
// speech recognition (sv-SE) and sends the transcript through the
// exact same sendText path as typed text, so "NOx 187 jag kör" said
// out loud logs just like writing it. No audio is recorded or
// stored by the app. Where speech recognition is missing or the
// microphone permission is denied, the panel says so plainly and
// the typed path remains.

type ChatMessage = { id: number; from: "me" | "app"; text: string };

// What the chat has understood so far when a log arrives in pieces.
type ChatPending = {
  noxValue: number | null;
  operator: Operator | null;
  unit: "mg/Nm³" | "ppm";
  oilActive: boolean;
};

type ChatParse = {
  noxValue: number | null;
  operator: Operator | null;
  // Both "jag" and "op2" (or start) in one message — ask, don't guess.
  ambiguousOperator: boolean;
  unit: "mg/Nm³" | "ppm" | null;
  // Null when oil is not mentioned at all, so a pending "olja" from
  // an earlier message is not silently dropped by the next one.
  oilActive: boolean | null;
};

function parseChatLog(text: string): ChatParse {
  const lower = text.toLowerCase();
  // Negations flip the operator: "inte jag som kör" is Op2, and
  // "inte op2" is himself — never read the bare "jag"/"op2" in them.
  const negatesMe =
    /\b(inte|ej)\s+jag\b/.test(lower) || /\bjag\s+kör\s+inte\b/.test(lower);
  const negatesOther =
    /\b(inte|ej)\s+(op\s?2|op|kollegan)\b/.test(lower) ||
    /\b(op\s?2|op|kollegan)\s+kör\s+inte\b/.test(lower);
  const saysMe = (/\bjag\b/.test(lower) && !negatesMe) || negatesOther;
  const saysOther =
    ((/\bop\s?2\b/.test(lower) ||
      /\bop\b/.test(lower) ||
      /\boperatör\s?2\b/.test(lower) ||
      /\bkollegan\b/.test(lower)) &&
      !negatesOther) ||
    negatesMe;
  const saysStart = /\bpass-?start\b/.test(lower) || /\bstart\b/.test(lower);
  const operatorSignals = [saysMe, saysOther, saysStart].filter(
    Boolean,
  ).length;
  const operator: Operator | null =
    operatorSignals !== 1
      ? null
      : saysMe
        ? "me"
        : saysOther
          ? "other"
          : "start";

  // The "2" in Op2 is not a NOx value — strip it before looking for
  // the number. A number right after "nox" wins over any other.
  const withoutOp2 = lower
    .replace(/\bop\s?2\b/g, " ")
    .replace(/\boperatör\s?2\b/g, " ");
  const numberMatch =
    withoutOp2.match(/nox\D*?(\d+(?:[.,]\d+)?)/) ??
    withoutOp2.match(/(\d+(?:[.,]\d+)?)/);
  const rawNumber = numberMatch?.[1];
  const noxValue =
    rawNumber != null ? Number(rawNumber.replace(",", ".")) : null;

  const oilActive = /\b(utan|ingen|inte|ej)\s+olja\b/.test(lower)
    ? false
    : /\bolja\b|\bstödeldning\b|\boljeeldning\b/.test(lower)
      ? true
      : null;

  return {
    noxValue:
      noxValue != null && Number.isFinite(noxValue) ? noxValue : null,
    operator,
    ambiguousOperator: operatorSignals > 1,
    unit: /\bppm\b/.test(lower) ? "ppm" : null,
    oilActive,
  };
}

const CHAT_CLEAR_MS = 3500;
// After a log the panel stays open longer, so there is time to read
// the "Loggat" reply and tap "Ta bort senaste loggningen" if the
// value was a test or the microphone misheard.
const CHAT_CLEAR_AFTER_LOG_MS = 7000;

// Minimal shape of the browser's speech recognition (the standard
// SpeechRecognition or Chrome's webkitSpeechRecognition) — typed
// locally since it is not in the DOM lib everywhere.
type SpeechRecognitionAlternativeLike = { transcript: string };
type SpeechRecognitionResultLike = {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike | undefined;
};
type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike | undefined;
  };
};
type SpeechRecognitionErrorEventLike = { error: string };
type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
};
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function speechRecognitionCtor(): SpeechRecognitionCtor | null {
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

// Spoken Swedish comes back in shapes the typed parser does not
// expect — "op två" for Op2, "noxen" for NOx. Normalise those, then
// the ordinary parseChatLog does the rest.
function normalizeVoiceText(text: string): string {
  return text
    .replace(/\boperatör\s+(två|2)\b/gi, "op2")
    .replace(/\bop\s+(två|2)\b/gi, "op2")
    .replace(/\bnoxen\b/gi, "nox")
    .trim();
}


function ChatLogBubble({
  onLoggedNox,
}: {
  // Called with each successfully chat-logged NOx value, so the
  // app can celebrate (and count) a green result.
  onLoggedNox: (value: number, unit: string | undefined) => void;
}) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState<ChatPending | null>(null);
  const nextIdRef = useRef(1);
  // The reading just logged through this chat, while it can still be
  // taken back with the "Ta bort senaste loggningen" button.
  const [lastLogged, setLastLogged] = useState<{
    id: number;
    label: string;
  } | null>(null);
  const [listening, setListening] = useState(false);
  const [voiceInterim, setVoiceInterim] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesRef = useRef<HTMLDivElement>(null);
  const clearTimerRef = useRef<number | null>(null);

  function pushMessage(from: ChatMessage["from"], text: string) {
    const id = nextIdRef.current++;
    setMessages((prev) => [...prev, { id, from, text }]);
  }

  function cancelClear() {
    if (clearTimerRef.current != null) {
      window.clearTimeout(clearTimerRef.current);
      clearTimerRef.current = null;
    }
  }

  // After the "Loggat" reply the chat deletes itself and closes.
  function scheduleClear(ms: number = CHAT_CLEAR_MS) {
    cancelClear();
    clearTimerRef.current = window.setTimeout(() => {
      clearTimerRef.current = null;
      setMessages([]);
      setPending(null);
      setLastLogged(null);
      setInput("");
      setOpen(false);
    }, ms);
  }

  useEffect(() => cancelClear, []);

  useEffect(
    () => () => {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    },
    [],
  );

  useEffect(() => {
    if (!open) {
      recognitionRef.current?.abort();
      setListening(false);
      setVoiceInterim("");
    }
  }, [open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const box = messagesRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages, open]);

  const logReading = useMutation({
    mutationFn: (body: Parameters<typeof api.addReading>[0]) =>
      api.addReading(body),
    onSuccess: (data, body) => {
      setPending(null);
      const label = `NOx ${fmtNum(body.noxValue)} ${body.unit ?? "mg/Nm³"}, ${operatorLabel(body.operator)}${body.oilActive ? ", stödeldning olja" : ""}, ${fmtTime(new Date(body.occurredAt))}`;
      setLastLogged({ id: data.id, label });
      pushMessage("app", `Loggat: ${label}.`);
      onLoggedNox(body.noxValue, body.unit);
      scheduleClear(CHAT_CLEAR_AFTER_LOG_MS);
    },
    onError: () => {
      // The understood log stays pending, so writing anything again
      // (or the same line once more) retries it.
      pushMessage(
        "app",
        "Det gick inte att logga. Skriv samma rad igen, så försöker jag på nytt.",
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["trim-entries"] });
      queryClient.invalidateQueries({ queryKey: ["nox-readings"] });
      queryClient.invalidateQueries({ queryKey: ["shifts"] });
    },
  });

  // Take back the reading just logged here — a test value, a
  // misheard number. Deletes exactly that reading, nothing else.
  const removeLastLogged = useMutation({
    mutationFn: (target: { id: number; label: string }) =>
      api.deleteReading({ id: target.id }),
    onSuccess: (_data, target) => {
      setLastLogged(null);
      pushMessage(
        "app",
        `Borttagen: ${target.label}. Loggen är som innan.`,
      );
      scheduleClear();
    },
    onError: () => {
      // The button stays, so he can try again; the panel stays open.
      cancelClear();
      pushMessage(
        "app",
        "Det gick inte att ta bort loggningen. Tryck på knappen igen, så försöker jag på nytt.",
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["trim-entries"] });
      queryClient.invalidateQueries({ queryKey: ["nox-readings"] });
      queryClient.invalidateQueries({ queryKey: ["shifts"] });
    },
  });

  function sendText(rawText: string) {
    const text = rawText.trim();
    if (!text || logReading.isPending) return;
    cancelClear();
    // A new message starts a new log — the undo button for the
    // previous one goes away (the Senaste row can still remove it).
    setLastLogged(null);
    pushMessage("me", text);
    setInput("");

    // A plain "Tack!" gets a plain answer, like in the real chat —
    // unless a half-finished log is waiting for its other half.
    if (
      pending == null &&
      /^(tack|tackar|tack så mycket)[.!]*$/i.test(text)
    ) {
      pushMessage("app", "Varsågod!");
      scheduleClear();
      return;
    }

    const parsed = parseChatLog(text);
    const merged: ChatPending = {
      noxValue: parsed.noxValue ?? pending?.noxValue ?? null,
      operator: parsed.operator ?? pending?.operator ?? null,
      unit: parsed.unit ?? pending?.unit ?? "mg/Nm³",
      oilActive: parsed.oilActive ?? pending?.oilActive ?? false,
    };

    if (parsed.ambiguousOperator) {
      setPending({ ...merged, operator: null });
      pushMessage("app", "Vem kör — du eller Op2?");
      return;
    }
    if (merged.noxValue != null && merged.operator != null) {
      if (merged.noxValue <= 0 || merged.noxValue > 10000) {
        setPending({ ...merged, noxValue: null });
        pushMessage(
          "app",
          `NOx ${fmtNum(merged.noxValue)} går inte att logga — kolla värdet och skriv det igen.`,
        );
        return;
      }
      setPending(merged);
      logReading.mutate({
        occurredAt: new Date().toISOString(),
        noxValue: merged.noxValue,
        unit: merged.unit,
        operator: merged.operator,
        oilActive: merged.oilActive,
      });
      return;
    }
    if (merged.noxValue != null) {
      setPending(merged);
      pushMessage(
        "app",
        `NOx ${fmtNum(merged.noxValue)} — vem kör? Skriv "jag kör" eller "op2 kör".`,
      );
      return;
    }
    if (merged.operator != null) {
      setPending(merged);
      pushMessage(
        "app",
        `${operatorLabel(merged.operator)} — vad är NOx? Skriv bara siffran, t.ex. 190.`,
      );
      return;
    }
    pushMessage(
      "app",
      'Skriv t.ex. "NOx 190 jag kör" eller "NOx 190 op2 kör", så loggar jag det.',
    );
  }

  function submitChat(event: FormEvent) {
    event.preventDefault();
    sendText(input);
  }

  // Microphone: listen once (sv-SE), then send what was heard
  // through sendText exactly like typed text. Nothing is recorded
  // or stored — only the transcript is used, and only to log.
  function toggleListening() {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const Ctor = speechRecognitionCtor();
    if (!Ctor) {
      setVoiceError(
        "Taligenkänning stöds inte i den här webbläsaren/appen, så mikrofonen går inte att använda här. Skriv värdet i stället, t.ex. NOx 187 jag kör.",
      );
      return;
    }
    setVoiceError("");
    setVoiceInterim("");
    cancelClear();
    const recognition = new Ctor();
    recognition.lang = "sv-SE";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 3;
    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (!result) continue;
        if (!result.isFinal) {
          interim += result[0]?.transcript ?? "";
          continue;
        }
        // Prefer the alternative the parser understands best (a
        // value and who runs), else the recogniser's first guess.
        const alternatives: string[] = [];
        for (let a = 0; a < result.length; a++) {
          const transcript = result[a]?.transcript;
          if (transcript) alternatives.push(normalizeVoiceText(transcript));
        }
        const chosen =
          alternatives.find((alt) => {
            const parsed = parseChatLog(alt);
            return parsed.noxValue != null && parsed.operator != null;
          }) ??
          alternatives.find((alt) => parseChatLog(alt).noxValue != null) ??
          alternatives[0];
        setVoiceInterim("");
        if (chosen) sendText(chosen);
      }
      if (interim) setVoiceInterim(normalizeVoiceText(interim));
    };
    recognition.onerror = (event) => {
      setListening(false);
      setVoiceInterim("");
      if (event.error === "aborted") return;
      setVoiceError(
        event.error === "not-allowed" ||
          event.error === "service-not-allowed"
          ? "Appen fick inte tillgång till mikrofonen. Tillåt mikrofon för Muse i telefonens inställningar (Appar → Muse → Behörigheter → Mikrofon) och försök igen — eller skriv värdet i stället, t.ex. NOx 187 jag kör."
          : event.error === "no-speech"
            ? "Jag hörde inget. Tryck på mikrofonen och säg t.ex. NOx 187 jag kör — eller skriv värdet i stället."
            : event.error === "audio-capture"
              ? "Ingen mikrofon hittades på enheten. Skriv värdet i stället, t.ex. NOx 187 jag kör."
              : "Taligenkänningen fungerade inte just nu. Försök igen, eller skriv värdet i stället, t.ex. NOx 187 jag kör.",
      );
    };
    recognition.onend = () => {
      setListening(false);
      setVoiceInterim("");
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
      }
    };
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch {
      setListening(false);
      recognitionRef.current = null;
      setVoiceError(
        "Mikrofonen gick inte att starta. Försök igen, eller skriv värdet i stället, t.ex. NOx 187 jag kör.",
      );
    }
  }

  const awaitingOperator =
    pending != null && pending.noxValue != null && pending.operator == null;

  return (
    <div className="fixed right-3 bottom-safe-offset-20 z-50 flex flex-col items-end gap-3">
      {open && (
        <section
          aria-label="Chattloggning"
          className="w-[min(24rem,calc(100vw-1.5rem))] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] shadow-[0_8px_30px_rgba(0,0,0,0.25)]"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] px-3 py-2">
            <h2 className="text-sm font-semibold">Logga med chatt</h2>
            <button
              type="button"
              aria-label="Stäng chattloggning"
              onClick={() => setOpen(false)}
              className="rounded-full px-2 py-1 text-sm font-semibold text-[var(--dim)]"
            >
              Stäng
            </button>
          </div>
          <div
            ref={messagesRef}
            aria-live="polite"
            className="max-h-[45vh] space-y-2 overflow-y-auto px-3 py-3"
          >
            {messages.length === 0 && (
              <p className="text-sm text-[var(--dim)]">
                Skriv som i chatten, t.ex.{" "}
                <span className="font-medium text-[var(--text)]">
                  NOx 190 jag kör
                </span>{" "}
                eller{" "}
                <span className="font-medium text-[var(--text)]">
                  NOx 190 op2 kör
                </span>
                , så loggas det direkt. Eller tryck på mikrofonen och
                säg det — inget ljud sparas. Efteråt raderas chatten.
              </p>
            )}
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.from === "me" ? "justify-end" : "justify-start"}`}
              >
                <p
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-base ${
                    message.from === "me"
                      ? "rounded-br-sm bg-[var(--accent)] text-[var(--on-accent)]"
                      : "rounded-bl-sm bg-[var(--bg)] text-[var(--text)]"
                  }`}
                >
                  {message.text}
                </p>
              </div>
            ))}
            {logReading.isPending && (
              <div className="flex justify-start">
                <p className="rounded-2xl rounded-bl-sm bg-[var(--bg)] px-3 py-2 text-base text-[var(--dim)]">
                  Loggar…
                </p>
              </div>
            )}
            {awaitingOperator && !logReading.isPending && (
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => sendText("Jag kör")}
                  className="rounded-full border border-[var(--accent)] px-3 py-2 text-sm font-semibold text-[var(--accent)]"
                >
                  Jag kör
                </button>
                <button
                  type="button"
                  onClick={() => sendText("Op2 kör")}
                  className="rounded-full border border-[var(--accent)] px-3 py-2 text-sm font-semibold text-[var(--accent)]"
                >
                  Op2 kör
                </button>
              </div>
            )}
            {lastLogged && !logReading.isPending && (
              <div className="flex pt-1">
                <button
                  type="button"
                  onClick={() => {
                    cancelClear();
                    removeLastLogged.mutate(lastLogged);
                  }}
                  disabled={removeLastLogged.isPending}
                  className="rounded-full border border-[var(--warn)] px-3 py-2 text-sm font-semibold text-[var(--warn)] disabled:opacity-50"
                >
                  {removeLastLogged.isPending
                    ? "Tar bort…"
                    : "Ta bort senaste loggningen"}
                </button>
              </div>
            )}
          </div>
          {listening && (
            <p
              aria-live="polite"
              className="border-t border-[var(--border)] px-3 pt-2 text-sm font-medium text-[var(--warn)]"
            >
              Lyssnar… säg t.ex. ”NOx 187 jag kör”
              {voiceInterim ? ` — hörde: ”${voiceInterim}”` : ""}
            </p>
          )}
          {voiceError && !listening && (
            <p
              role="alert"
              className="border-t border-[var(--border)] px-3 pt-2 text-sm font-medium text-[var(--warn)]"
            >
              {voiceError}
            </p>
          )}
          <form
            onSubmit={submitChat}
            className="flex gap-2 border-t border-[var(--border)] px-3 py-2"
          >
            <label className="sr-only" htmlFor="chat-log-input">
              Skriv NOx och vem som kör
            </label>
            <input
              id="chat-log-input"
              ref={inputRef}
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="NOx 190 jag kör"
              autoComplete="off"
              enterKeyHint="send"
              disabled={logReading.isPending}
              className="min-w-0 flex-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-base text-[var(--text)] disabled:opacity-50"
            />
            <button
              type="button"
              onClick={toggleListening}
              disabled={logReading.isPending}
              aria-pressed={listening}
              aria-label={
                listening
                  ? "Lyssnar — tryck för att stoppa mikrofonen"
                  : "Säg NOx-värdet med mikrofonen"
              }
              className={`shrink-0 rounded-full border px-3 py-2 text-base font-semibold disabled:opacity-50 ${
                listening
                  ? "border-[var(--warn)] bg-[var(--warn)] text-white"
                  : "border-[var(--border)] text-[var(--text)]"
              }`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="22" />
              </svg>
            </button>
            <button
              type="submit"
              disabled={logReading.isPending || input.trim() === ""}
              className="rounded-full bg-[var(--accent)] px-4 py-2 text-base font-semibold text-[var(--on-accent)] disabled:opacity-50"
            >
              Skicka
            </button>
          </form>
        </section>
      )}
      <button
        type="button"
        aria-label={open ? "Stäng chattloggning" : "Öppna chattloggning"}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-3 text-base font-semibold text-[var(--on-accent)] shadow-[0_6px_20px_rgba(0,0,0,0.30)]"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
        {open ? "Stäng" : "Logga NOx"}
      </button>
    </div>
  );
}

export function App() {
  const queryClient = useQueryClient();
  // Fetched at the actions' maximum limits so "All historik" in the
  // lists reaches as far back as the log goes; the lists themselves
  // show only the chosen period (latest week by default).
  const entriesQuery = useQuery({
    queryKey: ["trim-entries"],
    queryFn: () => api.listEntries({ limit: 500 }),
  });
  const readingsQuery = useQuery({
    queryKey: ["nox-readings"],
    queryFn: () => api.listReadings({ limit: 1000 }),
  });
  const shiftsQuery = useQuery({
    queryKey: ["shifts"],
    queryFn: () => api.listShifts({ limit: 200 }),
  });
  const settingsQuery = useQuery({
    queryKey: ["settings"],
    queryFn: () => api.getSettings({}),
  });
  // Five tabs with a fixed bottom menu (thumb reach on mobile):
  // "logg" = Logg & Kurva (start), "miljo" = Skifttoppen (miljöförtjänst + Skifttoppen)
  // (with Inställningar at the bottom), "drift" = Driftnotis,
  // "brytlas" = Bryt & lås (the lockout overview aid) and
  // "quiz" = Pann-quiz, the kravlöst time-killer game.
  const [activeTab, setActiveTab] = useState<
    "logg" | "miljo" | "drift" | "brytlas" | "quiz"
  >("logg");
  // Screen wake lock: auto-on every time the Bryt & lås tab is
  // opened (a manual switch-off lasts only until he leaves the
  // tab), toggled by hand from the sun button in the header —
  // see useScreenWakeLock.
  const wakeLock = useScreenWakeLock(activeTab === "brytlas");
  function selectTab(tab: "logg" | "miljo" | "drift" | "brytlas" | "quiz") {
    setActiveTab(tab);
    try {
      window.scrollTo({ top: 0, behavior: "auto" });
    } catch {
      // Scrolling is a nicety only; the tab switch itself matters.
    }
  }
  // Active drift notices, for the badge on the Driftnotis tab
  // button in the bottom menu. The list only ever holds active
  // notices — marking one "Återställd" deletes it completely.
  // Same query key as DriftNoticesSection, so this shares its
  // fetch and cache.
  const driftBadgeQuery = useQuery({
    queryKey: ["drift-notices"],
    queryFn: () => api.listDriftNotices({ limit: 200 }),
  });
  const activeDriftCount = driftBadgeQuery.data?.notices.length ?? 0;
  // Bryt & lås sheets, for the badge on its tab button — same query
  // key as BrytLasSection, so this shares its fetch and cache.
  const lockoutBadgeQuery = useQuery({
    queryKey: ["lockout-sheets"],
    queryFn: () => api.listLockoutSheets({ limit: 100 }),
  });
  const activeLockoutCount = lockoutBadgeQuery.data?.sheets.length ?? 0;
  // Which drift notices the operator has acknowledged with
  // "OK (läst)". Stored locally in localStorage only — acknowledging
  // a notice never changes the notice itself: it stays active in the
  // list until it is marked "Återställd". While at least one active
  // notice is still unread, the Driftnotis tab button in the bottom
  // menu lights up green; a new notice lights it again.
  const [driftReadIds, setDriftReadIds] = useState<number[]>(() => {
    try {
      const raw = window.localStorage.getItem("nox-drift-read-ids");
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed)
        ? parsed.filter((v): v is number => typeof v === "number")
        : [];
    } catch {
      return [];
    }
  });
  function markDriftRead(id: number) {
    setDriftReadIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        window.localStorage.setItem(
          "nox-drift-read-ids",
          JSON.stringify(next),
        );
      } catch {
        // Storage can be unavailable; the read mark still holds
        // for this session.
      }
      return next;
    });
  }
  const unreadDriftCount =
    driftBadgeQuery.data?.notices.filter(
      (n) => !driftReadIds.includes(n.id),
    ).length ?? 0;
  const hasUnreadDrift = unreadDriftCount > 0;
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["trim-entries"] });
    queryClient.invalidateQueries({ queryKey: ["nox-readings"] });
    queryClient.invalidateQueries({ queryKey: ["shifts"] });
  };

  // A once-a-minute clock tick, so the "NOx efter" reminder appears
  // when a pending trim passes its ~50 minutes — and the hourly
  // logging reminder when its hour is up — even while the app just
  // sits open in the control room.
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  // The operator's own choice for the hourly pling's sound:
  // "Tim-pling: På / Av", switchable in Inställningar and in the
  // reminder box. Kept in localStorage on this phone, like the
  // snooze — it is this phone's sound, not log data. On until he
  // turns it off. Off silences only the sound; the reminder box
  // still shows, and the pass gate below is unchanged: no active
  // pass, no pling, whatever the switch says.
  const [hourlyPlingEnabled, setHourlyPlingEnabled] = useState<boolean>(
    () => {
      try {
        return window.localStorage.getItem("nox-hourly-pling") !== "0";
      } catch {
        return true;
      }
    },
  );
  const hourlyPlingEnabledRef = useRef(hourlyPlingEnabled);
  function setPlingEnabled(enabled: boolean) {
    setHourlyPlingEnabled(enabled);
    hourlyPlingEnabledRef.current = enabled;
    try {
      window.localStorage.setItem("nox-hourly-pling", enabled ? "1" : "0");
    } catch {
      // Storage can be unavailable; the choice still holds this session.
    }
  }

  // Sound unlock for the reminder pling: the browser only allows
  // audio after a user gesture, so the first tap or keypress anywhere
  // in the app creates/resumes the audio context. From then on the
  // hourly reminder can pling while the app sits open. If the
  // reminder box was already up before the first tap, the unlocking
  // tap also delivers the pling that could not sound earlier — the
  // refs below are shared with the pling effect further down. A
  // switched-off pling is never delivered, unlocking tap or not.
  const hourlyPlingedRef = useRef(false);
  const hourlyVisibleRef = useRef(false);
  useEffect(() => {
    const unlock = () => {
      const ctx = ensurePlingContext();
      if (!ctx) return;
      const tryPling = () => {
        if (
          hourlyPlingEnabledRef.current &&
          hourlyVisibleRef.current &&
          !hourlyPlingedRef.current
        ) {
          if (playPling()) hourlyPlingedRef.current = true;
        }
      };
      if (ctx.state === "running") tryPling();
      else void ctx.resume().then(tryPling).catch(() => {});
    };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

   const myColor = settingsQuery.data?.my_color ?? "#3b82f6";

  // later. Null until he picks one — the curve then uses the default
  // blue. Op2 is always white and has no setting.

  const [colorError, setColorError] = useState("");
  const saveColor = useMutation({
    mutationFn: (hex: string) =>
      api.setMyColor({
        color: hex as Parameters<typeof api.setMyColor>[0]["color"],
      }),
    onSuccess: () => setColorError(""),
    onError: () => setColorError("Det gick inte att spara färgen. Försök igen."),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["settings"] }),
  });

   const myTeam = settingsQuery.data?.shift_team ?? null;


  // first use like the colour and changeable later. Null until he
  // picks one. New passes are prefilled with it in the pass-start
  // form; each pass keeps the team it was logged with.
 
  const [teamError, setTeamError] = useState("");
  const saveTeam = useMutation({
    mutationFn: (team: ShiftTeam) => api.setShiftTeam({ team }),
    onSuccess: () => setTeamError(""),
    onError: () =>
      setTeamError("Det gick inte att spara skiftlaget. Försök igen."),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["settings"] }),
  });

  // The mill's NOx target in mg/Nm³ — the red line on the curve.
  // 160 until he sets his own, in the "Kom igång" box, by tapping
  // "Mål …" in the curve legend, or in Inställningar.
  const targetNox = settingsQuery.data?.target_nox ?? DEFAULT_NOX_TARGET;

  // Green-result celebration + counter: every newly logged NOx
  // value on or under the target rains four-leaf clovers and adds
  // one to the saved "Gröna loggningar" count in the Aktuell NOx
  // KPI card. Called from each log path's onSuccess — trim entry
  // (its after-value, or the before-value while after is still
  // pending), NOx efter filled in later, reading form, hourly
  // quick-log, pass-start value and chat log — never from editing
  // an old log, so each green log counts exactly once. The rain
  // plays at once; the counter saves in the background.
  const recordGreenLog = useMutation({
    mutationFn: () => api.recordGreenLog({}),
    onSuccess: (data) => {
      queryClient.setQueryData(
        ["settings"],
        (old: ApiResponse<typeof api, "getSettings"> | undefined) =>
          old ? { ...old, green_log_count: data.count } : old,
      );
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["settings"] }),
  });
  function noteLoggedNox(
    value: number | null | undefined,
    unit: string | null | undefined,
  ) {
    if (!isGreenNox(value, unit, targetNox)) return;
    celebrate("clover");
    recordGreenLog.mutate();
  }

  // "Fotoförbud-läge" — the safety switch in Inställningar, on by
  // default. While it is on, every camera button and image-upload
  // field in the app is hidden (pure text mode). It counts as on
  // until the saved settings say otherwise, so no camera function
  // can flash up while the settings are still loading.
  const photoBanMode = settingsQuery.data?.photo_ban_mode ?? true;
  const [photoBanError, setPhotoBanError] = useState("");
  const savePhotoBanMode = useMutation({
    mutationFn: (enabled: boolean) => api.setPhotoBanMode({ enabled }),
    onSuccess: () => setPhotoBanError(""),
    onError: () =>
      setPhotoBanError(
        "Det gick inte att spara fotoförbud-läget. Försök igen.",
      ),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["settings"] }),
  });

  // Whether the latest trim's detail block (what was changed, the
  // context, the elfilter values) is folded away behind its info
  // button. The preference is kept per entry and in localStorage, so a
  // folded block stays folded — also across app restarts — until the
  // operator opens it again; a newly logged trim is a new latest entry
  // and always starts unfolded (see latestInfoOpen below).
  const [latestInfoPref, setLatestInfoPref] = useState<{
    id: number;
    open: boolean;
  } | null>(() => {
    try {
      const raw = window.localStorage.getItem("nox-latest-info");
      if (!raw) return null;
      const parsed = JSON.parse(raw) as {
        id?: unknown;
        open?: unknown;
      } | null;
      return parsed &&
        typeof parsed.id === "number" &&
        typeof parsed.open === "boolean"
        ? { id: parsed.id, open: parsed.open }
        : null;
    } catch {
      return null;
    }
  });

  // The two lists at the bottom of the page — "Avläsningar & pass"
  // and the trim "Logg" — are folded away behind their Info / Stäng
  // buttons and start folded, so the page stays clean; the operator
  // opens a list only when he wants to look back at it.
  const [readingsListOpen, setReadingsListOpen] = useState(false);
  const [logListOpen, setLogListOpen] = useState(false);
  // Each opened list shows the latest week as standard; older
  // history is fetched forward with the period buttons at the top
  // of the list. The choice is per list and starts over on the
  // latest week every time the app opens.
  const [readingsRange, setReadingsRange] = useState<CurveRange>("week");
  const [logRange, setLogRange] = useState<CurveRange>("week");

  // Inställningar (colour, shift team, miljöförtjänst settings and
  // clearing all logged data) lives at the bottom of the
  // "Skifttoppen" tab — see the tab rendering below.

  // The whole "Senaste trimning" box can be folded away behind its own
  // Info / Stäng button, like the lists below. It starts folded, like
  // the lists — the operator opens it when he wants to look at the
  // latest trim.
  const [latestTrimOpen, setLatestTrimOpen] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(blankForm);
  const [formError, setFormError] = useState("");
  const [listError, setListError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const save = useMutation({
    mutationFn: async (payload: {
      editingId: number | null;
      body: Parameters<typeof api.addEntry>[0];
    }) =>
      payload.editingId != null
        ? await api.updateEntry({ id: payload.editingId, ...payload.body })
        : await api.addEntry(payload.body),
    onSuccess: (_data, payload) => {
      setFormOpen(false);
      setEditingId(null);
      setForm(blankForm());
      setFormError("");
      // A new trim celebrates its result — the after-value, or the
      // before-value while the after-value is still pending.
      // Editing an old trim never celebrates or counts.
      if (payload.editingId == null) {
        noteLoggedNox(
          payload.body.noxAfter ?? payload.body.noxBefore,
          payload.body.unit,
        );
      }
    },
    onError: () => setFormError("Det gick inte att spara. Försök igen."),
    onSettled: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: number) => api.deleteEntry({ id }),
    onSuccess: () => setConfirmDeleteId(null),
    onError: () => setListError("Det gick inte att ta bort trimningen."),
    onSettled: invalidate,
  });

  // --- Fill in NOx after later ----------------------------------------
  // A trim is logged when it is made, but the boiler takes ~50 minutes
  // to show the result, so "NOx efter" is often still empty. Pending
  // entries get a small inline form in the log list: type the value,
  // tap save, and the entry is updated in place — everything else on
  // the entry is sent back unchanged.
  const [pendingAfter, setPendingAfter] = useState<Record<number, string>>({});
  const [pendingErrorId, setPendingErrorId] = useState<number | null>(null);
  const [pendingSaveErrorId, setPendingSaveErrorId] = useState<number | null>(
    null,
  );
  const [pendingSaveErrorDetail, setPendingSaveErrorDetail] = useState("");

  const fillAfter = useMutation({
    // Patch ONLY nox_after. Sending every field back unchanged meant
    // one stale or invalid field (operator, load, ...) could make the
    // whole update fail, and the error was shown as "skriv en siffra".
    mutationFn: async (payload: { entry: Entry; noxAfter: number }) =>
      await api.updateEntry({ id: payload.entry.id, noxAfter: payload.noxAfter }),
    onSuccess: (_data, payload) => {
      setPendingAfter((prev) => {
        const next = { ...prev };
        delete next[payload.entry.id];
        return next;
      });
      setPendingErrorId(null);
      setPendingSaveErrorId(null);
      setPendingSaveErrorDetail("");
      // The after-value arriving is a fresh green result when it
      // lands on or under the target.
      noteLoggedNox(payload.noxAfter, payload.entry.unit);
    },
    onError: (error, payload) => {
      // Show the real database error (code + message), never any
      // token or password, so a refused save can be diagnosed from
      // the screen instead of guessed at.
      const err = error as {
        code?: string;
        message?: string;
        details?: string;
        hint?: string;
      };
      const parts = [err?.code, err?.message, err?.details, err?.hint]
        .filter(Boolean)
        .join(" ");
      let detail = parts || String(error);
      if (
        err?.code === "PGRST116" ||
        /0 rows|no rows|JSON object requested/i.test(detail)
      ) {
        detail +=
          " — databasen uppdaterade ingen rad. Trimningen kan tillhöra ett annat konto, och databasen tillåter bara ändring av egna rader.";
      }
      setPendingSaveErrorDetail(detail);
      setPendingSaveErrorId(payload.entry.id);
    },
    onSettled: invalidate,
  });

  function submitPendingAfter(entry: Entry) {
    const raw = pendingAfter[entry.id] ?? "";
    const value = parseNum(raw);
    if (value == null) {
      setPendingSaveErrorId(null);
      setPendingSaveErrorDetail("");
      setPendingErrorId(entry.id);
      return;
    }
    setPendingErrorId(null);
    setPendingSaveErrorId(null);
    setPendingSaveErrorDetail("");
    fillAfter.mutate({ entry, noxAfter: value });
  }

  // --- Hourly logging reminder: quick-log and snooze ------------------
  // The reminder box at the top of the page carries its own minimal
  // log form — just the NOx value and who is running the boiler — so
  // the hourly log takes seconds. Unit and operator start from the
  // pass's own defaults (the latest log's unit, and whoever the rota
  // says is running now) until he picks otherwise in the box.
  const [quickNox, setQuickNox] = useState("");
  const [quickUnitChoice, setQuickUnitChoice] = useState<
    "mg/Nm³" | "ppm" | null
  >(null);
  const [quickOpChoice, setQuickOpChoice] = useState<"me" | "other" | null>(
    null,
  );
  const [quickError, setQuickError] = useState("");
  // "Senare" snoozes the reminder box and its pling. Kept in
  // localStorage so a snooze survives closing and reopening the app.
  const [hourlySnoozeUntil, setHourlySnoozeUntil] = useState<number>(() => {
    try {
      return Number(window.localStorage.getItem("nox-hourly-snooze")) || 0;
    } catch {
      return 0;
    }
  });

  function snoozeHourly() {
    const until = Date.now() + HOURLY_SNOOZE_MS;
    setHourlySnoozeUntil(until);
    try {
      window.localStorage.setItem("nox-hourly-snooze", String(until));
    } catch {
      // Storage can be unavailable; the snooze still holds this session.
    }
  }

  const quickLog = useMutation({
    mutationFn: (body: Parameters<typeof api.addReading>[0]) =>
      api.addReading(body),
    onSuccess: (_data, body) => {
      setQuickNox("");
      setQuickUnitChoice(null);
      setQuickOpChoice(null);
      setQuickError("");
      noteLoggedNox(body.noxValue, body.unit);
    },
    onError: () =>
      setQuickError("Det gick inte att spara avläsningen. Försök igen."),
    onSettled: invalidate,
  });

  // --- Curve readings and shifts -------------------------------------
  const readings = readingsQuery.data?.readings ?? [];
  const shifts = shiftsQuery.data?.shifts ?? [];

  const [readingFormOpen, setReadingFormOpen] = useState(false);
  const [editingReadingId, setEditingReadingId] = useState<number | null>(null);
  const [readingForm, setReadingForm] =
    useState<ReadingFormState>(blankReadingForm);
  const [readingError, setReadingError] = useState("");
  // Feedback under the "Hämta last och lut från senaste logg" button
  // in each form: which log the values came from, or that none exists.
  const [readingCopyNotice, setReadingCopyNotice] = useState("");
  const [entryCopyNotice, setEntryCopyNotice] = useState("");
  const [confirmDeleteReadingId, setConfirmDeleteReadingId] =
    useState<number | null>(null);

  const saveReading = useMutation({
    mutationFn: async (payload: {
      editingId: number | null;
      body: Parameters<typeof api.addReading>[0];
    }) =>
      payload.editingId != null
        ? await api.updateReading({ id: payload.editingId, ...payload.body })
        : await api.addReading(payload.body),
    onSuccess: (_data, payload) => {
      setReadingFormOpen(false);
      setEditingReadingId(null);
      setReadingError("");
      setPhotoNotice("");
      if (payload.editingId == null) {
        noteLoggedNox(payload.body.noxValue, payload.body.unit);
      }
    },
    onError: () => setReadingError("Det gick inte att spara. Försök igen."),
    onSettled: invalidate,
  });

  const removeReading = useMutation({
    mutationFn: (id: number) => api.deleteReading({ id }),
    onSuccess: () => setConfirmDeleteReadingId(null),
    onError: () => setListError("Det gick inte att ta bort avläsningen."),
    onSettled: invalidate,
  });

  const [shiftFormOpen, setShiftFormOpen] = useState(false);
  const [shiftForm, setShiftForm] = useState({
    when: localInputValue(new Date()),
    firstOperator: "other" as "me" | "other",
    team: null as ShiftTeam | null,
    startNox: "",
    unit: "mg/Nm³" as "mg/Nm³" | "ppm",
    note: "",
  });
  const [shiftError, setShiftError] = useState("");
  const [confirmDeleteShiftId, setConfirmDeleteShiftId] =
    useState<number | null>(null);

  const saveShift = useMutation({
    mutationFn: (body: Parameters<typeof api.addShift>[0]) =>
      api.addShift(body),
    onSuccess: (_data, body) => {
      setShiftFormOpen(false);
      setShiftError("");
      noteLoggedNox(body.startNox, body.unit);
    },
    onError: () => setShiftError("Det gick inte att spara. Försök igen."),
    onSettled: invalidate,
  });

  const removeShift = useMutation({
    mutationFn: (id: number) => api.deleteShift({ id }),
    onSuccess: () => setConfirmDeleteShiftId(null),
    onError: () => setListError("Det gick inte att ta bort passet."),
    onSettled: invalidate,
  });


  // --- Extra-pass-förslag ----------------------------------------------
  // När inget pass är startat som täcker nu föreslår appen att starta
  // ett: ordinarie pass för eget lag om rotationen säger att laget
  // jobbar nu, annars ett extra pass där operatören väljer vilket lag
  // han kör för. Appen byter aldrig tyst — ett tryck bekräftar, och
  // användarens eget lag i inställningarna rörs inte. Avfärdas
  // förslaget tystnar det resten av passperioden (rota-fönstret).
  const [suggestionTeam, setSuggestionTeam] = useState<ShiftTeam | null>(
    null,
  );
  const [suggestionFirstOperator, setSuggestionFirstOperator] = useState<
    "me" | "other"
  >("me");
  const [suggestionError, setSuggestionError] = useState("");
  const [suggestionDismissedKey, setSuggestionDismissedKey] = useState<
    string | null
  >(() => {
    try {
      return window.localStorage.getItem("easyop-pass-forslag-avfardat");
    } catch {
      return null;
    }
  });

  const startSuggestedShift = useMutation({
    mutationFn: (body: Parameters<typeof api.addShift>[0]) =>
      api.addShift(body),
    onSuccess: () => setSuggestionError(""),
    onError: () =>
      setSuggestionError("Det gick inte att starta passet. Försök igen."),
    onSettled: invalidate,
  });

  const passSuggestion = useMemo(() => {
    if (!settingsQuery.isSuccess || !shiftsQuery.isSuccess) return null;
    if (!myTeam || !SHIFT_TEAMS.includes(myTeam as ShiftTeam)) return null;
    const now = new Date(nowMs);
    const activePass = shifts.some((shift) => {
      const timing = shiftTiming(shift.start_at);
      return timing.start.getTime() <= nowMs && nowMs < timing.end.getTime();
    });
    if (activePass) return null;
    const dismissKey = shiftTiming(now.toISOString()).start.toISOString();
    if (suggestionDismissedKey === dismissKey) return null;
    const ordinary = ordinaryPassAt(myTeam as ShiftTeam, now);
    return {
      kind: ordinary ? ("ordinary" as const) : ("extra" as const),
      ordinary,
      dismissKey,
    };
  }, [
    settingsQuery.isSuccess,
    shiftsQuery.isSuccess,
    myTeam,
    shifts,
    nowMs,
    suggestionDismissedKey,
  ]);

  function dismissPassSuggestion() {
    if (!passSuggestion) return;
    setSuggestionDismissedKey(passSuggestion.dismissKey);
    try {
      window.localStorage.setItem(
        "easyop-pass-forslag-avfardat",
        passSuggestion.dismissKey,
      );
    } catch {
      // localStorage kan vara blockerad; avfärdandet gäller ändå
      // så länge appen är öppen.
    }
  }

  function confirmPassSuggestion() {
    if (!passSuggestion) return;
    const team =
      passSuggestion.kind === "ordinary"
        ? (myTeam as ShiftTeam)
        : suggestionTeam;
    if (!team) {
      setSuggestionError("Välj vilket lag du kör för först.");
      return;
    }
    setSuggestionError("");
    startSuggestedShift.mutate({
      startAt: new Date().toISOString(),
      firstOperator: suggestionFirstOperator,
      shiftTeam: team,
      startNox: null,
      unit: "mg/Nm³",
      note: passSuggestion.kind === "extra" ? "Extra pass" : null,
    });
  }

  // --- Ta bort senaste loggningen ------------------------------------
  // One button on the "Senaste" row at the top removes the log he
  // entered last — reading or trim, whichever was saved most
  // recently (created_at, so a backfilled old value is still the
  // latest läggning). For a test value or a misheard microphone log,
  // without digging in the folded lists at the bottom. The
  // confirmation names exactly what goes; the confirm state carries
  // the target's kind+id, so a new log arriving while it is open
  // never leaves it pointing at the wrong entry.
  const [confirmDeleteLatestKey, setConfirmDeleteLatestKey] = useState<
    string | null
  >(null);
  const [latestDeleteError, setLatestDeleteError] = useState("");
  const [latestDeletedNotice, setLatestDeletedNotice] = useState("");

  useEffect(() => {
    if (!latestDeletedNotice) return;
    const id = window.setTimeout(() => setLatestDeletedNotice(""), 6000);
    return () => window.clearTimeout(id);
  }, [latestDeletedNotice]);

  const removeLatest = useMutation({
    mutationFn: async (target: {
      kind: "reading" | "entry";
      id: number;
      label: string;
    }) =>
      target.kind === "reading"
        ? await api.deleteReading({ id: target.id })
        : await api.deleteEntry({ id: target.id }),
    onSuccess: (_data, target) => {
      setConfirmDeleteLatestKey(null);
      setLatestDeleteError("");
      setLatestDeletedNotice(`Borttagen: ${target.label}.`);
    },
    onError: () =>
      setLatestDeleteError(
        "Det gick inte att ta bort senaste loggningen. Försök igen.",
      ),
    onSettled: invalidate,
  });

  // --- Log with a photo of the process screen -------------------------
  // The operator photographs the control-room screen; the photo is read
  // off on the server and the values land in the ordinary reading form,
  // prefilled, for him to check before anything is saved. The photo
  // itself is never stored. "Kör du själv?" is asked up front: Ja logs
  // the reading as his own (his colour on the curve), Nej as Op2 (white).
  const [photoOpen, setPhotoOpen] = useState(false);
  const [photoSelf, setPhotoSelf] = useState<boolean | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [photoNotice, setPhotoNotice] = useState("");
  const photoInputRef = useRef<HTMLInputElement>(null);

  const numText = (n: number | null): string =>
    n != null ? String(n).replace(".", ",") : "";

  const readPhoto = useMutation({
    mutationFn: (payload: { dataBase64: string; mimeType: "image/jpeg" | "image/png" }) =>
      api.readProcessPhoto(payload),
    onSuccess: (result) => {
      const noteParts: string[] = [];
      if (result.o2Setpoint != null) {
        noteParts.push(`O₂-börvärde ${numText(result.o2Setpoint)} %`);
      }
      if (result.note) noteParts.push(result.note);
      setEditingReadingId(null);
      setReadingForm({
        ...blankReadingForm(),
        value: numText(result.nox),
        unit: result.noxUnit ?? "mg/Nm³",
        operator: photoSelf ? "me" : "other",
        o2: numText(result.o2),
        loadPct: numText(result.loadPct),
        loadTsd: numText(result.loadTsd),
        espNorthO2: numText(result.espNorthO2),
        espNorthCo: numText(result.espNorthCo),
        espMidO2: numText(result.espMidO2),
        espMidCo: numText(result.espMidCo),
        espSouthO2: numText(result.espSouthO2),
        espSouthCo: numText(result.espSouthCo),
        liquorTsPct: numText(result.liquorTsPct),
        liquorTemp: numText(result.liquorTemp),
        oilActive: result.oilActive ?? false,
        note: noteParts.join(" · "),
      });
      setPhotoOpen(false);
      setReadingError("");
      setReadingCopyNotice("");
      setReadingFormOpen(true);
      // A filter that stands still (no green dots, fan at 0 %, dampers
      // closed) had its values dropped on the server — say so plainly
      // so the empty fields don't look like a misread.
      const stoppedNames: string[] = [];
      if (result.espNorthStopped) stoppedNames.push("Norr");
      if (result.espMidStopped) stoppedNames.push("Mitten");
      if (result.espSouthStopped) stoppedNames.push("Söder");
      const stoppedText = stoppedNames.length
        ? `${stoppedNames.map((n) => `Elfilter ${n} står stilla`).join(", ")} — stillastående filters CO- och O₂-värden är inte ifyllda. `
        : "";
      setPhotoNotice(
        stoppedText +
          (result.nox != null
            ? "Värdena från fotot är ifyllda nedan — kontrollera dem innan du sparar."
            : "NOx gick inte att läsa av på fotot, men formuläret är öppnat — kontrollera och fyll i det som saknas."),
      );
    },
    onError: (error) =>
      setPhotoError(
        error instanceof Error && error.message
          ? error.message
          : "Det gick inte att läsa av fotot. Försök igen, eller fyll i avläsningen manuellt.",
      ),
  });

  function closePhoto() {
    setPhotoOpen(false);
    setPhotoError("");
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(null);
  }

  // --- AI förslag -------------------------------------------------------
  // One tap on "AI förslag" opens the box, but the AI does not start
  // until the operator confirms he is the one responsible: the
  // suggestion is only an idea, and he decides whether to use it.
  // After confirming, the server builds a suggestion on the 3 latest
  // logs. Inside the box he can refine it with fresh photos of the
  // process screen — the first shows the elfilter/O₂ half, and a
  // second, optional one shows the other half with the air pressures
  // into the boiler (kPa). The second photo is never required: the AI
  // reads both when both are attached and works from one when only
  // one is. The photos are read on the server and never stored, just
  // like "Logga med foto". The result's orange important-info box
  // always asks how the air pressure into the boiler (kPa) is, as a
  // reminder to check it: high pressure can mean going out and
  // opening the dampers a bit so the air spreads wider, low pressure
  // can mean throttling them. No fixed high/low limits are shown —
  // he has not set any yet.
  type AiSuggestion = ApiResponse<typeof api, "getAiSuggestion">;
  const [aiOpen, setAiOpen] = useState(false);
  const [aiConfirmed, setAiConfirmed] = useState(false);
  const [aiResult, setAiResult] = useState<AiSuggestion | null>(null);
  const [aiError, setAiError] = useState("");
  const [aiPhotoPreview, setAiPhotoPreview] = useState<string | null>(null);
  const [aiPhoto2Preview, setAiPhoto2Preview] = useState<string | null>(null);
  const [aiPhotoBusy, setAiPhotoBusy] = useState(false);
  const aiPhotoInputRef = useRef<HTMLInputElement>(null);
  const aiPhoto2InputRef = useRef<HTMLInputElement>(null);
  // Which photo the in-app rear camera is open for, if any: the
  // "Logga med foto" process screen, or one of the two AI-förslag
  // photos. The file inputs remain only as the gallery fallback.
  const [cameraTarget, setCameraTarget] = useState<
    "log" | "ai" | "ai2" | null
  >(null);
  // The attached photos' payloads, kept so that adding the second
  // photo — and "Nytt förslag" — re-sends the ones already attached
  // instead of silently dropping them.
  const aiPhotoPayloadRef = useRef<{
    dataBase64: string;
    mimeType: "image/jpeg" | "image/png";
  } | null>(null);
  const aiPhoto2PayloadRef = useRef<{
    dataBase64: string;
    mimeType: "image/jpeg" | "image/png";
  } | null>(null);

  const getAiSuggestion = useMutation({
    mutationFn: (payload: {
      dataBase64?: string | null;
      mimeType?: "image/jpeg" | "image/png" | null;
      secondDataBase64?: string | null;
      secondMimeType?: "image/jpeg" | "image/png" | null;
    }) => api.getAiSuggestion(payload),
    onSuccess: (result) => {
      setAiResult(result);
      setAiError("");
    },
    onError: (error) =>
      setAiError(
        error instanceof Error && error.message
          ? error.message
          : "Det gick inte att ta fram ett AI-förslag just nu. Försök igen om en stund.",
      ),
  });

  // The request payload built from the photos attached right now —
  // either photo, both, or none. In fotoförbud-läge no photo is
  // ever sent, even one attached before the mode was turned on.
  function aiPayload() {
    if (photoBanMode) {
      return {
        dataBase64: null,
        mimeType: null,
        secondDataBase64: null,
        secondMimeType: null,
      };
    }
    return {
      dataBase64: aiPhotoPayloadRef.current?.dataBase64 ?? null,
      mimeType: aiPhotoPayloadRef.current?.mimeType ?? null,
      secondDataBase64: aiPhoto2PayloadRef.current?.dataBase64 ?? null,
      secondMimeType: aiPhoto2PayloadRef.current?.mimeType ?? null,
    };
  }

  function openAiSuggestion() {
    // Opening the box only shows the responsibility gate — the AI is
    // not asked for anything until the operator confirms.
    setAiOpen(true);
    setAiConfirmed(false);
    setAiResult(null);
    setAiError("");
  }

  function confirmAiResponsibility() {
    setAiConfirmed(true);
    setAiError("");
    if (
      (entriesQuery.data?.entries.length ?? 0) === 0 &&
      (readingsQuery.data?.readings.length ?? 0) === 0
    ) {
      setAiResult(null);
      setAiError(
        "Det finns inga loggar än att utgå från. Logga minst en trimning eller en avläsning först, så kan AI ge ett förslag.",
      );
      return;
    }
    getAiSuggestion.mutate(aiPayload());
  }

  function closeAiSuggestion() {
    setAiOpen(false);
    setAiConfirmed(false);
    setAiResult(null);
    setAiError("");
    if (aiPhotoPreview) URL.revokeObjectURL(aiPhotoPreview);
    setAiPhotoPreview(null);
    aiPhotoPayloadRef.current = null;
    if (aiPhoto2Preview) URL.revokeObjectURL(aiPhoto2Preview);
    setAiPhoto2Preview(null);
    aiPhoto2PayloadRef.current = null;
  }

  function onAiPhotoPicked(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void processAiPhoto(file);
  }

  async function processAiPhoto(file: File) {
    if (photoBanMode) return;
    setAiError("");
    setAiPhotoBusy(true);
    try {
      const payload = await preparePhoto(file);
      if (aiPhotoPreview) URL.revokeObjectURL(aiPhotoPreview);
      setAiPhotoPreview(payload.previewUrl);
      aiPhotoPayloadRef.current = {
        dataBase64: payload.dataBase64,
        mimeType: payload.mimeType,
      };
      getAiSuggestion.mutate(aiPayload());
    } catch (error) {
      setAiError(
        error instanceof Error && error.message
          ? error.message
          : "Det gick inte att använda fotot. Försök igen, eller be om ett förslag utan foto.",
      );
    } finally {
      setAiPhotoBusy(false);
    }
  }

  // The optional second photo: the other half of the process screen,
  // with the air pressures into the boiler (kPa). Picking it re-runs
  // the suggestion with both photos when the first one is attached
  // too — and with just this one when it is not.
  function onAiPhoto2Picked(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void processAiPhoto2(file);
  }

  async function processAiPhoto2(file: File) {
    if (photoBanMode) return;
    setAiError("");
    setAiPhotoBusy(true);
    try {
      const payload = await preparePhoto(file);
      if (aiPhoto2Preview) URL.revokeObjectURL(aiPhoto2Preview);
      setAiPhoto2Preview(payload.previewUrl);
      aiPhoto2PayloadRef.current = {
        dataBase64: payload.dataBase64,
        mimeType: payload.mimeType,
      };
      getAiSuggestion.mutate(aiPayload());
    } catch (error) {
      setAiError(
        error instanceof Error && error.message
          ? error.message
          : "Det gick inte att använda fotot. Försök igen, eller be om ett förslag utan foto.",
      );
    } finally {
      setAiPhotoBusy(false);
    }
  }

  function onPhotoPicked(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void processLogPhoto(file);
  }

  async function processLogPhoto(file: File) {
    if (photoBanMode) return;
    setPhotoError("");
    setPhotoBusy(true);
    try {
      const payload = await preparePhoto(file);
      if (photoPreview) URL.revokeObjectURL(photoPreview);
      setPhotoPreview(payload.previewUrl);
      readPhoto.mutate({
        dataBase64: payload.dataBase64,
        mimeType: payload.mimeType,
      });
    } catch (error) {
      setPhotoError(
        error instanceof Error && error.message
          ? error.message
          : "Det gick inte att använda fotot. Försök igen.",
      );
    } finally {
      setPhotoBusy(false);
    }
  }

  // Turning fotoförbud-läge on closes anything photographic that
  // happens to be open and drops attached photos, so the app is
  // in pure text mode at once — no camera overlay, no photo panel,
  // no previews left on screen.
  useEffect(() => {
    if (!photoBanMode) return;
    setCameraTarget(null);
    setPhotoOpen(false);
    setPhotoPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setAiPhotoPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    aiPhotoPayloadRef.current = null;
    setAiPhoto2Preview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    aiPhoto2PayloadRef.current = null;
  }, [photoBanMode]);

  function openNewReading() {
    setEditingReadingId(null);
    setReadingForm(blankReadingForm());
    setReadingError("");
    setPhotoNotice("");
    setReadingCopyNotice("");
    setReadingFormOpen(true);
  }

  function openEditReading(r: Reading) {
    setEditingReadingId(r.id);
    setReadingForm(readingFormFromReading(r));
    setReadingError("");
    setPhotoNotice("");
    setReadingCopyNotice("");
    setReadingFormOpen(true);
  }

  function submitReading(event: FormEvent) {
    event.preventDefault();
    const value = parseNum(readingForm.value);
    if (value == null) {
      setReadingError("Fyll i NOx-värdet med en siffra.");
      return;
    }
    const when = new Date(readingForm.when);
    if (Number.isNaN(when.getTime())) {
      setReadingError("Välj datum och tid för avläsningen.");
      return;
    }
    // The context fields are all optional: blank stays blank, anything
    // filled in must be a number.
    type ReadingNumbers = {
      o2: number | null;
      loadPct: number | null;
      loadTsd: number | null;
      espNorthO2: number | null;
      espNorthCo: number | null;
      espMidO2: number | null;
      espMidCo: number | null;
      espSouthO2: number | null;
      espSouthCo: number | null;
      liquorTsPct: number | null;
      liquorTemp: number | null;
    };
    const numFields: { key: keyof ReadingNumbers; raw: string; label: string }[] = [
      { key: "o2", raw: readingForm.o2, label: "O₂" },
      { key: "loadPct", raw: readingForm.loadPct, label: "Last i %" },
      { key: "loadTsd", raw: readingForm.loadTsd, label: "Last i ton TS/dygn" },
      { key: "espNorthO2", raw: readingForm.espNorthO2, label: "Elfilter Norr O₂" },
      { key: "espNorthCo", raw: readingForm.espNorthCo, label: "Elfilter Norr CO" },
      { key: "espMidO2", raw: readingForm.espMidO2, label: "Elfilter Mitten O₂" },
      { key: "espMidCo", raw: readingForm.espMidCo, label: "Elfilter Mitten CO" },
      { key: "espSouthO2", raw: readingForm.espSouthO2, label: "Elfilter Söder O₂" },
      { key: "espSouthCo", raw: readingForm.espSouthCo, label: "Elfilter Söder CO" },
      { key: "liquorTsPct", raw: readingForm.liquorTsPct, label: "TS-halten på luten" },
      { key: "liquorTemp", raw: readingForm.liquorTemp, label: "Luttemperaturen" },
    ];
    const numbers: ReadingNumbers = {
      o2: null,
      loadPct: null,
      loadTsd: null,
      espNorthO2: null,
      espNorthCo: null,
      espMidO2: null,
      espMidCo: null,
      espSouthO2: null,
      espSouthCo: null,
      liquorTsPct: null,
      liquorTemp: null,
    };
    for (const field of numFields) {
      if (field.raw.trim() === "") continue;
      const n = parseNum(field.raw);
      if (n == null) {
        setReadingError(
          `${field.label} ska vara en siffra, eller lämna fältet tomt.`,
        );
        return;
      }
      numbers[field.key] = n;
    }
    setReadingError("");
    saveReading.mutate({
      editingId: editingReadingId,
      body: {
        occurredAt: when.toISOString(),
        noxValue: value,
        unit: readingForm.unit,
        operator: readingForm.operator,
        oilActive: readingForm.oilActive,
        ...numbers,
        note: readingForm.note.trim() === "" ? null : readingForm.note.trim(),
      },
    });
  }

  function submitShift(event: FormEvent) {
    event.preventDefault();
    const when = new Date(shiftForm.when);
    if (Number.isNaN(when.getTime())) {
      setShiftError("Välj datum och tid när passet börjar.");
      return;
    }
    const startNox =
      shiftForm.startNox.trim() === "" ? null : parseNum(shiftForm.startNox);
    if (shiftForm.startNox.trim() !== "" && startNox == null) {
      setShiftError("NOx vid start ska vara en siffra, eller lämna fältet tomt.");
      return;
    }
    if (shiftForm.team == null) {
      setShiftError("Välj vilket skiftlag passet tillhör.");
      return;
    }
    setShiftError("");
    saveShift.mutate({
      startAt: when.toISOString(),
      firstOperator: shiftForm.firstOperator,
      shiftTeam: shiftForm.team,
      startNox,
      unit: shiftForm.unit,
      note: shiftForm.note.trim() === "" ? null : shiftForm.note.trim(),
    });
  }

  const rawEntries = entriesQuery.data?.entries ?? [];
  // Trims without a manual after-value get one computed from the
  // ordinary readings (see withAutoNoxAfter) — display and stats
  // only, nothing is written back to the database.
  const entries = useMemo(
    () => withAutoNoxAfter(rawEntries, readings),
    [rawEntries, readings],
  );
  const latest = entries[0];
  // What the two Info lists show: only the chosen period (latest
  // week by default). Everything older stays saved and is fetched
  // forward with the period buttons — nothing is deleted. A pass
  // counts when its rota window overlaps the period.
  const latestShiftStartAt = shifts[0]?.start_at ?? null;
  const inWindow = (iso: string, range: CurveRange) => {
    const { from, to } = historyWindow(range, latestShiftStartAt);
    const t = new Date(iso).getTime();
    return t >= from && t <= to;
  };
  const visibleEntries = entries.filter((e) =>
    inWindow(e.occurred_at, logRange),
  );
  const visibleReadings = readings.filter((r) =>
    inWindow(r.occurred_at, readingsRange),
  );
  const visibleShifts = shifts.filter((s) => {
    const { from, to } = historyWindow(readingsRange, latestShiftStartAt);
    const timing = shiftTiming(s.start_at);
    return timing.end.getTime() >= from && timing.start.getTime() <= to;
  });
  // The newest single reading, for the always-visible "Senaste" row at
  // the top of the page — readings come back most recent first.
  const latestReading = useMemo(() => {
    if (!readings.length) return undefined;
    return [...readings].sort(
      (a, b) => new Date(b.occurred_at).getTime() - new Date(a.occurred_at).getTime()
    )[0];
  }, [readings]);

  const latestLog = useMemo(() => {
    let best:
      | { kind: "reading"; id: number; createdMs: number; occurred_at: string; label: string }
      | { kind: "entry"; id: number; createdMs: number; occurred_at: string; label: string }
      | null = null;
    for (const r of readings) {
      const createdMs = new Date(r.occurred_at || r.created_at).getTime();
      if (!best || createdMs > best.createdMs) {
        best = {
          kind: "reading",
          id: r.id,
          createdMs,
          occurred_at: r.occurred_at,
          label: `avläsningen NOx ${fmtNum(r.nox_value)} ${r.unit}, ${operatorLabel(r.operator)}${r.oil_active ? ", olja på pannan" : ""}, ${fmtWhen(r.occurred_at)}`,
        };
      }
    }
    for (const e of entries) {
      const createdMs = new Date(e.occurred_at || e.created_at).getTime();
      if (!best || createdMs > best.createdMs) {
        best = {
          kind: "entry",
          id: e.id,
          createdMs,
          occurred_at: e.occurred_at,
          label: `trimningen "${e.change}" – NOx ${fmtNum(e.nox_before)} → ${effectiveNoxAfter(e) != null ? `${fmtNum(effectiveNoxAfter(e) ?? 0)}${isAutoNoxAfter(e) ? " (auto)" : ""}` : "väntar på NOx efter"} ${e.unit}${e.operator ? `, ${operatorLabel(e.operator)}` : ""}, ${fmtWhen(e.occurred_at)}`,
        };
      }
    }
    return best;
  }, [readings, entries]);

  // The latest trim's details are unfolded unless the operator folded
  // them for this very entry; a new latest entry (a trim just logged)
  // never matches the stored preference, so it starts unfolded.
  const latestInfoOpen =
    latest == null ||
    latestInfoPref == null ||
    latestInfoPref.id !== latest.id
      ? true
      : latestInfoPref.open;

  function toggleLatestInfo() {
    if (!latest) return;
    const next = { id: latest.id, open: !latestInfoOpen };
    setLatestInfoPref(next);
    try {
      window.localStorage.setItem("nox-latest-info", JSON.stringify(next));
    } catch {
      // Storage can be unavailable; the fold still works this session.
    }
  }
  // Only completed trims (with an after-value) count in the stats;
  // pending ones are still waiting for the boiler to respond.
  const pcts = entries
    .map((e) => {
      const after = effectiveNoxAfter(e);
      return after != null ? pctOf(e.nox_before, after) : null;
    })
    .filter((p): p is number => p != null);
  const pendingCount = entries.filter((e) => effectiveNoxAfter(e) == null).length;
  // The orange "väntar på NOx efter" line is a link: tapping it opens
  // the log and jumps straight to the first pending trim's NOx-efter
  // field, focused, so the value can be filled in at once.
  function goToPendingAfter() {
    const firstPending = entries.find((e) => effectiveNoxAfter(e) == null);
    if (!firstPending) return;
    // The pending trim may be older than the list's chosen period —
    // fetch all history forward so its field is actually there.
    setLogRange("all");
    setLogListOpen(true);
    // Wait for the log list to render before scrolling to the field.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const field = document.getElementById(
          `pending-after-${firstPending.id}`,
        );
        if (!field) return;
        field.scrollIntoView({ behavior: "smooth", block: "center" });
        field.focus({ preventScroll: true });
      });
    });
  }
  // Pending trims whose ~50 minutes are up: the boiler has had its
  // time to respond, so the after-value should be visible now. These
  // get the reminder box at the top of the page.
  const duePending = entries.filter(
    (e) =>
      effectiveNoxAfter(e) == null &&
      nowMs - new Date(e.occurred_at).getTime() >= PENDING_REMIND_MS,
  );

  // The hourly logging reminder's state, derived entirely from the
  // saved logs: the running pass is the logged pass whose rota window
  // (shiftTiming) contains now. No logged pass start covering now —
  // no reminder at all: it only ever runs between the first log at
  // the shift change and the rota's pass end. The hour is counted
  // from the latest log inside the window (the pass-start log itself
  // counts, via the shift's own start time), and any log — reading
  // or trim — restarts it.
  const hourly = useMemo(() => {
    let active: { shift: Shift; timing: ReturnType<typeof shiftTiming> } | null =
      null;
    for (const s of shifts) {
      const timing = shiftTiming(s.start_at);
      if (timing.start.getTime() <= nowMs && nowMs < timing.end.getTime()) {
        active = { shift: s, timing };
        break;
      }
    }
    if (!active) return null;
    const startMs = active.timing.start.getTime();
    const endMs = active.timing.end.getTime();
    let lastLogMs = new Date(active.shift.start_at).getTime();
    if (lastLogMs < startMs) lastLogMs = startMs;
    if (lastLogMs >= endMs) lastLogMs = startMs;
    let lastUnit: "mg/Nm³" | "ppm" = "mg/Nm³";
    const consider = (iso: string, unit: string) => {
      const t = new Date(iso).getTime();
      if (t >= startMs && t < endMs && t >= lastLogMs) {
        lastLogMs = t;
        lastUnit = unit === "ppm" ? "ppm" : "mg/Nm³";
      }
    };
    readings.forEach((r) => consider(r.occurred_at, r.unit));
    entries.forEach((e) => consider(e.occurred_at, e.unit));
    const nextDueMs = lastLogMs + HOURLY_REMIND_MS;
    return {
      timing: active.timing,
      lastLogMs,
      lastUnit,
      nextDueMs,
      // Due only when the hour is up AND another log still belongs
      // to this pass — an hour that would end after the pass does
      // never reminds.
      due: nextDueMs <= nowMs && nextDueMs < endMs,
      // Who the rota says is running the boiler right now: the
      // first operator until the swap, the other one after it.
      runningNow: (nowMs < active.timing.swap.getTime()
        ? active.shift.first_operator
        : secondOperator(active.shift.first_operator)) as "me" | "other",
    };
  }, [shifts, readings, entries, nowMs]);

  const hourlyVisible =
    hourly != null && hourly.due && nowMs >= hourlySnoozeUntil;

  // Pling when the reminder box appears — including when a snooze
  // runs out while the app sits open. The ref keeps it to one pling
  // per appearance; the box itself stays until he logs or snoozes.
  // The pling only counts as played when the sound actually started:
  // if the audio context was still locked, the minute tick retries,
  // and the unlock handler above retries on his first tap. With the
  // switch off nothing sounds (the box still shows); switching it
  // back on while the box is up delivers that appearance's one
  // pling. When the pass ends hourlyVisible goes false and the
  // pling is silent from that moment, switch or no switch.
  useEffect(() => {
    hourlyVisibleRef.current = hourlyVisible;
    if (hourlyVisible && hourlyPlingEnabled && !hourlyPlingedRef.current) {
      if (playPling()) hourlyPlingedRef.current = true;
    }
    if (!hourlyVisible) hourlyPlingedRef.current = false;
  }, [hourlyVisible, hourlyPlingEnabled, nowMs]);

  function submitQuickLog() {
    if (!hourly) return;
    const value = parseNum(quickNox);
    if (value == null) {
      setQuickError("Fyll i NOx-värdet med en siffra.");
      return;
    }
    setQuickError("");
    quickLog.mutate({
      occurredAt: new Date().toISOString(),
      noxValue: value,
      unit: quickUnitChoice ?? hourly.lastUnit,
      operator: quickOpChoice ?? hourly.runningNow,
      oilActive: false,
      note: null,
    });
  }
  const avgPct = pcts.length
    ? pcts.reduce((sum, p) => sum + p, 0) / pcts.length
    : null;
  const bestPct = pcts.length ? Math.min(...pcts) : null;

  // High-CO check for the AI suggestion box: the latest known CO per
  // elfilter lane across trims and readings. Any lane over 2 500 ppm
  // puts a red warning at the top of the suggestion, and the server
  // applies the same rule to the suggestion itself.
  const highCoWarning = useMemo(() => {
    const lanes: { name: string; co: number | null; at: number }[] = [
      { name: "Norr", co: null, at: -Infinity },
      { name: "Mitten", co: null, at: -Infinity },
      { name: "Söder", co: null, at: -Infinity },
    ];
    const consider = (
      iso: string,
      north: number | null,
      mid: number | null,
      south: number | null,
    ) => {
      const t = new Date(iso).getTime();
      const values = [north, mid, south];
      lanes.forEach((lane, i) => {
        const v = values[i];
        if (v != null && t > lane.at) {
          lane.co = v;
          lane.at = t;
        }
      });
    };
    entries.forEach((e) =>
      consider(e.occurred_at, e.esp_north_co, e.esp_mid_co, e.esp_south_co),
    );
    readings.forEach((r) =>
      consider(r.occurred_at, r.esp_north_co, r.esp_mid_co, r.esp_south_co),
    );
    const now = Date.now();
    const high = lanes.filter(
      (l) => isHighCoValue(l.co) && now - l.at <= CO_FRESH_MAX_AGE_MS,
    );
    return high.length
      ? `Varning — hög CO: ${high
          .map((l) => `Elfilter ${l.name} ${fmtNum(l.co as number)} ppm`)
          .join(", ")} — över gränsen 2 500 ppm. Sänk CO-toppen innan NOx trimmas vidare.`
      : null;
  }, [entries, readings]);

  // The warning actually shown in the AI box. When the AI saw on a
  // photo that a filter stands still, that filter is out of the CO
  // check entirely: the server already rebuilt its own warning from
  // the running filters only, and the log-based fallback above must
  // not bring the stopped filter's CO back in.
  const aiStoppedFilters = aiResult?.stopped_filters ?? [];
  const aiCoWarning = aiResult
    ? (aiResult.co_warning ??
      (aiStoppedFilters.length > 0 &&
      highCoWarning != null &&
      aiStoppedFilters.some((f) => highCoWarning.includes(`Elfilter ${f}`))
        ? null
        : highCoWarning))
    : highCoWarning;

  // CO trend: per elfilter lane, the three latest logged CO values
  // (from trims and readings together, in time order). Three rises
  // in a row, at least CO_TREND_MIN_RISE ppm in total, close together
  // in time and with the latest value still under 2 500, means CO is
  // on its way up — warn before the peak. At or over 2 500 the plain
  // high-CO warning already covers the lane.
  const coTrendWarnings = useMemo(() => {
    const lanes: { name: string; obs: { t: number; v: number }[] }[] = [
      { name: "Norr", obs: [] },
      { name: "Mitten", obs: [] },
      { name: "Söder", obs: [] },
    ];
    const collect = (
      iso: string,
      north: number | null,
      mid: number | null,
      south: number | null,
    ) => {
      const t = new Date(iso).getTime();
      const values = [north, mid, south];
      lanes.forEach((lane, i) => {
        const v = values[i];
        if (v != null) lane.obs.push({ t, v });
      });
    };
    entries.forEach((e) =>
      collect(e.occurred_at, e.esp_north_co, e.esp_mid_co, e.esp_south_co),
    );
    readings.forEach((r) =>
      collect(r.occurred_at, r.esp_north_co, r.esp_mid_co, r.esp_south_co),
    );
    const now = Date.now();
    const warnings: string[] = [];
    for (const lane of lanes) {
      const obs = [...lane.obs].sort((a, b) => a.t - b.t);
      const last3 = obs.slice(-3);
      if (last3.length < 3) continue;
      const [a, b, c] = last3;
      if (!a || !b || !c) continue;
      if (!(a.v < b.v && b.v < c.v)) continue;
      if (c.v >= CO_LIMIT) continue;
      if (c.v - a.v < CO_TREND_MIN_RISE) continue;
      if (c.t - a.t > CO_TREND_MAX_SPAN_MS) continue;
      if (now - c.t > CO_TREND_MAX_AGE_MS) continue;
      warnings.push(
        `CO stiger i Elfilter ${lane.name}: ${fmtNum(a.v)} → ${fmtNum(b.v)} → ${fmtNum(c.v)} ppm på de tre senaste avläsningarna — fortfarande under 2 500 ppm, men på väg upp. Håll koll och var beredd att ge mer luft innan toppen kommer.`,
      );
    }
    return warnings;
  }, [entries, readings]);

  // The KPI cards above the curve. Aktuell NOx is the newest
  // logged NOx value by event time — a reading's value, or a
  // trim's after-value (its before-value while the after-value is
  // still pending). CO-status comes from the latest known CO per
  // elfilter lane, the same lanes the high-CO warning uses:
  // Varning over 2 500 ppm, Stiger while a CO trend warning is up,
  // Normal otherwise, and an honest "no data" before any CO has
  // been logged.
  const currentNox = useMemo(() => {
    let best: { value: number; unit: string; at: string; t: number } | null =
      null;
    const consider = (value: number, unit: string, at: string) => {
      const t = new Date(at).getTime();
      if (!best || t > best.t) best = { value, unit, at, t };
    };
    readings.forEach((r) => consider(r.nox_value, r.unit, r.occurred_at));
    entries.forEach((e) =>
      consider(e.nox_after ?? e.nox_before, e.unit, e.occurred_at),
    );
    return best;
  }, [entries, readings]);

  const coStatus = useMemo(() => {
    const lanes: { name: string; co: number | null; at: number }[] = [
      { name: "Norr", co: null, at: -Infinity },
      { name: "Mitten", co: null, at: -Infinity },
      { name: "Söder", co: null, at: -Infinity },
    ];
    const consider = (
      iso: string,
      north: number | null,
      mid: number | null,
      south: number | null,
    ) => {
      const t = new Date(iso).getTime();
      const values = [north, mid, south];
      lanes.forEach((lane, i) => {
        const v = values[i];
        if (v != null && t > lane.at) {
          lane.co = v;
          lane.at = t;
        }
      });
    };
    entries.forEach((e) =>
      consider(e.occurred_at, e.esp_north_co, e.esp_mid_co, e.esp_south_co),
    );
    readings.forEach((r) =>
      consider(r.occurred_at, r.esp_north_co, r.esp_mid_co, r.esp_south_co),
    );
    const allKnown = lanes.filter(
      (l): l is { name: string; co: number; at: number } => l.co != null,
    );
    if (allKnown.length === 0) {
      return { status: "none" as const, detail: "Ingen CO loggad ännu" };
    }
    // Only fresh values count as current status; an old peak from a
    // previous pass must not keep warning (see CO_FRESH_MAX_AGE_MS).
    const now = Date.now();
    const known = allKnown.filter((l) => now - l.at <= CO_FRESH_MAX_AGE_MS);
    if (known.length === 0) {
      const latest = allKnown.reduce((a, b) => (b.at > a.at ? b : a));
      return {
        status: "none" as const,
        detail: `Ingen färsk CO — senaste ${fmtWhen(new Date(latest.at).toISOString())}`,
      };
    }
    const highest = known.reduce((a, b) => (b.co > a.co ? b : a));
    if (isHighCoValue(highest.co)) {
      return {
        status: "warning" as const,
        detail: `Elfilter ${highest.name} ${fmtNum(highest.co)} ppm — över 2 500`,
      };
    }
    if (coTrendWarnings.length > 0) {
      return {
        status: "rising" as const,
        detail: `Högst ${highest.name} ${fmtNum(highest.co)} ppm, på väg upp`,
      };
    }
    return {
      status: "normal" as const,
      detail: `Högst ${highest.name} ${fmtNum(highest.co)} ppm`,
    };
  }, [entries, readings, coTrendWarnings]);

  function openNew() {
    setEditingId(null);
    setForm(blankForm());
    setFormError("");
    setEntryCopyNotice("");
    setFormOpen(true);
  }

  function openEdit(entry: Entry) {
    setEditingId(entry.id);
    setForm(formFromEntry(entry));
    setFormError("");
    setEntryCopyNotice("");
    setFormOpen(true);
  }

  // --- Hämta last och lut från senaste logg ---------------------------
  // Load and liquor barely change between logs, so both forms have a
  // button that copies them from the most recent log — reading or
  // trim, whichever is newest — that has any of them filled in. Only
  // the fields that log actually has are copied; the rest of the form
  // is left as it is.
  function latestLoadLiquor(): {
    at: string;
    loadPct: number | null;
    loadTsd: number | null;
    liquorTsPct: number | null;
    liquorTemp: number | null;
  } | null {
    const candidates: {
      at: string;
      t: number;
      loadPct: number | null;
      loadTsd: number | null;
      liquorTsPct: number | null;
      liquorTemp: number | null;
    }[] = [];
    for (const e of entries) {
      candidates.push({
        at: e.occurred_at,
        t: new Date(e.occurred_at).getTime(),
        loadPct: e.load_pct,
        loadTsd: e.load_tsd,
        liquorTsPct: e.liquor_ts_pct,
        liquorTemp: e.liquor_temp,
      });
    }
    for (const r of readings) {
      candidates.push({
        at: r.occurred_at,
        t: new Date(r.occurred_at).getTime(),
        loadPct: r.load_pct,
        loadTsd: r.load_tsd,
        liquorTsPct: r.liquor_ts_pct,
        liquorTemp: r.liquor_temp,
      });
    }
    const withValues = candidates.filter(
      (c) =>
        c.loadPct != null ||
        c.loadTsd != null ||
        c.liquorTsPct != null ||
        c.liquorTemp != null,
    );
    withValues.sort((a, b) => b.t - a.t);
    return withValues[0] ?? null;
  }

  function copyLoadLiquorToReading() {
    const latest = latestLoadLiquor();
    if (!latest) {
      setReadingCopyNotice("Ingen tidigare logg har last eller lut ifyllt.");
      return;
    }
    setReadingForm((prev) => ({
      ...prev,
      loadPct: latest.loadPct != null ? String(latest.loadPct) : prev.loadPct,
      loadTsd: latest.loadTsd != null ? String(latest.loadTsd) : prev.loadTsd,
      liquorTsPct:
        latest.liquorTsPct != null ? String(latest.liquorTsPct) : prev.liquorTsPct,
      liquorTemp:
        latest.liquorTemp != null ? String(latest.liquorTemp) : prev.liquorTemp,
    }));
    setReadingCopyNotice(`Hämtade last och lut från loggen ${fmtWhen(latest.at)}.`);
  }

  function copyLoadLiquorToEntry() {
    const latest = latestLoadLiquor();
    if (!latest) {
      setEntryCopyNotice("Ingen tidigare logg har last eller lut ifyllt.");
      return;
    }
    setForm((prev) => ({
      ...prev,
      loadPct: latest.loadPct != null ? String(latest.loadPct) : prev.loadPct,
      loadTsd: latest.loadTsd != null ? String(latest.loadTsd) : prev.loadTsd,
      liquorTsPct:
        latest.liquorTsPct != null ? String(latest.liquorTsPct) : prev.liquorTsPct,
      liquorTemp:
        latest.liquorTemp != null ? String(latest.liquorTemp) : prev.liquorTemp,
    }));
    setEntryCopyNotice(`Hämtade last och lut från loggen ${fmtWhen(latest.at)}.`);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const change = form.change.trim();
    if (!change) {
      setFormError("Skriv vad du ändrade.");
      return;
    }
    const before = parseNum(form.before);
    if (before == null) {
      setFormError("Fyll i NOx före, med en siffra.");
      return;
    }
    // NOx efter is optional: it is not visible when the trim is made,
    // so it can stay empty and be filled in later from the log list.
    const after = form.after.trim() === "" ? null : parseNum(form.after);
    if (form.after.trim() !== "" && after == null) {
      setFormError("NOx efter ska vara en siffra, eller lämna fältet tomt och fyll i det senare.");
      return;
    }
    const when = new Date(form.when);
    if (Number.isNaN(when.getTime())) {
      setFormError("Välj datum och tid för trimningen.");
      return;
    }
    const o2 = form.o2.trim() === "" ? null : parseNum(form.o2);
    if (form.o2.trim() !== "" && o2 == null) {
      setFormError("O₂ ska vara en siffra, eller lämna fältet tomt.");
      return;
    }
    const loadPct = form.loadPct.trim() === "" ? null : parseNum(form.loadPct);
    if (form.loadPct.trim() !== "" && loadPct == null) {
      setFormError("Last i % ska vara en siffra, eller lämna fältet tomt.");
      return;
    }
    const loadTsd = form.loadTsd.trim() === "" ? null : parseNum(form.loadTsd);
    if (form.loadTsd.trim() !== "" && loadTsd == null) {
      setFormError("Last i ton TS/dygn ska vara en siffra, eller lämna fältet tomt.");
      return;
    }
    const espFields: { value: string; label: string }[] = [
      { value: form.espNorthO2, label: "Elfilter Norr O₂" },
      { value: form.espNorthCo, label: "Elfilter Norr CO" },
      { value: form.espMidO2, label: "Elfilter Mitten O₂" },
      { value: form.espMidCo, label: "Elfilter Mitten CO" },
      { value: form.espSouthO2, label: "Elfilter Söder O₂" },
      { value: form.espSouthCo, label: "Elfilter Söder CO" },
    ];
    for (const field of espFields) {
      if (field.value.trim() !== "" && parseNum(field.value) == null) {
        setFormError(`${field.label} ska vara en siffra, eller lämna fältet tomt.`);
        return;
      }
    }
    const espNorthO2 = form.espNorthO2.trim() === "" ? null : parseNum(form.espNorthO2);
    const espNorthCo = form.espNorthCo.trim() === "" ? null : parseNum(form.espNorthCo);
    const espMidO2 = form.espMidO2.trim() === "" ? null : parseNum(form.espMidO2);
    const espMidCo = form.espMidCo.trim() === "" ? null : parseNum(form.espMidCo);
    const espSouthO2 = form.espSouthO2.trim() === "" ? null : parseNum(form.espSouthO2);
    const espSouthCo = form.espSouthCo.trim() === "" ? null : parseNum(form.espSouthCo);
    const liquorTsPct = form.liquorTsPct.trim() === "" ? null : parseNum(form.liquorTsPct);
    if (form.liquorTsPct.trim() !== "" && liquorTsPct == null) {
      setFormError("TS-halten på luten ska vara en siffra, eller lämna fältet tomt.");
      return;
    }
    const liquorTemp = form.liquorTemp.trim() === "" ? null : parseNum(form.liquorTemp);
    if (form.liquorTemp.trim() !== "" && liquorTemp == null) {
      setFormError("Luttemperaturen ska vara en siffra, eller lämna fältet tomt.");
      return;
    }
    setFormError("");
    save.mutate({
      editingId,
      body: {
        occurredAt: when.toISOString(),
        change,
        noxBefore: before,
        noxAfter: after,
        unit: form.unit,
        o2,
        loadPct,
        loadTsd,
        espNorthO2,
        espNorthCo,
        espMidO2,
        espMidCo,
        espSouthO2,
        espSouthCo,
        liquorTsPct,
        liquorTemp,
        operator: form.operator,
        oilActive: form.oilActive,
        // Preserve the legacy free-text load when editing an older entry;
        // new entries only use the structured load fields.
        load:
          editingId != null
            ? (entries.find((e) => e.id === editingId)?.load ?? null)
            : null,
        note: form.note.trim() === "" ? null : form.note.trim(),
      },
    });
  }

  const formBefore = parseNum(form.before);
  const formAfter = parseNum(form.after);
  const formPct =
    formBefore != null && formAfter != null
      ? pctOf(formBefore, formAfter)
      : null;

  const inputCls =
    "w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-base text-[var(--text)]";
  const labelCls = "block text-sm font-medium text-[var(--dim)] mb-1";

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      {!photoBanMode && cameraTarget != null && (
        <RearCameraCapture
          title={
            cameraTarget === "ai2"
              ? "Foto av lufttrycken"
              : "Foto av processbilden"
          }
          hint={
            cameraTarget === "ai2"
              ? "Fota halvan med lufttrycken in i pannan."
              : "Fota processbilden i kontrollrummet."
          }
          onCapture={(file) => {
            const target = cameraTarget;
            setCameraTarget(null);
            if (target === "log") void processLogPhoto(file);
            else if (target === "ai") void processAiPhoto(file);
            else void processAiPhoto2(file);
          }}
          onClose={() => setCameraTarget(null)}
          onUseGallery={() => {
            const target = cameraTarget;
            setCameraTarget(null);
            if (target === "log") photoInputRef.current?.click();
            else if (target === "ai") aiPhotoInputRef.current?.click();
            else aiPhoto2InputRef.current?.click();
          }}
        />
      )}
      <main
        className="mx-auto w-full max-w-2xl px-4 pb-32 text-[var(--text)]"
        style={
          myColor
            ? ({ "--curve-me": myColor } as CSSProperties)
            : undefined
        }
      >
        {/* Header row: the app name "EasyOp" with the discreet
            subtitle "NOx & Skiftlogg" on the left, and the
            wake-lock pill ("Vaken" / "Skärmlås av") on the right
            so the screen can be held awake by hand on any tab,
            e.g. while reading a driftnotis out in the plant.
            In Bryt & lås it switches itself on. */}
        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-xl font-bold leading-tight tracking-tight">
              EasyOp
            </h1>
            <p className="text-xs leading-tight text-[var(--dim)]">
              NOx &amp; Skiftlogg
            </p>
          </div>
                <div className="flex items-center gap-2">
            <WakeLockButton
              active={wakeLock.active}
              wanted={wakeLock.wanted}
              failed={wakeLock.failed}
              onToggle={wakeLock.toggle}
            />
            <button
              type="button"
              aria-label="Öppna inställningar"
              onClick={() => {
                          setActiveTab("miljo");

                setTimeout(() => {
                  document
                    .getElementById("easyop-settings-anchor")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                }, 80);
              }}
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text)]"
            >
              ⚙ Inställningar
            </button>
          </div>

        </div>
        {wakeLock.message && (
          <p
            role="status"
            className="mt-1 text-right text-xs text-[var(--warn)]"
          >
            {wakeLock.message}
          </p>
        )}

        {/* First use, gathered in one "Kom igång" box: shift team,
            own colour and the mill's NOx target. Only for a brand-new
            user who has picked neither team nor colour yet — an
            existing user with saved settings never sees it, and the
            start page stays clean. */}
                {settingsQuery.isSuccess && !myColor && !myTeam && !entriesQuery.data?.entries?.length && !readingsQuery.data?.readings?.length && (

          <KomIgangBox />
        )}

        {activeTab === "logg" && (
          <>
        {/* Senaste: the newest reading, always visible at the very top
            so a fresh log is confirmed at a glance — no need to open
            the folded lists at the bottom of the page. The row also
            carries "Ta bort senaste loggningen": removes the log
            entered last overall (reading or trim), after a
            confirmation that names it — for a test value or a
            misheard microphone log. */}
        {readingsQuery.isSuccess && (latestReading || latestLog) && (
          <section
            aria-label="Senaste avläsning"
            className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
          >
            <span className="font-medium text-[var(--dim)]">Senaste</span>
                           {(() => {
                  const rTime = latestReading?.occurred_at ? new Date(latestReading.occurred_at).getTime() : -1;
                  const lRaw = (latestLog as any)?.occurred_at ?? (latestLog as any)?.at ?? (latestLog as any)?.created_at ?? null;
                  const lTime = lRaw ? new Date(lRaw).getTime() : -1;
                  if (latestReading && (rTime >= lTime || !Number.isFinite(lTime))) {
                    return (
                      <>
                        <span className="font-mono font-semibold tabular-nums">
                          NOx {fmtNum(latestReading.nox_value)} {latestReading.unit}
                        </span>
                        <span>
                          <OperatorSwatch op={latestReading.operator} />
                          <span className="font-medium">
                            {operatorLabel(latestReading.operator)}
                          </span>
                        </span>
                        {latestReading.oil_active ? (
                          <span className="font-medium text-[var(--warn)]">
                            Olja på pannan
                          </span>
                        ) : null}
                        <span className="ml-auto text-[var(--dim)]">
                          {fmtWhen(latestReading.occurred_at)}
                        </span>
                      </>
                    );
                  }
                  if (latestLog) {
                    return (
                      <>
                        <span className="font-medium">{latestLog.label}</span>
                        {lRaw && Number.isFinite(lTime) ? (
                          <span className="ml-auto text-[var(--dim)]">
                            {fmtWhen(lRaw)}
                          </span>
                        ) : null}
                      </>
                    );
                  }

                  return null;
                })()}

            {entriesQuery.isSuccess &&
              latestLog &&
              (confirmDeleteLatestKey ===
              `${latestLog.kind}:${latestLog.id}` ? (
                <div className="basis-full border-t border-[var(--border)] pt-2">
                  <p className="font-medium">
                    Ta bort senaste loggningen — {latestLog.label}? Det
                    går inte att ångra.
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        removeLatest.mutate({
                          kind: latestLog.kind,
                          id: latestLog.id,
                          label: latestLog.label,
                        })
                      }
                      disabled={removeLatest.isPending}
                      className="rounded-[var(--radius)] bg-[var(--warn)] px-3 py-1.5 font-semibold text-[var(--bg)] disabled:opacity-50"
                    >
                      {removeLatest.isPending
                        ? "Tar bort…"
                        : "Ja, ta bort"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDeleteLatestKey(null);
                        setLatestDeleteError("");
                      }}
                      disabled={removeLatest.isPending}
                      className="rounded-[var(--radius)] border border-[var(--border)] px-3 py-1.5 font-medium disabled:opacity-50"
                    >
                      Avbryt
                    </button>
                  </div>
                  {latestDeleteError && (
                    <p
                      role="alert"
                      className="mt-2 font-medium text-[var(--warn)]"
                    >
                      {latestDeleteError}
                    </p>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  aria-label="Ta bort senaste loggningen"
                  onClick={() => {
                    setLatestDeleteError("");
                    setLatestDeletedNotice("");
                    setConfirmDeleteLatestKey(
                      `${latestLog.kind}:${latestLog.id}`,
                    );
                  }}
                  className="ml-auto rounded-[var(--radius)] border border-[var(--border)] px-2 py-1 font-medium text-[var(--warn)]"
                >
                  Ta bort senaste
                </button>
              ))}
          </section>
        )}
        {latestDeletedNotice && (
          <p aria-live="polite" className="mt-2 text-sm font-medium">
            {latestDeletedNotice}
          </p>
        )}

        {/* Extra-pass-förslag: inget pass startat som täcker nu.
            Ordinarie pass för eget lag föreslås rakt av; annars ser
            det ut som ett extra pass och operatören väljer lag.
            Aldrig ett tyst byte — ett tryck bekräftar. */}
        {passSuggestion && (
          <section
            aria-label="Förslag att starta pass"
            className="mt-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
          >
            <h2 className="text-lg font-semibold">
              {passSuggestion.kind === "ordinary"
                ? "Ordinarie pass"
                : "Extra pass?"}
            </h2>
            <p className="mt-1 text-sm text-[var(--dim)]">
              {passSuggestion.kind === "ordinary" && passSuggestion.ordinary
                ? `Lag ${myTeam} har ordinarie pass nu, till kl ${fmtTime(passSuggestion.ordinary.end)}. Vill du starta passet?`
                : `Det här ser ut som ett extra pass — lag ${myTeam} har inget ordinarie pass nu. Vilket lag kör du för? Ditt eget lag i inställningarna ändras inte.`}
            </p>
            {passSuggestion.kind === "extra" && (
              <div className="mt-3">
                <TeamPicker
                  value={suggestionTeam}
                  onPick={(team) => {
                    setSuggestionTeam(team);
                    setSuggestionError("");
                  }}
                />
              </div>
            )}
            <div className="mt-3">
              <span className={labelCls}>Vem kör först?</span>
              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label="Vem kör först"
              >
                <button
                  type="button"
                  aria-pressed={suggestionFirstOperator === "me"}
                  onClick={() => setSuggestionFirstOperator("me")}
                  className={`rounded-full border px-3 py-2 text-sm font-medium ${suggestionFirstOperator === "me" ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]" : "border-[var(--border)]"}`}
                >
                  <OperatorSwatch op="me" /> Jag kör först
                </button>
                <button
                  type="button"
                  aria-pressed={suggestionFirstOperator === "other"}
                  onClick={() => setSuggestionFirstOperator("other")}
                  className={`rounded-full border px-3 py-2 text-sm font-medium ${suggestionFirstOperator === "other" ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]" : "border-[var(--border)]"}`}
                >
                  <OperatorSwatch op="other" /> Op2 kör först
                </button>
              </div>
            </div>
            {suggestionError && (
              <p role="alert" className="mt-2 font-medium text-[var(--warn)]">
                {suggestionError}
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={confirmPassSuggestion}
                disabled={
                  startSuggestedShift.isPending ||
                  (passSuggestion.kind === "extra" && !suggestionTeam)
                }
                className="rounded-[var(--radius)] bg-[var(--accent)] px-4 py-2 font-semibold text-[var(--on-accent)] disabled:opacity-50"
              >
                {startSuggestedShift.isPending
                  ? "Startar…"
                  : passSuggestion.kind === "ordinary"
                    ? `Starta pass för lag ${myTeam}`
                    : suggestionTeam
                      ? `Starta extra pass för lag ${suggestionTeam}`
                      : "Välj lag först"}
              </button>
              <button
                type="button"
                onClick={dismissPassSuggestion}
                className="rounded-[var(--radius)] border border-[var(--border)] px-4 py-2 font-medium"
              >
                Inte nu
              </button>
            </div>
          </section>
        )}

        {/* Hourly logging reminder: an hour since the latest log in
            the running pass. Quick-log right in the box; the pling
            sounds when the box appears. Active only from the logged
            pass start until the rota's pass end — never on his time
            off, because there is no running pass then. */}
        {hourlyVisible && hourly && (
          <section
            aria-label="Påminnelse att logga NOx"
            className="mt-4 rounded-[var(--radius)] border-2 border-[var(--accent)] bg-[var(--surface)] p-4"
          >
            <h2 className="text-lg font-semibold">Dags att logga NOx</h2>
            <p className="mt-1 text-sm text-[var(--dim)]">
              {Math.floor((nowMs - hourly.lastLogMs) / 3600_000) <= 1
                ? "En timme"
                : `${Math.floor((nowMs - hourly.lastLogMs) / 3600_000)} timmar`}{" "}
              sedan senaste loggningen (kl{" "}
              {fmtTime(new Date(hourly.lastLogMs))}). Snabb-logga här,
              så går kurvan vidare. Påminnelsen tystnar av sig själv
              när passet slutar kl {fmtTime(hourly.timing.end)}.
            </p>
            <div className="mt-3">
              <span className={labelCls}>Vem kör pannan nu?</span>
              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label="Vem kör pannan nu"
              >
                <button
                  type="button"
                  aria-pressed={(quickOpChoice ?? hourly.runningNow) === "me"}
                  onClick={() => setQuickOpChoice("me")}
                  className={`rounded-full border px-3 py-2 text-sm font-medium ${(quickOpChoice ?? hourly.runningNow) === "me" ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]" : "border-[var(--border)]"}`}
                >
                  <OperatorSwatch op="me" /> Jag kör
                </button>
                <button
                  type="button"
                  aria-pressed={(quickOpChoice ?? hourly.runningNow) === "other"}
                  onClick={() => setQuickOpChoice("other")}
                  className={`rounded-full border px-3 py-2 text-sm font-medium ${(quickOpChoice ?? hourly.runningNow) === "other" ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]" : "border-[var(--border)]"}`}
                >
                  <OperatorSwatch op="other" /> Op2 kör
                </button>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <label htmlFor="quick-log-nox" className="sr-only">
                NOx-värde
              </label>
              <input
                {...FIELDS.addReading.noxValue}
                id="quick-log-nox"
                type="text"
                inputMode="decimal"
                className={`${inputCls} font-mono tabular-nums`}
                placeholder="NOx just nu, t.ex. 148"
                value={quickNox}
                onChange={(e) => setQuickNox(e.target.value)}
              />
              <label htmlFor="quick-log-unit" className="sr-only">
                Enhet
              </label>
              <select
                id="quick-log-unit"
                className="shrink-0 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-2 py-2 text-base"
                value={quickUnitChoice ?? hourly.lastUnit}
                onChange={(e) =>
                  setQuickUnitChoice(
                    e.target.value === "ppm" ? "ppm" : "mg/Nm³",
                  )
                }
              >
                <option value="mg/Nm³">mg/Nm³</option>
                <option value="ppm">ppm</option>
              </select>
              <button
                type="button"
                onClick={submitQuickLog}
                disabled={quickLog.isPending}
                className="shrink-0 rounded-[var(--radius)] bg-[var(--accent)] px-4 py-2 font-semibold text-[var(--on-accent)] disabled:opacity-50"
              >
                {quickLog.isPending ? "Sparar…" : "Logga"}
              </button>
            </div>
            {quickError && (
              <p role="alert" className="mt-2 text-sm font-medium text-[var(--warn)]">
                {quickError}
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={snoozeHourly}
                className="rounded-full border border-[var(--border)] px-3 py-1.5 text-sm font-medium"
              >
                Senare (10 min)
              </button>
              <button
                type="button"
                onClick={openNewReading}
                className="rounded-full border border-[var(--border)] px-3 py-1.5 text-sm font-medium"
              >
                Fler fält…
              </button>
            </div>
            {/* The pling's own switch, right where it sounds — the
                same choice as in Inställningar. Off keeps the box
                but silences the sound. */}
            <div className="mt-3 border-t border-[var(--border)] pt-3">
              <PlingControls
                enabled={hourlyPlingEnabled}
                onChange={setPlingEnabled}
              />
            </div>
          </section>
        )}
        {/* While the hourly reminder is armed but not due (or
            snoozed), a quiet status line says when the next log is
            due and when the pling stops for the day. */}
        {hourly && !hourlyVisible && (
          <p className="mt-4 text-sm text-[var(--dim)]">
            {hourly.due ? (
              <>
                Tim-påminnelsen är snoozad till kl{" "}
                {fmtTime(new Date(hourlySnoozeUntil))}. Passet slutar
                kl {fmtTime(hourly.timing.end)}.
                {hourlyPlingEnabled
                  ? ""
                  : " Tim-plinget är avstängt — bara rutan visas."}
              </>
            ) : hourly.nextDueMs < hourly.timing.end.getTime() ? (
              <>
                Tim-påminnelse aktiv — nästa loggning senast kl{" "}
                {fmtTime(new Date(hourly.nextDueMs))}.{" "}
                {hourlyPlingEnabled
                  ? `Plinget tystnar när passet slutar kl ${fmtTime(hourly.timing.end)}.`
                  : "Tim-plinget är avstängt — bara rutan visas."}
              </>
            ) : (
              <>
                Tim-påminnelse aktiv — passet slutar kl{" "}
                {fmtTime(hourly.timing.end)}
                {hourlyPlingEnabled
                  ? " och plinget tystnar då."
                  : ". Tim-plinget är avstängt — bara rutan visas."}
              </>
            )}
          </p>
        )}

        {/* Reminder: a pending trim has had its ~50 minutes — time to
            fill in NOx efter, right here in the box. */}
        {duePending.length > 0 && (
          <section
            aria-label="Påminnelse om NOx efter"
            className="mt-4 rounded-[var(--radius)] border-2 border-[var(--warn)] bg-[var(--surface)] p-4"
          >
            <h2 className="text-lg font-semibold">
              Dags att fylla i NOx efter
            </h2>
            <p className="mt-1 text-sm text-[var(--dim)]">
              Pannan har haft sina ungefär 50 minuter på{" "}
              {duePending.length === 1 ? "trimningen" : "trimningarna"}{" "}
              nedan — eftervärdet ska ha visat sig nu. Fyll i det här,
              eller logga NOx som vanligt så hämtas eftervärdet
              automatiskt.
            </p>
            <ul className="mt-3 space-y-3">
              {duePending.map((entry) => {
                const mins = Math.max(
                  0,
                  Math.floor(
                    (nowMs - new Date(entry.occurred_at).getTime()) /
                      60_000,
                  ),
                );
                return (
                  <li
                    key={entry.id}
                    className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3"
                  >
                    <p className="font-medium">{entry.change}</p>
                    <p className="mt-0.5 text-sm text-[var(--dim)]">
                      {fmtWhen(entry.occurred_at)} · för {mins} min sedan
                      · NOx före {fmtNum(entry.nox_before)} {entry.unit}
                    </p>
                    <div className="mt-2 flex gap-2">
                      <label
                        htmlFor={`reminder-after-${entry.id}`}
                        className="sr-only"
                      >
                        NOx efter för trimningen {entry.change}
                      </label>
                      <input
                        id={`reminder-after-${entry.id}`}
                        type="text"
                        inputMode="decimal"
                        className={`${inputCls} font-mono tabular-nums`}
                        placeholder={`NOx efter, t.ex. 150 ${entry.unit}`}
                        value={pendingAfter[entry.id] ?? ""}
                        onChange={(e) =>
                          setPendingAfter((prev) => ({
                            ...prev,
                            [entry.id]: e.target.value,
                          }))
                        }
                      />
                      <button
                        type="button"
                        onClick={() => submitPendingAfter(entry)}
                        disabled={fillAfter.isPending}
                        className="shrink-0 rounded-[var(--radius)] bg-[var(--accent)] px-4 py-2 font-semibold text-[var(--on-accent)] disabled:opacity-50"
                      >
                        {fillAfter.isPending ? "Sparar…" : "Spara"}
                      </button>
                    </div>
                    {pendingErrorId === entry.id && (
                      <p
                        role="alert"
                        className="mt-2 text-sm font-medium text-[var(--warn)]"
                      >
                        Skriv NOx efter som en siffra, t.ex. 150.
                      </p>
                    )}
                    {pendingSaveErrorId === entry.id && (
                      <p
                        role="alert"
                        className="mt-2 text-sm font-medium text-[var(--warn)]"
                      >
                        Det gick inte att spara NOx efter — värdet är inte
                        sparat. Försök igen.
                        {pendingSaveErrorDetail
                          ? ` (Fel: ${pendingSaveErrorDetail})`
                          : ""}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* CO trend warning: CO climbing across the latest readings
            in a lane, still under 2 500 — amber, before the peak. */}
        {coTrendWarnings.map((warning) => (
          <p
            key={warning}
            role="alert"
            className="mt-4 rounded-[var(--radius)] border-2 border-[var(--warn)] bg-[var(--surface)] p-3 font-semibold leading-relaxed text-[var(--warn)]"
          >
            {warning}
          </p>
        ))}


        {/* Nyckeltal: Aktuell NOx, Brukets mål (tappable to change
            it right there) and CO-status, side by side above the
            curve. */}
        <KpiCards
          currentNox={currentNox}
          targetNox={targetNox}
          coStatus={coStatus}
                 greenLogCount={(() => {
          const isMg = (u?: string | null) => !u || u.toLowerCase().startsWith("mg");
          const fromReadings = readings.filter(
            (r) => isMg(r.unit) && r.nox_value <= targetNox
          ).length;
          const fromEntries = entries.filter((e) => {
            if (!isMg(e.unit)) return false;
            const v = e.nox_after ?? e.nox_before;
            return v != null && v <= targetNox;
          }).length;
          const computed = fromReadings + fromEntries;
          const saved = settingsQuery.data?.green_log_count ?? 0;
          return Math.max(computed, saved);
        })()}

        />

        {/* The NOx curve: the proof, coloured by who runs the boiler. */}
        <CurveSection
          entries={entries}
          readings={readings}
          shifts={shifts}
          myColorHex={myColor}
          targetNox={targetNox}
        />

        {/* AI förslag: one suggested next change, from the latest logs. */}
        <button
          type="button"
          onClick={openAiSuggestion}
          aria-expanded={aiOpen}
          className="mt-6 w-full rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3.5 text-lg font-semibold text-[var(--on-accent)] disabled:opacity-50"
        >
          AI förslag
        </button>
        <p className="mt-1.5 text-center text-sm text-[var(--dim)]">
          AI tittar på dina 3 senaste loggar och föreslår en ändring.
          Du bekräftar först att du är ansvarig.
        </p>

        {aiOpen && (
          <section
            aria-label="AI förslag"
            className="mt-4 rounded-[var(--radius)] border-2 border-[var(--accent)] bg-[var(--surface)] p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-semibold">AI förslag</h3>
              <span className="text-sm text-[var(--dim)]">
                Bara ett förslag — du avgör
              </span>
            </div>

            {aiConfirmed && aiCoWarning && (
              <p
                role="alert"
                className="mt-3 rounded-[var(--radius)] border-2 border-[var(--bad)] p-3 font-semibold leading-relaxed text-[var(--bad)]"
              >
                {aiCoWarning}
              </p>
            )}

            {!aiConfirmed ? (
              <div className="py-4">
                <p className="leading-relaxed">
                  AI-förslaget är bara en idé. Det är du som är operatör
                  och ansvarig för pannan — du avgör om förslaget ska
                  användas eller inte.
                </p>
                <button
                  type="button"
                  onClick={confirmAiResponsibility}
                  className="mt-4 w-full rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 text-lg font-semibold text-[var(--on-accent)]"
                >
                  OK — jag är ansvarig
                </button>
              </div>
            ) : getAiSuggestion.isPending || aiPhotoBusy ? (
              <p className="py-6 text-[var(--dim)]" role="status">
                {aiPhotoBusy
                  ? "Förbereder fotot…"
                  : "AI tittar på dina senaste loggar och tänker efter… det kan ta en liten stund."}
              </p>
            ) : aiError && !aiResult ? (
              <div className="py-4">
                <p role="alert" className="font-medium text-[var(--warn)]">
                  {aiError}
                </p>
                <button
                  type="button"
                  onClick={() => getAiSuggestion.mutate(aiPayload())}
                  className="mt-3 rounded-[var(--radius)] border border-[var(--border)] px-4 py-2 font-medium"
                >
                  Försök igen
                </button>
              </div>
            ) : aiResult ? (
              <div className="mt-2">
                <p className="text-xl font-semibold leading-snug">
                  {aiResult.headline}
                </p>
                {aiResult.stopped_filters.length > 0 && (
                  <p className="mt-3 rounded-[var(--radius)] border border-[var(--border)] p-3 leading-relaxed">
                    <span className="font-semibold">
                      {aiResult.stopped_filters
                        .map((f) => `Elfilter ${f}`)
                        .join(", ")}{" "}
                      står stilla.
                    </span>{" "}
                    Förslaget utgår bara från de filter som kör — det
                    stillastående filtrets CO- och O₂-värden är helt
                    ignorerade.
                  </p>
                )}
                <div className="mt-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3">
                  <p className="text-sm font-medium text-[var(--dim)]">
                    Gör så här
                  </p>
                  <p className="mt-1 text-base font-medium leading-relaxed">
                    {aiResult.suggestion}
                  </p>
                </div>
                <p className="mt-3 leading-relaxed">{aiResult.reasoning}</p>
                {/* The orange important-info box. It always carries
                    the air-pressure question as a reminder to check
                    the pressure of the air into the boiler (kPa):
                    high pressure can mean opening the dampers a bit
                    so the air spreads wider, low pressure can mean
                    throttling them. No fixed high/low limits are
                    stated — none have been set yet. */}
                <div className="mt-3 rounded-[var(--radius)] border border-[var(--warn)] p-3 leading-relaxed">
                  {aiResult.watch_out && (
                    <p>
                      <span className="font-semibold">Håll koll på: </span>
                      {aiResult.watch_out}
                    </p>
                  )}
                  <p className={aiResult.watch_out ? "mt-2" : undefined}>
                    <span className="font-semibold">
                      Är tryckena för luften som du vill ha dem? (kPa){" "}
                    </span>
                    Är trycket högt kan du behöva gå ut och öppna
                    spjällen lite, så att luften blir bredare. Är
                    trycket lågt kan du behöva gå och strypa spjällen.
                    Ha i åtanke att trycken kan ha stor påverkan på
                    körningen.
                  </p>
                </div>
                {aiResult.wait_note && (
                  <p className="mt-3 leading-relaxed text-[var(--dim)]">
                    <span className="font-semibold text-[var(--text)]">
                      Vänta och se:{" "}
                    </span>
                    {aiResult.wait_note}
                  </p>
                )}
                {aiError && (
                  <p role="alert" className="mt-3 text-sm font-medium text-[var(--warn)]">
                    {aiError}
                  </p>
                )}
                <p className="mt-3 text-sm text-[var(--dim)]">
                  {aiResult.based_on} Inget ändras automatiskt, och det
                  är du som är operatör och ansvarig — gör du ändringen,
                  logga den som vanligt så syns resultatet i kurvan.
                </p>
              </div>
            ) : (
              <p className="py-4 text-[var(--dim)]">
                Ingen data att utgå från än.
              </p>
            )}

            {aiConfirmed && (
              <>
            {!photoBanMode && (
              <>
            <input
              ref={aiPhotoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              aria-label="Välj foto av processbilden för AI-förslaget"
              onChange={onAiPhotoPicked}
            />
            <input
              ref={aiPhoto2InputRef}
              type="file"
              accept="image/*"
              className="hidden"
              aria-label="Välj foto av lufttrycken för AI-förslaget"
              onChange={onAiPhoto2Picked}
            />
            {aiPhotoPreview && (
              <img
                src={aiPhotoPreview}
                alt="Ditt foto av processbilden"
                className="mt-3 max-h-64 w-full rounded-[var(--radius)] border border-[var(--border)] object-contain"
              />
            )}
            {aiPhoto2Preview && (
              <img
                src={aiPhoto2Preview}
                alt="Ditt foto av lufttrycken in i pannan"
                className="mt-3 max-h-64 w-full rounded-[var(--radius)] border border-[var(--border)] object-contain"
              />
            )}
              </>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              {!photoBanMode && (
                <>
              <button
                type="button"
                disabled={getAiSuggestion.isPending || aiPhotoBusy}
                onClick={() => setCameraTarget("ai")}
                className="flex-1 rounded-[var(--radius)] border border-[var(--border)] px-4 py-2.5 font-semibold disabled:opacity-50"
              >
                Förfina med processbild
              </button>
              <button
                type="button"
                disabled={getAiSuggestion.isPending || aiPhotoBusy}
                onClick={() => setCameraTarget("ai2")}
                className="flex-1 rounded-[var(--radius)] border border-[var(--border)] px-4 py-2.5 font-semibold disabled:opacity-50"
              >
                Foto av lufttrycken (valfritt)
              </button>
              <button
                type="button"
                disabled={getAiSuggestion.isPending || aiPhotoBusy}
                onClick={() => aiPhotoInputRef.current?.click()}
                className="flex-1 rounded-[var(--radius)] border border-[var(--border)] px-4 py-2.5 font-semibold disabled:opacity-50"
              >
                Processbild från galleri / filer
              </button>
              <button
                type="button"
                disabled={getAiSuggestion.isPending || aiPhotoBusy}
                onClick={() => aiPhoto2InputRef.current?.click()}
                className="flex-1 rounded-[var(--radius)] border border-[var(--border)] px-4 py-2.5 font-semibold disabled:opacity-50"
              >
                Lufttryck från galleri / filer
              </button>
                </>
              )}
              <button
                type="button"
                disabled={getAiSuggestion.isPending || aiPhotoBusy}
                onClick={() => getAiSuggestion.mutate(aiPayload())}
                className="flex-1 rounded-[var(--radius)] border border-[var(--border)] px-4 py-2.5 font-semibold disabled:opacity-50"
              >
                Nytt förslag
              </button>
            </div>
            <p className="mt-2 text-sm text-[var(--dim)]">
              {photoBanMode
                ? "Fotoförbud-läge är på, så förslaget bygger bara på dina loggade värden i text."
                : "Med en färsk processbild får AI nuläget också. Ett andra foto av lufttrycken in i pannan är valfritt — finns båda läser AI båda, annars räcker det med ett. Foton sparas inte — de används bara till förslaget."}
            </p>
              </>
            )}
            <button
              type="button"
              onClick={closeAiSuggestion}
              className="mt-3 w-full rounded-[var(--radius)] border border-[var(--border)] px-4 py-2 font-medium"
            >
              Stäng
            </button>
          </section>
        )}

        {/* Log a shift start or a single reading for the curve. */}
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              setShiftForm({
                when: localInputValue(new Date()),
                firstOperator: "other",
                team: myTeam,
                startNox: "",
                unit: "mg/Nm³",
                note: "",
              });
              setShiftError("");
              setShiftFormOpen(true);
            }}
            className="flex-1 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-semibold"
          >
            Logga pass-start
          </button>
          <button
            type="button"
            onClick={openNewReading}
            className="flex-1 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-semibold"
          >
            Logga avläsning
          </button>
          {!photoBanMode && (
          <button
            type="button"
            onClick={() => {
              setPhotoError("");
              setPhotoNotice("");
              setPhotoOpen(true);
            }}
            aria-expanded={photoOpen}
            className="flex-1 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-semibold"
          >
            Logga med foto
          </button>
          )}
        </div>

        {!photoBanMode && photoOpen && (
          <section
            aria-label="Logga med foto"
            className="mt-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
          >
            <h3 className="text-lg font-semibold">Logga med foto</h3>
            <p className="mt-1 text-sm text-[var(--dim)]">
              Fota processbilden i kontrollrummet. Appen läser av NOx och
              O₂ — även den blåa O₂-styrningen uppe till höger — och fyller
              i avläsningen åt dig. Du kontrollerar alltid värdena innan
              något sparas, och fotot sparas inte.
            </p>
            <div className="mt-4">
              <span className={labelCls}>Kör du själv?</span>
              <div className="flex gap-2" role="group" aria-label="Kör du själv">
                <button
                  type="button"
                  aria-pressed={photoSelf === true}
                  onClick={() => setPhotoSelf(true)}
                  className={`flex-1 rounded-[var(--radius)] border px-4 py-3 font-semibold ${photoSelf === true ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]" : "border-[var(--border)]"}`}
                >
                  <OperatorSwatch op="me" /> Ja — jag kör
                </button>
                <button
                  type="button"
                  aria-pressed={photoSelf === false}
                  onClick={() => setPhotoSelf(false)}
                  className={`flex-1 rounded-[var(--radius)] border px-4 py-3 font-semibold ${photoSelf === false ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]" : "border-[var(--border)]"}`}
                >
                  <OperatorSwatch op="other" /> Nej — Op2
                </button>
              </div>
            </div>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              aria-label="Välj foto av processbilden"
              onChange={onPhotoPicked}
            />
            <button
              type="button"
              disabled={photoSelf == null || photoBusy || readPhoto.isPending}
              onClick={() => setCameraTarget("log")}
              className="mt-4 w-full rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 font-semibold text-[var(--on-accent)] disabled:opacity-50"
            >
              {readPhoto.isPending
                ? "Läser av fotot…"
                : photoBusy
                  ? "Förbereder fotot…"
                  : "Ta foto av processbilden (bakkamera)"}
            </button>
            <button
              type="button"
              disabled={photoSelf == null || photoBusy || readPhoto.isPending}
              onClick={() => photoInputRef.current?.click()}
              className="mt-2 w-full rounded-[var(--radius)] border border-[var(--border)] px-4 py-3 font-semibold disabled:opacity-50"
            >
              Välj från galleri / filer
            </button>
            {photoSelf == null && (
              <p className="mt-2 text-sm text-[var(--dim)]">
                Välj först om du kör själv eller inte — det avgör om
                avläsningen ritas i din färg eller i vitt (Op2) på kurvan.
                Op2 = Operatör 2.
              </p>
            )}
            {photoPreview && (
              <img
                src={photoPreview}
                alt="Ditt foto av processbilden"
                className="mt-3 max-h-64 w-full rounded-[var(--radius)] border border-[var(--border)] object-contain"
              />
            )}
            {photoError && (
              <p role="alert" className="mt-3 text-sm font-medium text-[var(--warn)]">
                {photoError}
              </p>
            )}
            <button
              type="button"
              onClick={closePhoto}
              className="mt-3 w-full rounded-[var(--radius)] border border-[var(--border)] px-4 py-2 font-medium"
            >
              Avbryt
            </button>
          </section>
        )}

        {shiftFormOpen && (
          <form
            onSubmit={submitShift}
            className="mt-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
          >
            <h3 className="text-lg font-semibold">Pass-start</h3>
            <p className="mt-1 text-sm text-[var(--dim)]">
              När passet börjar och vem som kör pannan först. Passet följer
              schemat: vardagar 05:30–13:30, 13:30–21:30 och 21:30–05:30
              med byte 10:00, 18:00 och 02:00; helger 05:30–17:30 och
              17:30–05:30 med byte 12:00 och 00:00. Startvärdet ritas
              vitt på kurvan.
            </p>
            <div className="mt-4">
              <label htmlFor="shift-when" className={labelCls}>Passet börjar</label>
              <input
                id="shift-when"
                type="datetime-local"
                className={inputCls}
                value={shiftForm.when}
                onChange={(e) => setShiftForm({ ...shiftForm, when: e.target.value })}
              />
              {(() => {
                const entered = new Date(shiftForm.when);
                if (Number.isNaN(entered.getTime())) return null;
                const t = shiftTiming(entered.toISOString());
                return (
                  <p className="mt-1 text-sm text-[var(--dim)]">
                    Pass enligt schemat: {dayTimeFmt.format(t.start)} →{" "}
                    {fmtTime(t.end)}, byte {fmtTime(t.swap)}.
                  </p>
                );
              })()}
            </div>
            <div className="mt-4">
              <span className={labelCls}>Vem kör först?</span>
              <p className="mb-2 text-sm text-[var(--dim)]">
                Op2 = Operatör 2, den andra operatören på passet.
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Vem kör först">
                <button
                  type="button"
                  aria-pressed={shiftForm.firstOperator === "other"}
                  onClick={() => setShiftForm({ ...shiftForm, firstOperator: "other" })}
                  className={`rounded-full border px-3 py-2 text-sm font-medium ${shiftForm.firstOperator === "other" ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]" : "border-[var(--border)]"}`}
                >
                  <OperatorSwatch op="other" /> Op2 — jag är ute först
                </button>
                <button
                  type="button"
                  aria-pressed={shiftForm.firstOperator === "me"}
                  onClick={() => setShiftForm({ ...shiftForm, firstOperator: "me" })}
                  className={`rounded-full border px-3 py-2 text-sm font-medium ${shiftForm.firstOperator === "me" ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]" : "border-[var(--border)]"}`}
                >
                  <OperatorSwatch op="me" /> Jag kör först
                </button>
              </div>
            </div>
            <div className="mt-4">
              <span className={labelCls}>Skiftlag</span>
              <p className="mb-2 text-sm text-[var(--dim)]">
                Vilket av brukets sex skiftlag (A–F) passet tillhör.
                Förifyllt med ditt eget lag — ändra om passet är ett
                annat lags.
              </p>
              <TeamPicker
                value={shiftForm.team}
                onPick={(team) => setShiftForm({ ...shiftForm, team })}
              />
            </div>
            <div className="mt-4 grid grid-cols-[1fr_auto] items-end gap-3">
              <div>
                <label htmlFor="shift-start-nox" className={labelCls}>NOx vid start (om du vill)</label>
                <p className="mb-1 text-sm text-[var(--dim)]">
                  Blir också baslinjen i Miljöförtjänst för passet.
                </p>
                <input
                  {...FIELDS.addShift.startNox}
                  id="shift-start-nox"
                  step="any"
                  inputMode="decimal"
                  className={`${inputCls} font-mono tabular-nums`}
                  placeholder="t.ex. 148"
                  value={shiftForm.startNox}
                  onChange={(e) => setShiftForm({ ...shiftForm, startNox: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="shift-unit" className={labelCls}>Enhet</label>
                <select
                  id="shift-unit"
                  className={inputCls}
                  value={shiftForm.unit}
                  onChange={(e) =>
                    setShiftForm({ ...shiftForm, unit: e.target.value === "ppm" ? "ppm" : "mg/Nm³" })
                  }
                >
                  <option value="mg/Nm³">mg/Nm³</option>
                  <option value="ppm">ppm</option>
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label htmlFor="shift-note" className={labelCls}>Anteckning (om du vill)</label>
              <input
                {...FIELDS.addShift.note}
                id="shift-note"
                type="text"
                className={inputCls}
                value={shiftForm.note}
                onChange={(e) => setShiftForm({ ...shiftForm, note: e.target.value })}
              />
            </div>
            {shiftError && (
              <p role="alert" className="mt-3 text-sm font-medium text-[var(--warn)]">
                {shiftError}
              </p>
            )}
            <div className="mt-4 flex gap-3 pb-safe">
              <button
                type="submit"
                disabled={saveShift.isPending}
                className="flex-1 rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 font-semibold text-[var(--on-accent)] disabled:opacity-50"
              >
                {saveShift.isPending ? "Sparar…" : "Spara pass-start"}
              </button>
              <button
                type="button"
                onClick={() => setShiftFormOpen(false)}
                className="rounded-[var(--radius)] border border-[var(--border)] px-4 py-3 font-medium"
              >
                Avbryt
              </button>
            </div>
          </form>
        )}

        {readingFormOpen && (
          <form
            onSubmit={submitReading}
            className="mt-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
          >
            <h3 className="text-lg font-semibold">
              {editingReadingId != null ? "Ändra avläsning" : "Ny avläsning"}
            </h3>
            <p className="mt-1 text-sm text-[var(--dim)]">
              Ett enskilt NOx-värde till kurvan — vid passets start, eller
              som Op2 medan du inte kör. Du kan fylla i allt nedan också:
              O₂, last, elfilter och lut följer med avläsningen, utan att
              något behöver ha ändrats.
            </p>
            {photoNotice && (
              <p
                role="status"
                className="mt-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm font-medium"
              >
                {photoNotice}
                {readingForm.note.includes("O₂-börvärde") &&
                  " O₂-styrningens börvärde hamnade i anteckningen nedan."}
              </p>
            )}
            <div className="mt-4 grid grid-cols-[1fr_auto] items-end gap-3">
              <div>
                <label htmlFor="reading-value" className={labelCls}>NOx</label>
                <input
                  {...FIELDS.addReading.noxValue}
                  id="reading-value"
                  step="any"
                  inputMode="decimal"
                  autoFocus
                  className={`${inputCls} font-mono tabular-nums`}
                  placeholder="t.ex. 148"
                  value={readingForm.value}
                  onChange={(e) => setReadingForm({ ...readingForm, value: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="reading-unit" className={labelCls}>Enhet</label>
                <select
                  id="reading-unit"
                  className={inputCls}
                  value={readingForm.unit}
                  onChange={(e) =>
                    setReadingForm({ ...readingForm, unit: e.target.value === "ppm" ? "ppm" : "mg/Nm³" })
                  }
                >
                  <option value="mg/Nm³">mg/Nm³</option>
                  <option value="ppm">ppm</option>
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label htmlFor="reading-when" className={labelCls}>Datum och tid</label>
              <input
                id="reading-when"
                type="datetime-local"
                className={inputCls}
                value={readingForm.when}
                onChange={(e) => setReadingForm({ ...readingForm, when: e.target.value })}
              />
            </div>
            <div className="mt-4">
              <span className={labelCls}>Vem kör pannan?</span>
              <p className="mb-2 text-sm text-[var(--dim)]">
                Op2 = Operatör 2, den andra operatören på passet.
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Vem kör pannan">
                {(
                  [
                    ["start", "Pass-start (vit)"],
                    ["other", "Op2 (vit)"],
                    ["me", "Jag kör (din färg)"],
                  ] as [Operator, string][]
                ).map(([op, label]) => (
                  <button
                    key={op}
                    type="button"
                    aria-pressed={readingForm.operator === op}
                    onClick={() => setReadingForm({ ...readingForm, operator: op })}
                    className={`rounded-full border px-3 py-2 text-sm font-medium ${readingForm.operator === op ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]" : "border-[var(--border)]"}`}
                  >
                    <OperatorSwatch op={op} /> {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4">
              <OilToggle
                id="reading-oil"
                checked={readingForm.oilActive}
                onChange={(value) =>
                  setReadingForm({ ...readingForm, oilActive: value })
                }
              />
            </div>
            <div className="mt-4">
              <button
                type="button"
                onClick={copyLoadLiquorToReading}
                className="w-full rounded-[var(--radius)] border border-[var(--border)] px-4 py-2.5 font-medium"
              >
                Hämta last och lut från senaste logg
              </button>
              {readingCopyNotice && (
                <p role="status" className="mt-2 text-sm text-[var(--dim)]">
                  {readingCopyNotice}
                </p>
              )}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="reading-o2" className={labelCls}>O₂ % (om du vill)</label>
                <input
                  {...FIELDS.addReading.o2}
                  id="reading-o2"
                  step="any"
                  inputMode="decimal"
                  className={`${inputCls} font-mono tabular-nums`}
                  placeholder="—"
                  value={readingForm.o2}
                  onChange={(e) => setReadingForm({ ...readingForm, o2: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="reading-load-pct" className={labelCls}>Last % (om du vill)</label>
                <input
                  {...FIELDS.addReading.loadPct}
                  id="reading-load-pct"
                  step="any"
                  inputMode="decimal"
                  className={`${inputCls} font-mono tabular-nums`}
                  placeholder="t.ex. 85"
                  value={readingForm.loadPct}
                  onChange={(e) => setReadingForm({ ...readingForm, loadPct: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="reading-load-tsd" className={labelCls}>Last, ton TS/dygn (om du vill)</label>
                <input
                  {...FIELDS.addReading.loadTsd}
                  id="reading-load-tsd"
                  step="any"
                  inputMode="decimal"
                  className={`${inputCls} font-mono tabular-nums`}
                  placeholder="t.ex. 2400"
                  value={readingForm.loadTsd}
                  onChange={(e) => setReadingForm({ ...readingForm, loadTsd: e.target.value })}
                />
              </div>
            </div>

            <fieldset className="mt-5">
              <legend className="text-base font-semibold">Lut (om du vill)</legend>
              <p className="mt-1 text-sm text-[var(--dim)]">
                TS-halten (torrhalten) på luten i % och lutens temperatur i °C.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reading-liquor-ts" className={labelCls}>TS-halt lut %</label>
                  <input
                    {...FIELDS.addReading.liquorTsPct}
                    id="reading-liquor-ts"
                    step="any"
                    inputMode="decimal"
                    className={`${inputCls} font-mono tabular-nums`}
                    placeholder="t.ex. 81,5"
                    value={readingForm.liquorTsPct}
                    onChange={(e) => setReadingForm({ ...readingForm, liquorTsPct: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="reading-liquor-temp" className={labelCls}>Luttemp °C</label>
                  <input
                    {...FIELDS.addReading.liquorTemp}
                    id="reading-liquor-temp"
                    step="any"
                    inputMode="decimal"
                    className={`${inputCls} font-mono tabular-nums`}
                    placeholder="t.ex. 115"
                    value={readingForm.liquorTemp}
                    onChange={(e) => setReadingForm({ ...readingForm, liquorTemp: e.target.value })}
                  />
                </div>
              </div>
            </fieldset>

            <fieldset className="mt-5">
              <legend className="text-base font-semibold">Elfilter — O₂ och CO (om du vill)</legend>
              <p className="mt-1 text-sm text-[var(--dim)]">
                Som på skärmen i kontrollrummet: O₂ i % och CO i ppm för varje elfilter.
              </p>

              <div className="mt-3 space-y-4">
                <div>
                  <p className="text-sm font-semibold">Elfilter Norr</p>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="reading-esp-north-o2" className={labelCls}>O₂ %</label>
                      <input
                        {...FIELDS.addReading.espNorthO2}
                        id="reading-esp-north-o2"
                        step="any"
                        inputMode="decimal"
                        className={`${inputCls} font-mono tabular-nums`}
                        placeholder="t.ex. 2,7"
                        value={readingForm.espNorthO2}
                        onChange={(e) => setReadingForm({ ...readingForm, espNorthO2: e.target.value })}
                      />
                    </div>
                    <div>
                      <label htmlFor="reading-esp-north-co" className={labelCls}>CO ppm</label>
                      <input
                        {...FIELDS.addReading.espNorthCo}
                        id="reading-esp-north-co"
                        step="any"
                        inputMode="decimal"
                        className={`${inputCls} font-mono tabular-nums ${isHighCoText(readingForm.espNorthCo) ? "font-bold text-[var(--bad)]" : ""}`}
                        placeholder="t.ex. 90"
                        value={readingForm.espNorthCo}
                        onChange={(e) => setReadingForm({ ...readingForm, espNorthCo: e.target.value })}
                      />
                      {isHighCoText(readingForm.espNorthCo) && <HighCoWarning />}
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-semibold">Elfilter Mitten</p>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="reading-esp-mid-o2" className={labelCls}>O₂ %</label>
                      <input
                        {...FIELDS.addReading.espMidO2}
                        id="reading-esp-mid-o2"
                        step="any"
                        inputMode="decimal"
                        className={`${inputCls} font-mono tabular-nums`}
                        placeholder="t.ex. 2,7"
                        value={readingForm.espMidO2}
                        onChange={(e) => setReadingForm({ ...readingForm, espMidO2: e.target.value })}
                      />
                    </div>
                    <div>
                      <label htmlFor="reading-esp-mid-co" className={labelCls}>CO ppm</label>
                      <input
                        {...FIELDS.addReading.espMidCo}
                        id="reading-esp-mid-co"
                        step="any"
                        inputMode="decimal"
                        className={`${inputCls} font-mono tabular-nums ${isHighCoText(readingForm.espMidCo) ? "font-bold text-[var(--bad)]" : ""}`}
                        placeholder="t.ex. 256"
                        value={readingForm.espMidCo}
                        onChange={(e) => setReadingForm({ ...readingForm, espMidCo: e.target.value })}
                      />
                      {isHighCoText(readingForm.espMidCo) && <HighCoWarning />}
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-semibold">Elfilter Söder</p>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="reading-esp-south-o2" className={labelCls}>O₂ %</label>
                      <input
                        {...FIELDS.addReading.espSouthO2}
                        id="reading-esp-south-o2"
                        step="any"
                        inputMode="decimal"
                        className={`${inputCls} font-mono tabular-nums`}
                        placeholder="t.ex. 2,4"
                        value={readingForm.espSouthO2}
                        onChange={(e) => setReadingForm({ ...readingForm, espSouthO2: e.target.value })}
                      />
                    </div>
                    <div>
                      <label htmlFor="reading-esp-south-co" className={labelCls}>CO ppm</label>
                      <input
                        {...FIELDS.addReading.espSouthCo}
                        id="reading-esp-south-co"
                        step="any"
                        inputMode="decimal"
                        className={`${inputCls} font-mono tabular-nums ${isHighCoText(readingForm.espSouthCo) ? "font-bold text-[var(--bad)]" : ""}`}
                        placeholder="t.ex. 2013"
                        value={readingForm.espSouthCo}
                        onChange={(e) => setReadingForm({ ...readingForm, espSouthCo: e.target.value })}
                      />
                      {isHighCoText(readingForm.espSouthCo) && <HighCoWarning />}
                    </div>
                  </div>
                </div>
              </div>
            </fieldset>

            <div className="mt-4">
              <label htmlFor="reading-note" className={labelCls}>Anteckning (om du vill)</label>
              <input
                {...FIELDS.addReading.note}
                id="reading-note"
                type="text"
                className={inputCls}
                value={readingForm.note}
                onChange={(e) => setReadingForm({ ...readingForm, note: e.target.value })}
              />
            </div>
            {readingError && (
              <p role="alert" className="mt-3 text-sm font-medium text-[var(--warn)]">
                {readingError}
              </p>
            )}
            <div className="mt-4 flex gap-3 pb-safe">
              <button
                type="submit"
                disabled={saveReading.isPending}
                className="flex-1 rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 font-semibold text-[var(--on-accent)] disabled:opacity-50"
              >
                {saveReading.isPending ? "Sparar…" : "Spara avläsning"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setReadingFormOpen(false);
                  setEditingReadingId(null);
                  setPhotoNotice("");
                }}
                className="rounded-[var(--radius)] border border-[var(--border)] px-4 py-3 font-medium"
              >
                Avbryt
              </button>
            </div>
          </form>
        )}

        {/* Latest result: the proof, at a glance. The whole box folds
            away behind its Info / Stäng button, like the lists below. */}
        <section aria-label="Senaste trimning" className="pt-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className="text-sm font-medium text-[var(--dim)]">Senaste trimning</p>
            <button
              type="button"
              onClick={() => setLatestTrimOpen((v) => !v)}
              aria-expanded={latestTrimOpen}
              aria-controls="senaste-trimning-ruta"
              aria-label={
                latestTrimOpen
                  ? "Dölj senaste trimningen"
                  : "Visa senaste trimningen"
              }
              className="ml-auto inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1.5 text-sm font-medium"
            >
              {latestTrimOpen ? (
                <span aria-hidden="true" className="text-base leading-none">
                  ✕
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="flex h-5 w-5 items-center justify-center rounded-full border border-current font-serif text-sm italic leading-none"
                >
                  i
                </span>
              )}
              {latestTrimOpen ? "Stäng" : "Info"}
            </button>
          </div>
          {latestTrimOpen && (
          <div id="senaste-trimning-ruta">
          {entriesQuery.isPending ? (
            <p className="py-8 text-[var(--dim)]">Laddar loggen…</p>
          ) : entriesQuery.isError ? (
            <div className="py-6">
              <p className="text-[var(--warn)]">Loggen kunde inte laddas.</p>
              <button
                type="button"
                onClick={() => entriesQuery.refetch()}
                className="mt-3 rounded-[var(--radius)] border border-[var(--border)] px-4 py-2 font-medium"
              >
                Försök igen
              </button>
            </div>
          ) : latest ? (
            <div className="mt-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-5">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono">
                <span className="text-4xl font-semibold tabular-nums">
                  {fmtNum(latest.nox_before)}
                </span>
                <span className="text-2xl text-[var(--dim)]" aria-hidden="true">→</span>
                <span className="sr-only">blev</span>
                {effectiveNoxAfter(latest) != null ? (
                  <>
                    <span className="text-4xl font-semibold tabular-nums">
                      {fmtNum(effectiveNoxAfter(latest) ?? 0)}
                    </span>
                    <span className="text-lg text-[var(--dim)]">
                      {latest.unit}
                      {isAutoNoxAfter(latest) ? " (auto)" : ""}
                    </span>
                    {pctOf(latest.nox_before, effectiveNoxAfter(latest) ?? 0) != null && (
                      <span
                        className="ml-auto text-2xl font-semibold tabular-nums"
                        style={{ color: deltaColor((effectiveNoxAfter(latest) ?? 0) - latest.nox_before) }}
                      >
                        {fmtPct(pctOf(latest.nox_before, effectiveNoxAfter(latest) ?? 0) ?? 0)}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="font-sans text-lg font-medium text-[var(--warn)]">
                    väntar på NOx efter
                  </span>
                )}
              </div>
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={toggleLatestInfo}
                  aria-expanded={latestInfoOpen}
                  aria-controls="senaste-trimning-info"
                  aria-label={
                    latestInfoOpen
                      ? "Dölj info om senaste trimningen"
                      : "Visa info om senaste trimningen"
                  }
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1.5 text-sm font-medium"
                >
                  {latestInfoOpen ? (
                    <span aria-hidden="true" className="text-base leading-none">
                      ✕
                    </span>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex h-5 w-5 items-center justify-center rounded-full border border-current font-serif text-sm italic leading-none"
                    >
                      i
                    </span>
                  )}
                  {latestInfoOpen ? "Stäng" : "Info"}
                </button>
              </div>
              {latestInfoOpen && (
                <div id="senaste-trimning-info">
                  <p className="mt-3 text-lg font-medium">{latest.change}</p>
                  {latest.oil_active && (
                    <p className="mt-1 text-sm font-medium text-[var(--warn)]">
                      Olja på pannan (stödeldning) — räknas inte in i
                      snitt-NOx i Skifttoppen.
                    </p>
                  )}
                  <p className="mt-1 text-sm text-[var(--dim)]">
                    {fmtWhen(latest.occurred_at)}
                    {effectiveNoxAfter(latest) != null && (
                      <>
                        {" · "}
                        {fmtSigned((effectiveNoxAfter(latest) ?? 0) - latest.nox_before)} {latest.unit}
                        {isAutoNoxAfter(latest) &&
                          " · eftervärdet är automatiskt hämtat från vanlig loggning"}
                      </>
                    )}
                  </p>
                  {effectiveNoxAfter(latest) == null && (
                    <p className="mt-1 text-sm text-[var(--dim)]">
                      NOx efter syns inte direkt — pannan tar ungefär 50 minuter
                      på sig. Logga NOx som vanligt så hämtas eftervärdet
                      automatiskt, eller fyll i det i loggen nedan.
                    </p>
                  )}
                  {contextParts(latest, false).length > 0 && (
                    <p className="mt-1 text-sm text-[var(--dim)]">
                      {contextParts(latest, false).join(" · ")}
                    </p>
                  )}
                  <EspReadings entry={latest} />
                </div>
              )}
            </div>
          ) : (
            <div className="mt-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-5">
              <p className="text-lg font-medium">Inga trimningar loggade än</p>
              <p className="mt-1 text-[var(--dim)]">
                När du gör en justering på pannan: skriv in vad du ändrade och
                NOx före. NOx efter syns först efter ungefär 50 minuter —
                lämna det tomt och fyll i det senare, direkt i loggen.
              </p>
            </div>
          )}
          </div>
          )}
        </section>

        {/* Running stats across the whole log. */}
        {entries.length > 0 && (
          <>
          <section
            aria-label="Sammanställning"
            className="mt-4 grid grid-cols-3 gap-3"
          >
            <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3">
              <p className="font-mono text-2xl font-semibold tabular-nums">{entries.length}</p>
              <p className="text-sm text-[var(--dim)]">trimningar</p>
            </div>
            <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3">
              <p
                className="font-mono text-2xl font-semibold tabular-nums"
                style={{ color: avgPct != null ? deltaColor(avgPct) : undefined }}
              >
                {avgPct != null ? fmtPct(avgPct) : "—"}
              </p>
              <p className="text-sm text-[var(--dim)]">snitt per trimning</p>
            </div>
            <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3">
              <p
                className="font-mono text-2xl font-semibold tabular-nums"
                style={{ color: bestPct != null ? deltaColor(bestPct) : undefined }}
              >
                {bestPct != null ? fmtPct(bestPct) : "—"}
              </p>
              <p className="text-sm text-[var(--dim)]">bästa sänkning</p>
            </div>
          </section>
          {pendingCount > 0 && (
            <button
              type="button"
              onClick={goToPendingAfter}
              aria-label="Gå till trimningen som väntar på NOx efter och fyll i värdet"
              className="mt-2 block w-full py-1 text-left text-sm font-medium text-[var(--warn)]"
            >
              {pendingCount}{" "}
              {pendingCount === 1 ? "trimning väntar" : "trimningar väntar"}{" "}
              på NOx efter —{" "}
              <span className="font-bold underline underline-offset-2">
                klicka här
              </span>{" "}
              för att fylla i värdet när det har visat sig.
            </button>
          )}
          </>
        )}

        {(readings.length > 0 || shifts.length > 0) && (
          <section aria-label="Avläsningar och pass" className="mt-6">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h3 className="text-base font-semibold">Avläsningar &amp; pass</h3>
              <button
                type="button"
                onClick={() => setReadingsListOpen((v) => !v)}
                aria-expanded={readingsListOpen}
                aria-controls="avlasningar-pass-lista"
                aria-label={
                  readingsListOpen
                    ? "Dölj avläsningar och pass"
                    : "Visa avläsningar och pass"
                }
                className="ml-auto inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1.5 text-sm font-medium"
              >
                {readingsListOpen ? (
                  <span aria-hidden="true" className="text-base leading-none">
                    ✕
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 items-center justify-center rounded-full border border-current font-serif text-sm italic leading-none"
                  >
                    i
                  </span>
                )}
                {readingsListOpen ? "Stäng" : "Info"}
              </button>
            </div>
            {readingsListOpen && (
            <div id="avlasningar-pass-lista" className="mt-3">
              <HistoryRangeButtons
                range={readingsRange}
                onChange={setReadingsRange}
                showShift={shifts.length > 0}
                ariaLabel="Period för avläsningar och pass"
              />
              {visibleShifts.length === 0 && visibleReadings.length === 0 ? (
                <p className="mt-3 text-[var(--dim)]">
                  Inga avläsningar eller pass {historyRangeLabel(readingsRange)}.
                  {readingsRange !== "all" &&
                    " Välj en längre period ovan för att hämta äldre historik."}
                </p>
              ) : (
              <ul className="mt-3 space-y-2">
              {visibleShifts.map((s) => {
                const timing = shiftTiming(s.start_at);
                return (
                  <li
                    key={`shift-${s.id}`}
                    className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                  >
                    <span className="font-medium">
                      Pass: {dayTimeFmt.format(timing.start)} → {fmtTime(timing.end)}
                    </span>
                    {s.shift_team != null && (
                      <span className="font-medium">Skiftlag {s.shift_team}</span>
                    )}
                    <span className="text-[var(--dim)]">
                      {s.first_operator === "me" ? "Du kör" : "Op2"} först,
                      byte {fmtTime(timing.swap)} ({fmtNum(timing.firstHours)} + {fmtNum(timing.secondHours)} tim)
                    </span>
                    {confirmDeleteShiftId === s.id ? (
                      <span className="ml-auto flex items-center gap-2">
                        <span className="font-medium">Ta bort?</span>
                        <button
                          type="button"
                          onClick={() => removeShift.mutate(s.id)}
                          disabled={removeShift.isPending}
                          className="rounded-[var(--radius)] bg-[var(--warn)] px-2 py-1 font-medium text-[var(--bg)] disabled:opacity-50"
                        >
                          Ja
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteShiftId(null)}
                          className="rounded-[var(--radius)] border border-[var(--border)] px-2 py-1 font-medium"
                        >
                          Avbryt
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteShiftId(s.id)}
                        className="ml-auto rounded-[var(--radius)] border border-[var(--border)] px-2 py-1 font-medium"
                      >
                        Ta bort pass
                      </button>
                    )}
                  </li>
                );
              })}
              {visibleReadings.map((r) => (
                <li
                  key={`reading-${r.id}`}
                  className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                >
                  <span>
                    <OperatorSwatch op={r.operator} />
                    <span className="font-medium">{operatorLabel(r.operator)}</span>
                  </span>
                  <span className="font-mono tabular-nums">
                    {fmtNum(r.nox_value)} {r.unit}
                  </span>
                  {r.oil_active && (
                    <span className="font-medium text-[var(--warn)]">
                      Olja på pannan
                    </span>
                  )}
                  <span className="text-[var(--dim)]">{fmtWhen(r.occurred_at)}</span>
                  {r.note && <span className="text-[var(--dim)]">{r.note}</span>}
                  {(contextParts(r, false).length > 0 ||
                    espFilters(r).length > 0) && (
                    <div className="basis-full">
                      {contextParts(r, false).length > 0 && (
                        <p className="text-[var(--dim)]">
                          {contextParts(r, false).join(" · ")}
                        </p>
                      )}
                      <EspReadings entry={r} />
                    </div>
                  )}
                  {confirmDeleteReadingId === r.id ? (
                    <span className="ml-auto flex items-center gap-2">
                      <span className="font-medium">Ta bort?</span>
                      <button
                        type="button"
                        onClick={() => removeReading.mutate(r.id)}
                        disabled={removeReading.isPending}
                        className="rounded-[var(--radius)] bg-[var(--warn)] px-2 py-1 font-medium text-[var(--bg)] disabled:opacity-50"
                      >
                        Ja
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteReadingId(null)}
                        className="rounded-[var(--radius)] border border-[var(--border)] px-2 py-1 font-medium"
                      >
                        Avbryt
                      </button>
                    </span>
                  ) : (
                    <span className="ml-auto flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEditReading(r)}
                        className="rounded-[var(--radius)] border border-[var(--border)] px-2 py-1 font-medium"
                      >
                        Ändra
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteReadingId(r.id)}
                        className="rounded-[var(--radius)] border border-[var(--border)] px-2 py-1 font-medium"
                      >
                        Ta bort
                      </button>
                    </span>
                  )}
                </li>
              ))}
              </ul>
              )}
            </div>
            )}
          </section>
        )}

        {/* Add / edit form. */}
        {!formOpen ? (
          <button
            type="button"
            onClick={openNew}
            className="mt-5 w-full rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 text-lg font-semibold text-[var(--on-accent)]"
          >
            Logga trimning
          </button>
        ) : (
          <form
            onSubmit={submit}
            className="mt-5 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
          >
            <h2 className="text-lg font-semibold">
              {editingId != null ? "Ändra trimning" : "Ny trimning"}
            </h2>

            <div className="mt-4 grid grid-cols-[1fr_1fr_auto] items-end gap-3">
              <div>
                <label htmlFor="nox-before" className={labelCls}>NOx före</label>
                <input
                  {...FIELDS.addEntry.noxBefore}
                  id="nox-before"
                  step="any"
                  inputMode="decimal"
                  autoFocus
                  className={`${inputCls} font-mono tabular-nums`}
                  placeholder="—"
                  value={form.before}
                  onChange={(e) => setForm({ ...form, before: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="nox-after" className={labelCls}>NOx efter (om du vill)</label>
                <input
                  {...FIELDS.addEntry.noxAfter}
                  id="nox-after"
                  step="any"
                  inputMode="decimal"
                  className={`${inputCls} font-mono tabular-nums`}
                  placeholder="senare"
                  value={form.after}
                  onChange={(e) => setForm({ ...form, after: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="unit" className={labelCls}>Enhet</label>
                <select
                  id="unit"
                  className={inputCls}
                  value={form.unit}
                  onChange={(e) =>
                    setForm({ ...form, unit: e.target.value === "ppm" ? "ppm" : "mg/Nm³" })
                  }
                >
                  <option value="mg/Nm³">mg/Nm³</option>
                  <option value="ppm">ppm</option>
                </select>
              </div>
            </div>

            {formBefore != null && formAfter != null && (
              <p className="mt-2 font-mono text-sm tabular-nums" role="status">
                {fmtNum(formBefore)} → {fmtNum(formAfter)} {form.unit}
                {" · "}
                <span style={{ color: deltaColor(formAfter - formBefore) }}>
                  {fmtSigned(formAfter - formBefore)}
                  {formPct != null ? ` (${fmtPct(formPct)})` : ""}
                </span>
              </p>
            )}
            {formAfter == null && (
              <p className="mt-2 text-sm text-[var(--dim)]" role="status">
                NOx efter syns inte direkt — det tar ungefär 50 minuter
                innan pannan svarar. Lämna fältet tomt: trimningen sparas
                ändå, och du fyller i eftervärdet senare, direkt i loggen
                nedan.
              </p>
            )}

            <div className="mt-4">
              <label htmlFor="when" className={labelCls}>Datum och tid</label>
              <input
                id="when"
                type="datetime-local"
                className={inputCls}
                value={form.when}
                onChange={(e) => setForm({ ...form, when: e.target.value })}
              />
            </div>

            <div className="mt-4">
              <label htmlFor="change" className={labelCls}>Vad ändrade du?</label>
              <input
                {...FIELDS.addEntry.change}
                id="change"
                type="text"
                className={inputCls}
                placeholder="t.ex. Höjde sekundärluft steg 2"
                value={form.change}
                onChange={(e) => setForm({ ...form, change: e.target.value })}
              />
              <div className="mt-2 flex flex-wrap gap-2">
                {QUICK_CHANGES.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setForm({ ...form, change: chip })}
                    className="rounded-full border border-[var(--border)] px-3 py-1 text-sm"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <span className={labelCls}>Vem kör pannan vid trimningen?</span>
              <p className="mb-2 text-sm text-[var(--dim)]">
                Op2 = Operatör 2, den andra operatören på passet.
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Vem kör pannan vid trimningen">
                {(
                  [
                    ["me", "Jag kör (din färg på kurvan)"],
                    ["other", "Op2 (vit)"],
                    ["start", "Pass-start (vit)"],
                  ] as [Operator, string][]
                ).map(([op, label]) => (
                  <button
                    key={op}
                    type="button"
                    aria-pressed={form.operator === op}
                    onClick={() => setForm({ ...form, operator: op })}
                    className={`rounded-full border px-3 py-2 text-sm font-medium ${form.operator === op ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]" : "border-[var(--border)]"}`}
                  >
                    <OperatorSwatch op={op} /> {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <OilToggle
                id="entry-oil"
                checked={form.oilActive}
                onChange={(value) => setForm({ ...form, oilActive: value })}
              />
            </div>

            <div className="mt-4">
              <button
                type="button"
                onClick={copyLoadLiquorToEntry}
                className="w-full rounded-[var(--radius)] border border-[var(--border)] px-4 py-2.5 font-medium"
              >
                Hämta last och lut från senaste logg
              </button>
              {entryCopyNotice && (
                <p role="status" className="mt-2 text-sm text-[var(--dim)]">
                  {entryCopyNotice}
                </p>
              )}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="o2" className={labelCls}>O₂ % (om du vill)</label>
                <input
                  {...FIELDS.addEntry.o2}
                  id="o2"
                  step="any"
                  inputMode="decimal"
                  className={`${inputCls} font-mono tabular-nums`}
                  placeholder="—"
                  value={form.o2}
                  onChange={(e) => setForm({ ...form, o2: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="load-pct" className={labelCls}>Last % (om du vill)</label>
                <input
                  {...FIELDS.addEntry.loadPct}
                  id="load-pct"
                  step="any"
                  inputMode="decimal"
                  className={`${inputCls} font-mono tabular-nums`}
                  placeholder="t.ex. 85"
                  value={form.loadPct}
                  onChange={(e) => setForm({ ...form, loadPct: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="load-tsd" className={labelCls}>Last, ton TS/dygn (om du vill)</label>
                <input
                  {...FIELDS.addEntry.loadTsd}
                  id="load-tsd"
                  step="any"
                  inputMode="decimal"
                  className={`${inputCls} font-mono tabular-nums`}
                  placeholder="t.ex. 2400"
                  value={form.loadTsd}
                  onChange={(e) => setForm({ ...form, loadTsd: e.target.value })}
                />
              </div>
            </div>

            <fieldset className="mt-5">
              <legend className="text-base font-semibold">Lut (om du vill)</legend>
              <p className="mt-1 text-sm text-[var(--dim)]">
                TS-halten (torrhalten) på luten i % och lutens temperatur i °C.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="liquor-ts" className={labelCls}>TS-halt lut %</label>
                  <input
                    {...FIELDS.addEntry.liquorTsPct}
                    id="liquor-ts"
                    step="any"
                    inputMode="decimal"
                    className={`${inputCls} font-mono tabular-nums`}
                    placeholder="t.ex. 81,5"
                    value={form.liquorTsPct}
                    onChange={(e) => setForm({ ...form, liquorTsPct: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="liquor-temp" className={labelCls}>Luttemp °C</label>
                  <input
                    {...FIELDS.addEntry.liquorTemp}
                    id="liquor-temp"
                    step="any"
                    inputMode="decimal"
                    className={`${inputCls} font-mono tabular-nums`}
                    placeholder="t.ex. 115"
                    value={form.liquorTemp}
                    onChange={(e) => setForm({ ...form, liquorTemp: e.target.value })}
                  />
                </div>
              </div>
            </fieldset>

            <fieldset className="mt-5">
              <legend className="text-base font-semibold">Elfilter — O₂ och CO (om du vill)</legend>
              <p className="mt-1 text-sm text-[var(--dim)]">
                Som på skärmen i kontrollrummet: O₂ i % och CO i ppm för varje elfilter.
              </p>

              <div className="mt-3 space-y-4">
                <div>
                  <p className="text-sm font-semibold">Elfilter Norr</p>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="esp-north-o2" className={labelCls}>O₂ %</label>
                      <input
                        {...FIELDS.addEntry.espNorthO2}
                        id="esp-north-o2"
                        step="any"
                        inputMode="decimal"
                        className={`${inputCls} font-mono tabular-nums`}
                        placeholder="t.ex. 2,7"
                        value={form.espNorthO2}
                        onChange={(e) => setForm({ ...form, espNorthO2: e.target.value })}
                      />
                    </div>
                    <div>
                      <label htmlFor="esp-north-co" className={labelCls}>CO ppm</label>
                      <input
                        {...FIELDS.addEntry.espNorthCo}
                        id="esp-north-co"
                        step="any"
                        inputMode="decimal"
                        className={`${inputCls} font-mono tabular-nums ${isHighCoText(form.espNorthCo) ? "font-bold text-[var(--bad)]" : ""}`}
                        placeholder="t.ex. 90"
                        value={form.espNorthCo}
                        onChange={(e) => setForm({ ...form, espNorthCo: e.target.value })}
                      />
                      {isHighCoText(form.espNorthCo) && <HighCoWarning />}
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-semibold">Elfilter Mitten</p>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="esp-mid-o2" className={labelCls}>O₂ %</label>
                      <input
                        {...FIELDS.addEntry.espMidO2}
                        id="esp-mid-o2"
                        step="any"
                        inputMode="decimal"
                        className={`${inputCls} font-mono tabular-nums`}
                        placeholder="t.ex. 2,7"
                        value={form.espMidO2}
                        onChange={(e) => setForm({ ...form, espMidO2: e.target.value })}
                      />
                    </div>
                    <div>
                      <label htmlFor="esp-mid-co" className={labelCls}>CO ppm</label>
                      <input
                        {...FIELDS.addEntry.espMidCo}
                        id="esp-mid-co"
                        step="any"
                        inputMode="decimal"
                        className={`${inputCls} font-mono tabular-nums ${isHighCoText(form.espMidCo) ? "font-bold text-[var(--bad)]" : ""}`}
                        placeholder="t.ex. 256"
                        value={form.espMidCo}
                        onChange={(e) => setForm({ ...form, espMidCo: e.target.value })}
                      />
                      {isHighCoText(form.espMidCo) && <HighCoWarning />}
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-semibold">Elfilter Söder</p>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="esp-south-o2" className={labelCls}>O₂ %</label>
                      <input
                        {...FIELDS.addEntry.espSouthO2}
                        id="esp-south-o2"
                        step="any"
                        inputMode="decimal"
                        className={`${inputCls} font-mono tabular-nums`}
                        placeholder="t.ex. 2,4"
                        value={form.espSouthO2}
                        onChange={(e) => setForm({ ...form, espSouthO2: e.target.value })}
                      />
                    </div>
                    <div>
                      <label htmlFor="esp-south-co" className={labelCls}>CO ppm</label>
                      <input
                        {...FIELDS.addEntry.espSouthCo}
                        id="esp-south-co"
                        step="any"
                        inputMode="decimal"
                        className={`${inputCls} font-mono tabular-nums ${isHighCoText(form.espSouthCo) ? "font-bold text-[var(--bad)]" : ""}`}
                        placeholder="t.ex. 2013"
                        value={form.espSouthCo}
                        onChange={(e) => setForm({ ...form, espSouthCo: e.target.value })}
                      />
                      {isHighCoText(form.espSouthCo) && <HighCoWarning />}
                    </div>
                  </div>
                </div>
              </div>
            </fieldset>

            <div className="mt-4">
              <label htmlFor="note" className={labelCls}>Anteckning (om du vill)</label>
              <textarea
                {...FIELDS.addEntry.note}
                id="note"
                rows={2}
                className={inputCls}
                placeholder="t.ex. Stabil efter 20 min, ingen sotblåsning under tiden"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
              />
            </div>

            {formError && (
              <p role="alert" className="mt-3 text-sm font-medium text-[var(--warn)]">
                {formError}
              </p>
            )}

            <div className="mt-4 flex gap-3 pb-safe">
              <button
                type="submit"
                disabled={save.isPending}
                className="flex-1 rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 font-semibold text-[var(--on-accent)] disabled:opacity-50"
              >
                {save.isPending ? "Sparar…" : "Spara trimning"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  setEditingId(null);
                  setFormError("");
                }}
                className="rounded-[var(--radius)] border border-[var(--border)] px-4 py-3 font-medium"
              >
                Avbryt
              </button>
            </div>
          </form>
        )}

        {/* The log itself. */}
        {entries.length > 0 && (
          <section aria-label="Logg" className="mt-8">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h2 className="text-lg font-semibold">Logg</h2>
              <button
                type="button"
                onClick={() => setLogListOpen((v) => !v)}
                aria-expanded={logListOpen}
                aria-controls="logg-lista"
                aria-label={
                  logListOpen ? "Dölj loggen" : "Visa loggen"
                }
                className="ml-auto inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1.5 text-sm font-medium"
              >
                {logListOpen ? (
                  <span aria-hidden="true" className="text-base leading-none">
                    ✕
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 items-center justify-center rounded-full border border-current font-serif text-sm italic leading-none"
                  >
                    i
                  </span>
                )}
                {logListOpen ? "Stäng" : "Info"}
              </button>
            </div>
            {listError && (
              <p role="alert" className="mt-2 text-sm font-medium text-[var(--warn)]">
                {listError}
              </p>
            )}
            {logListOpen && (
            <div id="logg-lista" className="mt-3">
              <HistoryRangeButtons
                range={logRange}
                onChange={setLogRange}
                showShift={shifts.length > 0}
                ariaLabel="Period för trimloggen"
              />
              {visibleEntries.length === 0 ? (
                <p className="mt-3 text-[var(--dim)]">
                  Inga trimningar {historyRangeLabel(logRange)}.
                  {logRange !== "all" &&
                    " Välj en längre period ovan för att hämta äldre historik."}
                </p>
              ) : (
              <ul className="mt-3 space-y-3">
              {visibleEntries.map((entry) => {
                const afterValue = effectiveNoxAfter(entry);
                const pct =
                  afterValue != null
                    ? pctOf(entry.nox_before, afterValue)
                    : null;
                const diff =
                  afterValue != null
                    ? afterValue - entry.nox_before
                    : null;
                const pending = afterValue == null;
                return (
                  <li
                    key={entry.id}
                    className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-sm text-[var(--dim)]">{fmtWhen(entry.occurred_at)}</p>
                      {pct != null && diff != null && (
                        <p
                          className="font-mono text-lg font-semibold tabular-nums"
                          style={{ color: deltaColor(diff) }}
                        >
                          {fmtPct(pct)}
                        </p>
                      )}
                      {pending && (
                        <p className="text-sm font-semibold text-[var(--warn)]">
                          Väntar på NOx efter
                        </p>
                      )}
                    </div>
                    <p className="mt-1 font-medium">{entry.change}</p>
                    {entry.operator && (
                      <p className="mt-0.5 text-sm text-[var(--dim)]">
                        <OperatorSwatch op={entry.operator} />
                        {operatorLabel(entry.operator)}
                      </p>
                    )}
                    {entry.oil_active && (
                      <p className="mt-0.5 text-sm font-medium text-[var(--warn)]">
                        Olja på pannan (stödeldning)
                      </p>
                    )}
                    {pending ? (
                      <p className="mt-1 font-mono text-lg tabular-nums">
                        {fmtNum(entry.nox_before)} → ?{" "}
                        <span className="text-sm text-[var(--dim)]">
                          {entry.unit}
                        </span>
                      </p>
                    ) : (
                      <p className="mt-1 font-mono text-lg tabular-nums">
                        {fmtNum(entry.nox_before)} → {fmtNum(afterValue ?? 0)}
                        {isAutoNoxAfter(entry) ? " (auto)" : ""}{" "}
                        <span className="text-sm text-[var(--dim)]">
                          {entry.unit} · {fmtSigned(diff ?? 0)}
                        </span>
                      </p>
                    )}
                    {contextParts(entry, true).length > 0 && (
                      <p className="mt-1 text-sm text-[var(--dim)]">
                        {contextParts(entry, true).join(" · ")}
                      </p>
                    )}
                    {isAutoNoxAfter(entry) && (
                      <p className="mt-1 text-sm text-[var(--dim)]">
                        Eftervärdet är automatiskt hämtat från vanlig
                        loggning. Vill du sätta ett eget värde i stället,
                        använd Ändra.
                      </p>
                    )}
                    <EspReadings entry={entry} />
                    {pending && (
                      <div className="mt-3 rounded-[var(--radius)] border border-[var(--warn)] p-3">
                        <label
                          htmlFor={`pending-after-${entry.id}`}
                          className={labelCls}
                        >
                          NOx efter — fyll i när det har visat sig
                        </label>
                        <div className="flex gap-2">
                          <input
                            id={`pending-after-${entry.id}`}
                            type="text"
                            inputMode="decimal"
                            className={`${inputCls} font-mono tabular-nums`}
                            placeholder={`t.ex. 150 ${entry.unit}`}
                            value={pendingAfter[entry.id] ?? ""}
                            onChange={(e) =>
                              setPendingAfter((prev) => ({
                                ...prev,
                                [entry.id]: e.target.value,
                              }))
                            }
                          />
                          <button
                            type="button"
                            onClick={() => submitPendingAfter(entry)}
                            disabled={fillAfter.isPending}
                            className="shrink-0 rounded-[var(--radius)] bg-[var(--accent)] px-4 py-2 font-semibold text-[var(--on-accent)] disabled:opacity-50"
                          >
                            {fillAfter.isPending ? "Sparar…" : "Spara"}
                          </button>
                        </div>
                        {pendingErrorId === entry.id && (
                          <p role="alert" className="mt-2 text-sm font-medium text-[var(--warn)]">
                            Skriv NOx efter som en siffra, t.ex. 150.
                          </p>
                        )}
                        {pendingSaveErrorId === entry.id && (
                          <p role="alert" className="mt-2 text-sm font-medium text-[var(--warn)]">
                            Det gick inte att spara NOx efter — värdet är inte sparat. Försök igen.
                            {pendingSaveErrorDetail ? ` (Fel: ${pendingSaveErrorDetail})` : ""}
                          </p>
                        )}
                      </div>
                    )}
                    {confirmDeleteId === entry.id ? (
                      <div className="mt-3 flex items-center gap-3">
                        <p className="text-sm font-medium">Ta bort trimningen?</p>
                        <button
                          type="button"
                          onClick={() => remove.mutate(entry.id)}
                          disabled={remove.isPending}
                          className="rounded-[var(--radius)] bg-[var(--warn)] px-3 py-1 font-medium text-[var(--bg)] disabled:opacity-50"
                        >
                          Ja, ta bort
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-[var(--radius)] border border-[var(--border)] px-3 py-1 font-medium"
                        >
                          Avbryt
                        </button>
                      </div>
                    ) : (
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(entry)}
                          className="rounded-[var(--radius)] border border-[var(--border)] px-3 py-1 text-sm font-medium"
                        >
                          Ändra
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setListError("");
                            setConfirmDeleteId(entry.id);
                          }}
                          className="rounded-[var(--radius)] border border-[var(--border)] px-3 py-1 text-sm font-medium"
                        >
                          Ta bort
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
              </ul>
              )}
            </div>
            )}
          </section>
        )}
          </>
        )}

        {activeTab === "miljo" && (
          <>
        {/* Passammanfattning: the latest pass at a glance for the
            shift change — average NOx, best trim, CO peaks and the
            pass's miljöförtjänst. */}
        {settingsQuery.isSuccess && shifts.length > 0 && (
          <ShiftSummarySection
            entries={entries}
            readings={readings}
            shifts={shifts}
            settings={{
              baselineNox: settingsQuery.data.baseline_nox,
              flueGasPerTds: settingsQuery.data.flue_gas_per_tds,
              noxValueSekPerKg: settingsQuery.data.nox_value_sek_per_kg,
              showEconomy: settingsQuery.data.show_economy,
            }}
          />
        )}

        {/* Miljöförtjänst: what the trimming alone is worth against his
            baseline — percent, estimated saved mass, and optionally
            kronor. Pure combustion trimming, no chemicals. */}
        {settingsQuery.isSuccess && (
          <MiljoSection
            entries={entries}
            readings={readings}
            settings={{
              baselineNox: settingsQuery.data.baseline_nox,
              flueGasPerTds: settingsQuery.data.flue_gas_per_tds,
              noxValueSekPerKg: settingsQuery.data.nox_value_sek_per_kg,
              showEconomy: settingsQuery.data.show_economy,
            }}
          />
        )}

        {/* Skifttoppen: points per shift team (A–F), per pass against
            the baseline — oil firing handled separately with
            kämparpoäng. */}
        {settingsQuery.isSuccess && (
          <SkifttoppenSection
            entries={entries}
            readings={readings}
            shifts={shifts}
            baseline={
              settingsQuery.data.baseline_nox ?? MILJO_DEFAULT_BASELINE
            }
            myTeam={myTeam}
            myColorHex={myColor}
          />
        )}

        {/* Inställningar: at the bottom of this tab — colour,
            shift team, miljöförtjänst settings and clearing all
            logged data, gathered in one panel. */}
        {settingsQuery.isSuccess && (
            <>

                            <div id="easyop-settings-anchor" className="scroll-mt-4" />

          <SettingsPanel
            myColor={myColor}
            myTeam={myTeam}
            targetNox={targetNox}
            miljoSettings={{
              baselineNox: settingsQuery.data.baseline_nox,
              flueGasPerTds: settingsQuery.data.flue_gas_per_tds,
              noxValueSekPerKg: settingsQuery.data.nox_value_sek_per_kg,
              showEconomy: settingsQuery.data.show_economy,
            }}
            onPickColor={(hex) => saveColor.mutate(hex)}
            colorPending={saveColor.isPending}
            colorError={colorError}
            onPickTeam={(team) => saveTeam.mutate(team)}
            teamPending={saveTeam.isPending}
            teamError={teamError}
            plingEnabled={hourlyPlingEnabled}
            onPlingChange={setPlingEnabled}
            photoBanMode={photoBanMode}
            onPhotoBanChange={(enabled) =>
              savePhotoBanMode.mutate(enabled)
            }
            photoBanPending={savePhotoBanMode.isPending}
            photoBanError={photoBanError}
          />
              </>

        )}
                          <section
                aria-label="Installera och dela appen"
                className="mt-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
              >
                <h3 className="text-base font-semibold">Installera &amp; dela EasyOp</h3>
                <p className="mt-1 text-sm text-[var(--dim)]">
                  Lägg EasyOp på mobilens hemskärm så öppnas den som en fristående app utan webbläsarfält.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const url = window.location.origin;
                      const text = `Här är EasyOp-appen för skiftet: ${url}`;
                      if (typeof navigator.share === "function") {
                        navigator.share({ title: "EasyOp", text, url }).catch(() => {});
                      } else if (navigator.clipboard?.writeText) {
                        navigator.clipboard.writeText(url);
                        alert("Länken till EasyOp är kopierad – klistra in i SMS till kollegan!");
                      }
                    }}
                    className="rounded-[var(--radius)] bg-[var(--accent)] px-4 py-2 font-semibold text-[var(--on-accent)]"
                  >
                    Dela appen med kollega (SMS)
                  </button>
                </div>
                <p className="mt-3 text-xs text-[var(--dim)]">
                  <strong>Installera på mobilen:</strong> På Android trycker du på <strong>⋮ → Installera app</strong> i Chrome. På iPhone trycker du på <strong>Dela-ikonen → Lägg till på hemskärmen</strong> i Safari.
                </p>
              </section>


          </>
        )}

        {activeTab === "drift" && (
          <>
        {/* Driftnotiser: the general plant notice board — valves,
            pumps, the soda dissolver, the liquor line. A notice's
            photo lives at most 7 days; its text stays. */}
        <DriftNoticesSection
          myTeam={myTeam}
          readIds={driftReadIds}
          onMarkRead={markDriftRead}
          photoBanMode={photoBanMode}
        />

          </>
        )}

        {activeTab === "brytlas" && (
          <>
        {/* Bryt & lås: personal lockout overview modelled on the mill's
            Låslista & Tillträdestillstånd — photo of the official
            form, AI-read title/department/work-order rows checked by
            hand (never names/signatures), Operatör/Underhåll column
            ticks, risks, note, print view. Never a replacement for
            the official paper or lock cards. */}
        <BrytLasSection photoBanMode={photoBanMode} />

          </>
        )}

        {activeTab === "quiz" && (
          <>
        {/* Pann-quiz: the kravlöst time-killer for quiet hours —
            boiler scenarios with three answers, streak and quiz
            points completely separate from Skifttoppen. */}
        <PannQuizSection />

          </>
        )}
      </main>
      {/* Chattloggning: the floating chat bubble, above the tab menu
          on the "Logg & Kurva" tab only (elsewhere it covered the
          text) — write "NOx 190 jag kör" and it logs. */}
      {activeTab === "logg" && <ChatLogBubble onLoggedNox={noteLoggedNox} />}
      {/* Celebrations: clover rain on a green NOx log, the Safety
          First operator when the Heads up! check is complete. */}
      <CelebrationOverlay />
      {/* Fixed bottom tab menu — always within thumb reach on the
          phone, each tab an icon over a short one-line label so
          nothing wraps. Five tabs: Logg & Kurva (start, curve
          icon), Skifttoppen (trophy; miljöförtjänst + Skifttoppen,
          Inställningar at its bottom), Driftnotis (bell) — whose
          button carries a badge with the number of active (not
          restored) notices so a noted valve or pump is visible
          from the start tab too, and lights up green with the
          unread count while any active notice is still unread
          (not acknowledged with "OK (läst)" in the Driftnotis
          tab) — Bryt & lås (padlock) and Pann-quiz (light bulb),
          the kravlöst time-killer game. */}
      <nav
        aria-label="Flikar"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--surface)] pb-safe shadow-[0_-2px_12px_rgba(0,0,0,0.10)]"
      >
        <div className="mx-auto grid w-full max-w-2xl grid-cols-5">
          <button
            type="button"
            onClick={() => selectTab("logg")}
            aria-current={activeTab === "logg" ? "page" : undefined}
            aria-pressed={activeTab === "logg"}
            className={`flex min-h-[60px] flex-col items-center justify-center gap-1 px-0 py-2 ${
              activeTab === "logg"
                ? "bg-[var(--accent)] text-[var(--on-accent)]"
                : "text-[var(--text)]"
            }`}
          >
            <TabIcon kind="curve" />
            <span className="whitespace-nowrap text-[11px] font-semibold leading-none">
              Logg &amp; Kurva
            </span>
          </button>
          <button
            type="button"
            onClick={() => selectTab("miljo")}
            aria-current={activeTab === "miljo" ? "page" : undefined}
            aria-pressed={activeTab === "miljo"}
            className={`flex min-h-[60px] flex-col items-center justify-center gap-1 px-0 py-2 ${
              activeTab === "miljo"
                ? "bg-[var(--accent)] text-[var(--on-accent)]"
                : "text-[var(--text)]"
            }`}
          >
            <TabIcon kind="trophy" />
            <span className="whitespace-nowrap text-[11px] font-semibold leading-none">
              Skifttoppen
            </span>
          </button>
          <button
            type="button"
            onClick={() => selectTab("drift")}
            aria-current={activeTab === "drift" ? "page" : undefined}
            aria-pressed={activeTab === "drift"}
            aria-label={
              hasUnreadDrift
                ? `Driftnotis, ${unreadDriftCount} olästa`
                : undefined
            }
                       className={`flex min-h-[60px] flex-col items-center justify-center gap-1 px-0 py-2 ${
                activeTab === "drift"
                  ? "bg-[var(--accent)] text-[var(--on-accent)]"
                  : "text-[var(--text)]"
              }`}

          >
            <span className="relative">
              <TabIcon kind="bell" />
              {activeDriftCount > 0 && (
                <span
                  aria-label={
                    hasUnreadDrift
                      ? `${unreadDriftCount} olästa driftnotiser`
                      : `${activeDriftCount} aktiva driftnotiser`
                  }
                  className={`absolute -right-3.5 -top-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-bold tabular-nums ${
                    hasUnreadDrift
                      ? "bg-[var(--on-accent)] text-[var(--good)]"
                      : activeTab === "drift"
                        ? "bg-[var(--on-accent)] text-[var(--accent)]"
                        : "bg-[var(--bad)] text-white"
                  }`}
                >
                  {hasUnreadDrift ? unreadDriftCount : activeDriftCount}
                </span>
              )}
            </span>
            <span className="whitespace-nowrap text-[11px] font-semibold leading-none">
              Driftnotis
            </span>
          </button>
          <button
            type="button"
            onClick={() => selectTab("brytlas")}
            aria-current={activeTab === "brytlas" ? "page" : undefined}
            aria-pressed={activeTab === "brytlas"}
            aria-label={
              activeLockoutCount > 0
                ? `Bryt och lås, ${activeLockoutCount} blad`
                : undefined
            }
            className={`flex min-h-[60px] flex-col items-center justify-center gap-1 px-0 py-2 ${
              activeTab === "brytlas"
                ? "bg-[var(--accent)] text-[var(--on-accent)]"
                : "text-[var(--text)]"
            }`}
          >
            <span className="relative">
              <TabIcon kind="lock" />
              {activeLockoutCount > 0 && (
                <span
                  aria-hidden="true"
                  className={`absolute -right-3.5 -top-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-bold tabular-nums ${
                    activeTab === "brytlas"
                      ? "bg-[var(--on-accent)] text-[var(--accent)]"
                      : "bg-[var(--warn)] text-white"
                  }`}
                >
                  {activeLockoutCount}
                </span>
              )}
            </span>
            <span className="whitespace-nowrap text-[11px] font-semibold leading-none">
              Bryt &amp; lås
            </span>
          </button>
          <button
            type="button"
            onClick={() => selectTab("quiz")}
            aria-current={activeTab === "quiz" ? "page" : undefined}
            aria-pressed={activeTab === "quiz"}
            className={`flex min-h-[60px] flex-col items-center justify-center gap-1 px-0 py-2 ${
              activeTab === "quiz"
                ? "bg-[var(--accent)] text-[var(--on-accent)]"
                : "text-[var(--text)]"
            }`}
          >
            <TabIcon kind="bulb" />
            <span className="whitespace-nowrap text-[11px] font-semibold leading-none">
              Pann-quiz
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
}
