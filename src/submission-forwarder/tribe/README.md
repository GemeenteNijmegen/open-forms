# Tribe

De TribeProcessor-lambda stuurt inzendingen uit Open Formulieren naar Tribe. Per Tribe-omgeving en type aanmelding kiest hij een processor, die met een eigen client en secret de Tribe-aanroepen doet. Hoe een inzending hier komt, hoe dry-run en foutafhandeling werken en hoe je een nieuw type toevoegt, staat in de [Tribe-docs](../../../docs/Tribe/README.md).

Autodelen werkt nu: één aanroep naar een formulier in Tribe. Hier komt het Energieloket bij, met twee formulieren (inwoner en VvE) die in meerdere stappen records in Tribe aanmaken. Wat er in Tribe komt, staat in [Energieloket](../../../docs/Tribe/Energieloket.md).

## Wat we opleveren

Het Energieloket komt er in een paar PR's. Elke PR begint met de docs, daarna de code. Hieronder staat per PR wat er samen wordt opgeleverd.

```mermaid
flowchart TD
    A["1. Secret en Bruno"]
    M["2. Autodelen in eigen map"]
    B["3. Objecttype"]
    T["4. Mapping naar Tribe"]
    C["5. Persoon in Tribe"]
    D["6. Inwoner: hele keten"]
    F["7. VvE"]
    G["8. Bijlagen"]

    A --> M
    M --> B
    B --> T
    T --> C
    C --> D
    D --> F
    F -.->|optioneel| G
```

## 1. Secret en Bruno

Opgeleverd in PR #828.

- Docs: wat het Energieloket in Tribe doet, en dit overzicht.
- Bruno: de Tribe-omgeving van het Energieloket met auth, een healthcheck en de keuzelijsten, verkenning van bestaande records, en testaanmeldingen voor inwoner en VvE die alle stappen in Tribe doen en weer opruimen.
- Een tweede secret voor de Tribe-omgeving van het Energieloket, dat de lambda mag lezen.

## 2. Autodelen in eigen map

Opgeleverd in PR #830.

- De code van Autodelen (processor, mapper, constants en tests) in een eigen map, autodelen. Alleen verplaatst en importregels aangepast; gedrag en logs blijven gelijk.
- Daarna komt het Energieloket in de map energieloket ernaast.

## 3. Objecttype

Opgeleverd in PR #832.

- Het deel energieloket in TribeVerzoek, met per veld welk formulierveld erbij hoort en waar het in Tribe komt. Ook velden die de formulieren nog niet vragen, zodat een nieuwe vraag geen nieuwe versie van het objecttype nodig heeft.
- Het Zod-schema, met een voorbeeldobject per formulier.
- De [mapping](energieloket/docs/mapping.md) per formulierveld en het [datamodel](energieloket/docs/datamodel.md), zodat Team Online de formulieren kan koppelen.

## 4. Mapping naar Tribe

Deze PR. Nog geen aanroep naar Tribe.

- Alle Tribe-ID's die het Energieloket gebruikt, met leesbare namen, in één bestand.
- Per formulier een vertaling van het object naar wat er naar Tribe gaat: Persoon met Particulier, Woning of VvE, en de notitie. Zie de [Energieloket-README](energieloket/README.md).
- Een antwoord dat niet in een Tribe-keuzelijst past, gaat als tekst mee.
- Per scenario een voorbeeldinzending met de verwachte gegevens voor Tribe als test.

## 5. Persoon in Tribe

De eerste echte aanroep naar Tribe.

- De lambda leest het secret van het Energieloket en kent de verwerking van het inwonerformulier.
- De verwerking maakt een Persoon aan met naam, e-mail, telefoon en adres, en in dezelfde aanroep de rol Particulier waarmee hij straks aan de woning hangt.
- Elke aanroep naar Tribe staat in de logs met OF-nummer, objectUuid, stap, Tribe-ID en duur.
- Dezelfde inzending opnieuw verwerken maakt geen tweede persoon. Is de uitkomst van een aanroep onzeker, dan stopt de verwerking. Een nieuwe aanmelding van dezelfde persoon geeft wel een nieuwe persoon.
- Acceptatie stuurt inzendingen echt naar Tribe, ook die van Autodelen.

## 6. Inwoner: hele keten

- De Woning, gekoppeld aan de Particulier.
- Een notitie op de woning, op acceptatie met TEST ACCEPTATIE bovenaan.
- Ook deze stappen maken bij opnieuw verwerken geen dubbele records.

## 7. VvE

- De verwerking van het VvE-formulier: Persoon, Particulier en VvE.
- Een notitie op de VvE met alles wat geen eigen veld in Tribe heeft.
- Docs voor beheer: een inzending volgen in de logs en opnieuw verwerken.

Daarna gaan de formulieren live: Team Online koppelt ze aan het objecttype, het loket test op acceptatie, daarna productie. Daar hoort geen eigen PR bij.

## 8. Bijlagen

Als laatste, eerst de inzending goed krijgen.

- De step function geeft de bestanden mee aan de Tribe-stap.
- De pdf en uploads komen als bijlage in Tribe, één aanroep per bestand.
