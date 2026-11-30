# Energieloket

Zet een Energieloket-inzending (TribeVerzoek met het deel energieloket) om naar de records die in de Tribe-omgeving van het Energieloket komen, voor het inwoner- en het VvE-formulier. Wat er in Tribe komt en waarom, staat in [Energieloket](../../../../docs/Tribe/Energieloket.md); per formulierveld de [mapping](docs/mapping.md), hoe de records samenhangen het [datamodel](docs/datamodel.md).

## Mappers

Een mapper is een pure functie: het object erin, de bodies voor Tribe eruit. Geen aanroep naar Tribe en geen logging.

```ts
import { mapInwonerAanmelding } from './mappers/inwoner-aanmelding';

const aanmelding = mapInwonerAanmelding(request, { reference: 'OF-ELINW001', acceptance: true });

aanmelding.persoon;        // body voor POST Relation_Person, met Adres en de Particulier
aanmelding.woning;         // body voor POST Woning, zonder de koppeling naar de Particulier
aanmelding.notitie;        // body voor POST Note, zonder de koppeling naar de Woning
aanmelding.choicesAsText;  // objectvelden waarvan het antwoord als tekst meegaat, zoals ['woning.verwarming']
```

mapVveAanmelding doet hetzelfde voor het VvE-formulier, met vve in plaats van woning.

De koppelingen tussen records ontbreken in de bodies, want de ID's ontstaan pas in Tribe. De verwerking zet ze erbij als het record bestaat: de Particulier in Individual persons van de Woning of VvE, de Woning of VvE in Entity van de notitie.

Elke body heeft het extern identifier van zijn stap (Service OpenForms, Type Energieloket.Persoon enzovoort, Id de referentie), zodat dezelfde inzending bij opnieuw verwerken haar records terugvindt. Met acceptance begint de notitie met TEST ACCEPTATIE, want acceptatie en productie schrijven in dezelfde Tribe-omgeving.

In choicesAsText staan alleen veldnamen, geen antwoorden. De verwerking logt ze, zodat zichtbaar wordt dat een formulier een optie heeft die de Tribe-keuzelijst niet kent.

## Verwerking van het inwonerformulier

De processor maakt in Tribe na elkaar de persoon, de Woning en de notitie aan, met de bodies van de mapper. Persoon, Adres en Particulier ontstaan in één POST, want alleen dan krijgt de Particulier de naam van de persoon.

Vóór elke stap zoekt de processor het extern identifier van die stap. Bij één treffer gebruikt hij het bestaande record, zonder treffer maakt hij het aan, bij meer dan één stopt hij. Zo maakt opnieuw verwerken alleen wat nog ontbreekt. Een mislukte POST herhaalt de processor niet zelf; de fout gaat naar de step function.

## Opbouw

| Pad | Wat |
|---|---|
| constants.ts | Alle Tribe-ID's van het Energieloket: entiteiten, velden per entiteit en keuzewaarden, met leesbare namen. |
| mappers | De mappers voor inwoner en VvE, met wat beide gebruiken: persoon, notitie en het opschonen van waarden. |
| processors | De verwerking per formulier: de stappen in Tribe. |
| test | Per scenario een inzending en de verwachte bodies naast elkaar in test/samples. |
| docs | [Mapping](docs/mapping.md) en [datamodel](docs/datamodel.md). |
