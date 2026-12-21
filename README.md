# IT-Landschaft – Datenaufnahmebogen

Webformular für den Datenaufnahmebogen „IT-Landschaft zur Firma“ (FK-Datenschutz) als eigener
Cloudflare Worker mit D1-Datenbank. Erreichbar unter **https://fk-d.app/it-landschaft**.

## Funktionen

- **Verwaltung** (mit Anmeldung): Bögen je Firma anlegen, Übersicht mit Status und Fortschritt, Suche,
  Bögen selbst ausfüllen oder ergänzen, löschen. Benutzer anlegen und deaktivieren, eigenes Passwort ändern.
- **Ausfüll-Link für die Firma**: Jeder Bogen hat einen geheimen Link (`/it-landschaft/b/<token>`), über den der
  IT-Verantwortliche der Firma den Bogen ohne Konto ausfüllt. Der Link lässt sich deaktivieren oder neu erzeugen.
- **Zwischenstand**: wird 2,5 Sekunden nach jeder Eingabe automatisch auf dem Server gespeichert, zusätzlich per
  Button. Klappt das Speichern nicht (z. B. offline), bleibt ein Entwurf im Browser und wird beim nächsten Öffnen
  wiederhergestellt. Gleichzeitiges Bearbeiten an zwei Stellen wird erkannt statt still überschrieben.
- **Freitext**: Jede Frage wird als Freitext beantwortet (bis 2.000 Zeichen, mehrzeilig, das Feld wächst mit).
- **PDF-Export**: Der Worker erzeugt das PDF selbst (A4, Tabelle je Abschnitt mit Frage und Angabe,
  Hinweis und Fußzeile wie im Original), ohne externe Bibliotheken.
- **E-Mail-Versand mit PDF-Anhang** über Cloudflare Email Service:
  - In der Verwaltung an beliebige Empfänger (bis 5), mit eigenem Betreff und Text. Antworten gehen an die
    E-Mail-Adresse des angemeldeten Benutzers.
  - Über den Ausfüll-Link mit **„Abschließen & senden“**: Der Bogen wird gespeichert und gesperrt, die
    Benachrichtigung geht an `MAIL_TO` und an die beim Bogen hinterlegte Adresse; auf Wunsch eine Kopie an die Firma.
    Nur die Verwaltung kann einen abgeschlossenen Bogen wieder öffnen.
  - Begrenzung: höchstens 30 E-Mails pro Stunde insgesamt und 3 pro Stunde je Ausfüll-Link.

## Sicherheit

- Anmeldung mit PBKDF2-Passwörtern, Sperre nach 5 Fehlversuchen je Konto und 10 je IP-Adresse (15 Minuten).
  Ungültige Ausfüll-Links zählen ebenfalls als Fehlversuch der IP.
- Keine Selbstregistrierung: Die Einrichtungsseite funktioniert nur, solange es noch keinen Benutzer gibt.
- Ausfüll-Links sind 256 Bit zufällig. Eingaben werden serverseitig gegen die bekannten Felder geprüft.
- Content-Security-Policy mit Nonce, HSTS, kein Einbetten in fremde Seiten, `noindex`, CSRF-Schutz über Origin und JSON.

## Einrichtung

1. **D1-Datenbank**: `it-landschaft` (ID in `wrangler.jsonc`, Region Westeuropa) ist bereits angelegt.
   Die Tabellen erstellt der Worker beim ersten Aufruf selbst.
2. **E-Mail-Versand** (Cloudflare Email Service, für beliebige Empfänger ist Workers Paid nötig):
   - Cloudflare-Dashboard → *Email* → *Email Service* → Domain `fk-d.app` für den Versand einrichten
     (DNS-Einträge werden vorgeschlagen).
   - In `wrangler.jsonc` unter `vars`: `MAIL_FROM` (Absender auf dieser Domain), `MAIL_FROM_NAME` und
     `MAIL_TO` (Empfänger bei Abschluss, mehrere mit Komma).
   - Ohne Einrichtung funktioniert alles andere; der Versand meldet dann „nicht eingerichtet“.
3. **Deployment über die Cloudflare-Git-Anbindung**, einmalig:
   - *Workers & Pages* → *Create* → *Import a repository* → dieses Repository
   - Projektname `it-landschaft`, Deploy-Befehl `npx wrangler deploy`, Build-Befehl leer
   - Danach deployt jeder Merge auf `main` automatisch.
4. Die Route `fk-d.app/it-landschaft*` steht in `wrangler.jsonc`. Sie läuft neben `fk-d.app/zeiterfassung*`
   in derselben Zone, die Worker beeinflussen sich nicht.
5. **https://fk-d.app/it-landschaft** öffnen und beim ersten Aufruf das Administrator-Konto anlegen.

## Lokale Entwicklung

```bash
npm install
npx wrangler dev
# → http://localhost:8787/it-landschaft/
```

Lokal wird der E-Mail-Versand simuliert: Text und PDF-Anhang landen unter `.wrangler/tmp/email/`.

## Aufbau

- `src/index.js`: Worker mit Routing, Auth, REST-API unter `/it-landschaft/api/*`, E-Mail-Versand
- `src/fields.js`: Aufbau des Bogens (Abschnitte, Felder, Hinweistext), gemeinsam für Oberfläche, PDF und E-Mail
- `src/pdf.js`: PDF-Erzeugung ohne Abhängigkeiten
- `src/schema.js`: Datenbankschema und Migrationen
- `src/app.html`: Oberfläche als Single Page ohne externe Abhängigkeiten

Felder ergänzen: in `src/fields.js` eintragen. Bestehende Feld-IDs nie umbenennen, weil gespeicherte Bögen darauf verweisen.

## Änderungen

Alle Änderungen stehen in [CHANGELOG.md](CHANGELOG.md).
