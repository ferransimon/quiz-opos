// Temari de la convocatòria 81/26 (bomber/a de primera, escala tècnica, C1) — Cos de Bombers de la Generalitat.
// Resolució ISP/2428/2026, de 13 de juliol (DOGC 9709, 16.7.2026): 34 temes.
// Temes 8–34: títols i manuals de referència extrets de la pàgina oficial de la convocatòria
// (interior.gencat.cat). Temes 1–7 (part general): NO s'han pogut obtenir → un únic bloc provisional.

export type TopicGroup = "general" | "fonaments" | "equips" | "gestio" | "incendis" | "riscos";

export interface Topic {
  id: string;
  /** Número de tema oficial (null per al bloc general provisional). */
  number: number | null;
  title: string;
  short: string;
  group: TopicGroup;
  /** Manual de referència (codi MAN.*) */
  manual?: string;
  /** Ruta del PDF del manual a interior.gencat.cat */
  manualPath?: string;
  /** Títol no verificat amb la font oficial. */
  provisional?: boolean;
}

export const GROUPS: Record<TopicGroup, { label: string; bg: string; fg: string; ring: string }> = {
  general: { label: "Part general", bg: "#E9E1F7", fg: "#4B3A7A", ring: "#B9A5E6" },
  fonaments: { label: "Fonaments", bg: "#D9ECFA", fg: "#24506F", ring: "#8EC3EA" },
  equips: { label: "Equips i vehicles", bg: "#FCE5D4", fg: "#7A4220", ring: "#F2B58C" },
  gestio: { label: "Gestió i prevenció", bg: "#DDF2E3", fg: "#27613A", ring: "#92D3A8" },
  incendis: { label: "Incendis", bg: "#FADDE3", fg: "#7A2A3D", ring: "#EDA0B4" },
  riscos: { label: "Rescats i riscos", bg: "#FFF3C9", fg: "#6B5410", ring: "#EBD27A" },
};

const BASE =
  "https://interior.gencat.cat/web/.content/home/030_arees_dactuacio/bombers/acces_al_cos_de_bombers/convocatories/convocatories_de_bombers/ACCES-81_26/";
const doc = (f: string) => `${BASE}DOCUMENTACIO-ESTUDI/${f}`;
const upd = (f: string) => `${BASE}ACTUALITZACIO-GUIA-ESTUDI/${f}`;

export const TOPICS: Topic[] = [
  {
    id: "G",
    number: null,
    title: "Part general (temes 1–7)",
    short: "Part general",
    group: "general",
    provisional: true,
  },
  { id: "T8", number: 8, title: "Teoria del foc i agents extintors", short: "Foc i extintors", group: "fonaments", manual: "MAN.GRAL.008", manualPath: doc("Tema-08-MAN.GRAL.008.pdf") },
  { id: "T9", number: 9, title: "Física", short: "Física", group: "fonaments", manual: "MAN.GRAL.003", manualPath: doc("Tema-09-MAN.GRAL.003.pdf") },
  { id: "T10", number: 10, title: "Química", short: "Química", group: "fonaments", manual: "MAN.GRAL.004", manualPath: doc("Tema-10-MAN.GRAL.004.pdf") },
  { id: "T11", number: 11, title: "Electricitat", short: "Electricitat", group: "fonaments", manual: "MAN.GRAL.005", manualPath: doc("Tema-11-MAN.GRAL.005.pdf") },
  { id: "T12", number: 12, title: "Instal·lacions", short: "Instal·lacions", group: "fonaments", manual: "MAN.GRAL.007", manualPath: upd("MAN.GRAL.007-Tema-12.-Installacions.pdf") },
  { id: "T13", number: 13, title: "Hidràulica i bombes", short: "Hidràulica", group: "fonaments", manual: "MAN.GRAL.009", manualPath: doc("Tema-13-MAN.GRAL.009.pdf") },
  { id: "T14", number: 14, title: "Cartografia i orientació", short: "Cartografia", group: "fonaments", manual: "MAN.GRAL.002", manualPath: doc("Tema-14-MAN.GRAL.002.pdf") },
  { id: "T15", number: 15, title: "Construcció", short: "Construcció", group: "fonaments", manual: "MAN.GRAL.006", manualPath: upd("MAN.GRAL.006-Tema-15.-Manual-Op.-basic-construccio.pdf") },
  { id: "T16", number: 16, title: "Intervenció en assistències tècniques", short: "Assistències tècniques", group: "equips", manual: "MAN.ATXX.000", manualPath: doc("Tema-16-MAN.ATXX.000.pdf") },
  { id: "T17", number: 17, title: "Comunicacions per ràdio", short: "Ràdio", group: "equips", manual: "MAN.COMU.000", manualPath: doc("Tema-17-MAN.COMU.000.pdf") },
  { id: "T18", number: 18, title: "Vehicles d’intervenció en emergències", short: "Vehicles", group: "equips", manual: "MAN.EQIP.000", manualPath: doc("Tema-18-MAN.EQIP.000.pdf") },
  { id: "T19", number: 19, title: "Conducció i mecànica de vehicles d’emergència", short: "Conducció i mecànica", group: "equips", manual: "MAN.EQIP.002", manualPath: doc("Tema-19-MAN.EQIP.002.pdf") },
  { id: "T20", number: 20, title: "Equips de protecció individual d’intervenció en emergències", short: "EPI", group: "equips", manual: "MAN.SEGU.000", manualPath: doc("Tema-20-MAN.SEGU.000.pdf") },
  { id: "T21", number: 21, title: "Introducció a la gestió d’emergències i el sistema de protecció civil", short: "Gestió d’emergències", group: "gestio", manual: "MAN.GRAL.001", manualPath: upd("MAN.GRAL.001-Tema-21-Intro.-gestio-emergencies-i-P.Civil.pdf") },
  { id: "T22", number: 22, title: "Principis i característiques del Sistema de Comandament del Cos de Bombers", short: "Sistema de Comandament", group: "gestio", manual: "MAN.COMD.001", manualPath: doc("Tema-22-MAN.COMD.001.pdf") },
  { id: "T23", number: 23, title: "Prevenció bàsica d’incendis", short: "Prevenció d’incendis", group: "gestio", manual: "MAN.SP.000", manualPath: upd("MAN.SP.000-Tema-23.-Prevencio-basica-incendis.pdf") },
  { id: "T24", number: 24, title: "Intervenció bàsica en incendis estructurals", short: "Incendis estructurals", group: "incendis", manual: "MAN.INES.000", manualPath: doc("Tema-24-MAN.INES.000.pdf") },
  { id: "T25", number: 25, title: "Intervenció bàsica en incendis forestals", short: "Incendis forestals", group: "incendis", manual: "MAN.INVE.000", manualPath: doc("Tema-25-MAN.INVE.000.pdf") },
  { id: "T26", number: 26, title: "Intervenció bàsica en incendis varis", short: "Incendis varis", group: "incendis", manual: "MAN.INXX.000", manualPath: upd("MAN.INXX.000-Tema-26-Prevencio-incendis-varis.pdf") },
  { id: "T27", number: 27, title: "Intervenció bàsica en riscos NRBQ", short: "Riscos NRBQ", group: "riscos", manual: "MAN.RRTT.000", manualPath: upd("MAN.RRTT.000-Tema-27.-Intervencio-NRBQ.pdf") },
  { id: "T28", number: 28, title: "Intervenció bàsica en assistència sanitària", short: "Assistència sanitària", group: "riscos", manual: "MAN.SANI.000", manualPath: upd("MAN.SANI.000-Tema-28.-Assistencia-sanitaria.pdf") },
  { id: "T29", number: 29, title: "Intervenció bàsica en incidents de múltiples víctimes", short: "Múltiples víctimes", group: "riscos", manual: "MAN.SANI.001", manualPath: doc("Tema-29-MAN.SANI.001.pdf") },
  { id: "T30", number: 30, title: "Intervenció bàsica en estructures col·lapsades", short: "Estructures col·lapsades", group: "riscos", manual: "MAN.SVES.000", manualPath: doc("Tema-30-MAN.SVES.000.pdf") },
  { id: "T31", number: 31, title: "Intervenció bàsica en salvaments al medi natural terrestre", short: "Salvaments medi natural", group: "riscos", manual: "MAN.SVMN.000", manualPath: doc("Tema-31-MAN.SVMN.000.pdf") },
  { id: "T32", number: 32, title: "Intervenció bàsica en accidents de mobilitat viària", short: "Mobilitat viària", group: "riscos", manual: "MAN.SVVH.000", manualPath: doc("Tema-32-MAN.SVVH.000.pdf") },
  { id: "T33", number: 33, title: "Intervenció bàsica en rescat urbà", short: "Rescat urbà", group: "riscos", manual: "MAN.SVXX.000", manualPath: doc("Tema-33-MAN.SVXX.000.pdf") },
  { id: "T34", number: 34, title: "Intervenció bàsica en inundacions", short: "Inundacions", group: "riscos", manual: "MAN.SVMN.001", manualPath: upd("MAN.SVMN.001-Tema-34.-Intervencio-en-inundacions.pdf") },
];

export const TOPIC_BY_ID: Record<string, Topic> = Object.fromEntries(TOPICS.map((t) => [t.id, t]));

export const manualUrl = (t: Topic) =>
  t.manualPath ? new URL(t.manualPath).href : undefined;

export const TEMARI_SOURCE = {
  convocatoria: "81/26",
  resolucio: "ISP/2428/2026 (DOGC 9709, 16.7.2026)",
  page: "https://interior.gencat.cat/ca/arees_dactuacio/bombers/convocatories/bombers-funcionaris/acces-a-bomber-a-de-1a-de-lescala-tecnica-81-26/",
  checked: "2026-12-15",
};
