# Reguli de proiect — Editorial vs. Cod

- **Nu adăuga, nu inventa și nu modifica conținut editorial** (texte de prezentare, reflecții zilnice, citate, gânduri, articole, titluri editoriale, întrebări/răspunsuri de conținut).
- Conținutul editorial este creat exclusiv de proprietarul proiectului.
- Modificările făcute de agent trebuie să vizeze **exclusiv codul, funcționalitățile tehnice, arhitectura, securitatea, testele și forma (UI/CSS/layout)**, păstrând conținutul existent intact.
- Dacă o funcționalitate nouă cere text editorial nou, întreabă proprietarul sau folosește doar un slot/placeholder minim și lasă textul la latitudinea proprietarului.

## Arhitectură UI

- Aplicația web (`public/`) are deja structura finală cu **6 secțiuni**: `Acasă`, `Chat`, `Explorează`, `Planuri`, `Jurnal` și `Profil`.
- **Nu crea niciodată o navigație paralelă** și nu dubla meniuri sau tab-uri de top-level; orice funcționalitate nouă se integrează curat în cele 6 secțiuni existente.
