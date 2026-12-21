// Aufbau des Datenaufnahmebogens. Wird vom Worker (Prüfung, PDF, E-Mail-Text)
// und von der Oberfläche (als JSON eingebettet) gemeinsam genutzt.
// Feld-IDs nie umbenennen: gespeicherte Bögen verweisen darauf.

export const TEXT = "text";
export const CHECK = "check";

export const STATUS_OPTIONS = ["Ja", "Nein", "Teilweise", "Unbekannt"];

export const HEAD_FIELDS = [
  ["firma", "Firma"],
  ["verantw", "IT-Verantwortliche/r"],
  ["datum", "Datum der Aufnahme"],
];

export const SECTIONS = [
  {
    title: "Allgemeine Angaben",
    kind: TEXT,
    fields: [
      ["srv_marke", "Server-Marke & Anzahl"],
      ["srv_os", "Server-Betriebssystem"],
      ["srv_fw", "Server-Firmware-Update"],
      ["mail_marke", "E-Mail-Server-Marke"],
      ["mail_os", "E-Mail-Server-Betriebssystem"],
      ["mail_fw", "E-Mail-Server-Firmware-Update"],
      ["firewall", "Firewall-Marke"],
      ["av", "Antiviren-/SPAM-Software (Server / Clients / Mobile Geräte)"],
      ["archiv", "Archiv-Software"],
      ["ws", "Anzahl Workstations / Thinclients"],
      ["mobil", "Anzahl & Art mobile Geräte (Notebooks / Tablets / Mobiles)"],
      ["tel", "Telefonie"],
      ["isp", "Internet-Provider"],
      ["router", "Router"],
      ["webdes", "Web-Designer"],
      ["webhost", "Webserver-Provider"],
    ],
  },
  {
    title: "Anwendungssoftware",
    kind: TEXT,
    fields: [
      ["office", "Office"],
      ["crm", "Kundendatenbank"],
      ["video", "Videokonferenzen"],
      ["lohn", "Lohnsteuer"],
      ["fibu", "FiBu"],
      ["browser", "Browser"],
      ["zeit", "Zeiterfassung"],
      ["bank", "Banking"],
      ["cloud", "Cloud"],
      ["pwm", "Passwortmanager"],
      ["ki", "KI"],
      ["backup_sw", "Backup-/Recovery"],
    ],
  },
  {
    title: "Zugangs-/Zugriffskontrolle",
    kind: CHECK,
    fields: [
      ["z_crypt", "Verschlüsselung von Datenträgern / Notebooks / mobilen Geräten"],
      ["z_mailcrypt", "Verschlüsselung von E-Mails (mehr als TLS)"],
      ["z_sig", "Nutzung von Signaturverfahren"],
      ["z_log", "Zugriffsprotokollierung in Software"],
      ["z_berecht", "Existenz Berechtigungskonzept"],
    ],
  },
  {
    title: "Trennungskontrolle",
    kind: CHECK,
    fields: [
      ["t_test", "Trennung von Produktiv- und Testumgebung"],
      ["t_phys", "Physikalische Trennung (System, Datenbank, -träger)"],
      ["t_zweck", "Zweckattribute bei Datensätzen"],
    ],
  },
  {
    title: "Eingangskontrolle",
    kind: CHECK,
    fields: [
      ["e_log", "Technische Protokollierung aller Eingaben"],
      ["e_prog", "Übersicht aller Programme, in/mit denen personenbezogene Daten verarbeitet werden"],
    ],
  },
  {
    title: "Verfügbarkeitskontrolle",
    kind: CHECK,
    fields: [
      ["v_usv", "Unterbrechungsfreie Stromversorgung"],
      ["v_konzept", "Backup-/Recovery-Konzept ausformuliert"],
      ["v_schutz", "Schutzsteckdosenleisten"],
      ["v_kontr", "Kontrolle des Sicherungsvorgangs"],
      ["v_raid", "RAID-System"],
      ["v_test", "Tests zur Datenwiederherstellung und Ergebnisprotokollierung"],
      ["v_notfall", "Existenz Notfallplan"],
      ["v_ort", "Aufbewahrung der Sicherung an einem getrennten Ort"],
    ],
  },
  {
    title: "Organisationskontrolle (IT-Störungsmanagement)",
    kind: CHECK,
    fields: [
      ["o_ids", "Angriffserkennungssystem (IDS)"],
      ["o_prozess", "Dokumentierter Prozess zur Erkennung / Meldung / Vorgehensweise bei Sicherheitsvorfällen / Datenpannen"],
      ["o_ips", "Angriffsabwehrsystem (IPS)"],
      ["o_doku", "Dokumentation (inkl. Nachbereitung) bei Sicherheitsvorfällen / Datenpannen"],
    ],
  },
];

export const NOTICE =
  "Die anschließenden Empfehlungen beziehen sich ausschließlich auf die von dem IT-Verantwortlichen getätigten Aussagen!";
export const FOOTER = "© by FK-Datenschutz  ·  www.fk-datenschutz.de  ·  Tel: 040/943 63 764";

// Alle erlaubten Schlüssel mit Höchstlänge
export const ALLOWED_KEYS = (() => {
  const m = new Map();
  for (const [id] of HEAD_FIELDS) m.set(id, 200);
  for (const s of SECTIONS) {
    for (const [id] of s.fields) {
      if (s.kind === CHECK) {
        m.set(id, 20);
        m.set(id + "_n", 500);
      } else m.set(id, 500);
    }
  }
  m.set("anm", 5000);
  return m;
})();

export const MAIN_FIELD_COUNT = SECTIONS.reduce((n, s) => n + s.fields.length, 0);

// Prüft und bereinigt gespeicherte Formulardaten (unbekannte Schlüssel werden verworfen).
export function cleanData(input) {
  const out = {};
  if (!input || typeof input !== "object" || Array.isArray(input)) return out;
  for (const [key, max] of ALLOWED_KEYS) {
    const v = input[key];
    if (typeof v !== "string") continue;
    const s = v.slice(0, max);
    if (!s.trim()) continue;
    if (max === 20 && !STATUS_OPTIONS.includes(s)) continue;
    out[key] = s;
  }
  return out;
}

export function progress(data) {
  let done = 0;
  for (const s of SECTIONS) for (const [id] of s.fields) if (data[id]) done++;
  return Math.round((done / MAIN_FIELD_COUNT) * 100);
}

export function formatDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  return m ? `${m[3]}.${m[2]}.${m[1]}` : iso || "";
}

// Klartextfassung für den E-Mail-Text
export function plainText(data) {
  const L = ["IT-LANDSCHAFT ZUR FIRMA", ""];
  for (const [id, label] of HEAD_FIELDS) L.push(`${label}: ${(id === "datum" ? formatDate(data[id]) : data[id]) || "–"}`);
  for (const s of SECTIONS) {
    L.push("", `== ${s.title} ==`);
    for (const [id, label] of s.fields) {
      const note = s.kind === CHECK && data[id + "_n"] ? ` (${data[id + "_n"]})` : "";
      L.push(`${label}: ${data[id] || "–"}${note}`);
    }
  }
  if (data.anm) L.push("", "== Sonstige Anmerkungen ==", data.anm);
  L.push("", NOTICE);
  return L.join("\n");
}
