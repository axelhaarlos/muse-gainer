# Muse Gainer

Persönliche Trainings-App als statische Web-App (HTML/CSS/JavaScript, keine Build-Tools).
Läuft über GitHub Pages und lässt sich auf dem iPhone als App auf den Home-Bildschirm legen.

## Auf GitHub Pages veröffentlichen

1. Alle Dateien dieses Ordners in ein GitHub-Repository hochladen
   (`index.html` muss im Hauptverzeichnis des Repositorys liegen).
2. Im Repository: **Settings → Pages → Build and deployment → Source: „Deploy from a branch“**,
   Branch `main`, Ordner `/ (root)`, speichern.
3. Nach kurzer Zeit ist die App unter `https://<benutzername>.github.io/<repository>/` erreichbar.

Achtung: Eine GitHub-Pages-Website ist öffentlich, auch wenn das Repository privat ist
(dafür ist ein kostenpflichtiger Tarif nötig, die Seite bleibt trotzdem öffentlich).
Deshalb enthält diese Version nur eigene Illustrationen, keine fremden Bilder.

## Auf dem iPhone installieren

1. Die Pages-Adresse in **Safari** öffnen.
2. **Teilen → Zum Home-Bildschirm**.
3. Muse Gainer liegt dann mit eigenem Icon auf dem Home-Bildschirm und
   funktioniert nach dem ersten Laden auch offline.

## Daten & Sicherung

- Pläne, Verlauf und Einstellungen liegen **nur lokal auf dem Gerät** (localStorage).
  Es gibt keinen Account und keinen Sync.
- Beim Löschen der Website-Daten in Safari gehen die Trainingsdaten verloren.
- Deshalb regelmäßig in der App unter **Einstellungen → Export (JSON)** eine Sicherung
  speichern. Mit **Import** lässt sie sich wieder einspielen (z. B. auf einem neuen Handy).

## Funktionen

- Dashboard mit Heute-Anzeige, Wochenübersicht, Volumen, Sätzen und Rekorden
- Trainingspläne Torso (Mo/Do) und Limbs (Di/Fr), editierbar, mit Oberbegriffen und Wochentagen
- Geschätzte Trainingsdauer inkl. Rüstzeit
- Verbundübungen (Supersätze) mit blauer Linie und Badge, Timer erst nach der zweiten Übung
- Aktives Training mit „Letztes Mal“/„Vorher“ und Progressive-Overload-Hinweis „Nächstes Gewicht ↑“ individuell pro Satz: Referenz ist derselbe Satz des vorherigen Trainings, Hinweis nur bei dort übertroffenen Ziel-Wiederholungen (z. B. 11 bei Ziel 10; genau 10 reicht nicht, kein Hinweis aus heutigen Sätzen heraus)
- Pausentimer mit Minuten-/Sekunden-Rad (Standard 2:30), lautem Signalton, Vibration
  und „Bildschirm bleibt an“ (Wake Lock)
- Bediensperre mit grauem Schleier, Entsperren per 2 Sekunden Gedrückthalten
- Intervalltimer (Tabata/HIIT/Zirkel/frei)
- Übungsbibliothek mit 12 Muskelgruppen, Suche und Detailansichten;
  Plan-Übungen mit eigenen Illustrationen im dunklen Stil

Hinweis zum Signalton (Version 7): Die App erzeugt eine Audiodatei (dezentes,
hörbares 55-Hz-Brummen für die Pausendauer, am Ende die laute
Pieps-Folge), die sie als Medienwiedergabe über ein Audio-Element im DOM
abspielt – praktisch unhörbares Audio behandelt iOS als „ambient“ und
stoppt es im Hintergrund, echte Wiedergabe läuft weiter. So soll der Ton
auch kommen, wenn kurz eine andere App im Vordergrund ist und das iPhone
nicht gesperrt ist. In den Einstellungen gibt es eine Versionsanzeige und
einen Ton-Test (5 Sekunden), um Vorder- und Hintergrund zu prüfen; schlägt
der Tonstart fehl, zeigt die App einen Hinweis. Erst nach erfolgreichem
Start der Wiedergabe stellt sie die Audio-Session auf „playback“ (das
Umstellen davor konnte den Ton auch im Vordergrund unterbrechen). Beim
Ablauf piepst die App im Vordergrund immer zusätzlich per WebAudio, außer
die Alarmdatei piepst nachweislich gerade – so bleibt es nie stumm, und
es gibt keinen Doppelton. Beim Zurückkommen meldet die App eine in der
Abwesenheit abgelaufene Pause nach.
Bei vollständig gesperrtem iPhone oder aktivem Stummschalter kann eine
Web-App trotzdem keinen Ton garantieren – der Bildschirm bleibt während
des Timers an (Wake Lock), der Timer rechnet per Ziel-Uhrzeit weiter und
zeigt beim Entsperren die richtige Restzeit bzw. die Nachmeldung.
