# Changelog

## 1.0.1 – 2026-12-22

PR: https://github.com/QueduGa/IT-Fragen/pull/1

### Geändert
- Empfänger der Benachrichtigung bei abgeschlossenen Bögen (`MAIL_TO`) ist jetzt `anfrage@fk-datenschutz.de`.

### Infrastruktur
- Worker `it-fragen` im Cloudflare-Konto mit `fk-d.app` über die Git-Anbindung eingerichtet und unter
  `fk-d.app/it-fragen` deployt.

## 1.0.0 – 2026-12-21

### Neu
- Webformular zum Datenaufnahmebogen „IT-Fragen zur Firma“ (Vorlage: Datenaufnahmebogen IT-Landschaft) mit allen Abschnitten der Word-Vorlage
  (Allgemeine Angaben, Anwendungssoftware, Zugangs-/Zugriffs-, Trennungs-, Eingangs-, Verfügbarkeits- und
  Organisationskontrolle) sowie Sonstige Anmerkungen. Alle Antworten sind Freitextfelder, die mit dem Inhalt mitwachsen.
- Verwaltung mit Anmeldung: Bögen je Firma, Status, Fortschritt, Benutzerverwaltung.
- Ausfüll-Link je Bogen für die Firma, ohne Konto; deaktivierbar und erneuerbar.
- Automatische und manuelle Zwischenspeicherung mit Entwurf im Browser und Konflikterkennung.
- PDF-Export, im Worker erzeugt.
- E-Mail-Versand mit PDF-Anhang über Cloudflare Email Service, „Abschließen & senden“ für die Firma.

### Infrastruktur
- Eigener Worker `it-fragen` mit Route `fk-d.app/it-fragen*` und D1-Datenbank `it-landschaft` (ID `36b05a70-5f02-4527-bec5-28255fff4a1d`, Region Westeuropa, angelegt am 21.12.2026; der Name der Datenbank lässt sich nicht ändern und wurde beibehalten).
