/**
 * Tribe Energieloket: technical Tribe names and IDs behind functional names, from the OData metadata and the choice lists.
 * Only change these after a new export of the metadata or a choice list.
 */

/** Entity sets, also the path of the POST. */
export const ENERGIELOKET_ENTITIES = {
  PERSOON: 'Relation_Person',
  WONING: '_8e7ed9fb__a892__4cf1__9402__2428fcbc8022',
  VVE: 'b648f649__2c42__45bf__8fac__86e5453d1d06',
  NOTITIE: 'Note',
  EXTERN_IDENTIFIER: 'ExternalId',
} as const;

/** Standard Tribe fields of a Persoon. ADRES and PARTICULIER create the related records in the same POST. */
export const PERSOON_FIELDS = {
  VOORNAAM: 'FirstName',
  TUSSENVOEGSEL: 'MiddleName',
  ACHTERNAAM: 'LastName',
  EMAILADRES: 'EmailAddress',
  TELEFOONNUMMER: 'PhoneNumber',
  ADRES: 'Address',
  PARTICULIER: 'Person',
  EXTERNE_IDS: 'ExternalIds',
} as const;

/** Standard Tribe fields of an Adres. HUISNUMMER is a number in Tribe. */
export const ADRES_FIELDS = {
  STRAAT: 'Street',
  HUISNUMMER: 'HouseNumber',
  TOEVOEGING: 'HouseNumberSuffix',
  POSTCODE: 'Postalcode',
  PLAATS: 'City',
} as const;

/** The role Particulier, created inside the Persoon POST so Tribe fills its name. */
export const PARTICULIER = {
  ODATA_TYPE: '#OData.Relationship.Person.Private',
  EIGENAAR_BEWONER: '_42468f04__ca16__47ed__9777__5daad9efffac',
} as const;

/**
 * Fields of the Woning. Choice fields take `{ ID }`, list fields `[{ ID }]` with the matching `*_IDS` below.
 * ADRES is the title in the Tribe UI. VERWARMINGSSYSTEEM is spelled "Verwarmingssyteem" in Tribe.
 */
export const WONING_FIELDS = {
  ADRES: '_6d03d538__188f__4281__b857__00aa82ae173b',
  STRAAT: 'a381bd06__691d__4a71__a232__72edc01ef2b6',
  HUISNUMMER: 'fa93aaea__45e7__4d78__aef3__969879d15a2a',
  HUISNUMMERTOEVOEGING: 'a09a8140__4666__4317__af25__267c7708b3f1',
  POSTCODE: '_6038fdfc__f70c__4ea0__8059__84b5ea804a9f',
  WOONPLAATS: 'f44e4204__16dc__4e61__8d3b__aaadbe3a96af',
  BUURT: 'a6c33d79__f3fd__4b47__af1d__382e8752d74a',
  WONINGTYPE: 'ec0972f9__3a8d__439c__a6bf__9db14a37edbf',
  BOUWJAAR: 'd2e76322__e9ce__4a80__beb9__bc261ca6f6e1',
  EIGENAAR_BEWONER: 'b91d74ef__3c35__4c07__955f__7c19435d0d4f',
  MONUMENT: '_5bf9fdb7__65c8__4287__b5a9__45ace3eac221',
  GASVERBRUIK_M3: '_137e5ec1__f901__4f3d__af0c__6a297dd5a0e0',
  ELEKTRICITEITSVERBRUIK_KWH: 'f78a228c__c5d8__4e4e__8333__dacf8933b7a8',
  VERWARMINGSSYSTEEM: '_412a6c6b__8047__43da__81a7__d1195f7e6484',
  ANDER_VERWARMINGSSYSTEEM: '_83676cbd__b582__41a4__ab5d__7118c914930a',
  LEEFTIJD_VERWARMINGSSYSTEEM: 'e916919f__3831__45e4__bcdc__f3d2b9681d45',
  GEDANE_VERBETERINGEN: '_284583f2__ea5c__4db8__98a0__edc465012a5b',
  ANDERE_VERBETERINGEN: '_8a65efb4__f017__487c__864a__a05adc8f1b3c',
  WENSEN_VOOR_VERBETERING: '_9ef0d116__92c3__44a0__bfe2__92f073a07cbc',
  ANDERE_WENSEN: '_8e247522__abc7__4691__aaf5__5fc51260838b',
  ANDERE_BEKENDHEID_ENERGIELOKET: '_89daa274__6739__4704__8f17__184b29669bc6',
  HUISBEZOEK: '_36378ff4__75b1__47c2__a618__b7762ada7d79',
  INDIVIDUAL_PERSONS: 'a555ba50__42f7__4bfe__9381__d6ca53326a03',
  EXTERNE_IDS: 'ExternalIds',
} as const;

/** Fields of the VvE. NAAM is the title in the Tribe UI; the three yes/no fields are Boolean. */
export const VVE_FIELDS = {
  NAAM: '_00c80aa2__37df__4a25__8bb9__f76e0b43f8a9',
  AANTAL_ADRESSEN: '_35bf3758__43b9__41e0__81f6__e0273a943fc4',
  BOUWJAAR_WONINGEN: 'cfed9f58__f19b__44a7__a27e__cf1614e45789',
  VERHOUDING_EIGENDOM: 'b8d66639__a976__4faa__a921__477a52c34dee',
  PERCENTAGE_EIGENAAR_BEWONERS: '_5d7a3721__6f5a__4e01__94f1__982b43ba25fb',
  HOOFD_EN_ONDERSPLITSING: '_05c4015c__739a__450a__9ce1__9ac2e428e48b',
  JAAR_SPLITSINGSAKTE: '_080804b6__bfa6__400b__adf1__97bbfee2f9ad',
  MJOP: '_4b197f02__4894__409d__be28__2dc5a633aeee',
  DUURZAAMHEIDSCOMMISSIE: '_4f5cf471__7b3c__42fb__8486__86bf1b2b488a',
  ANDERE_VERBETERING_GEDAAN: 'bdf8d137__e37a__4020__8dc3__88aef053fe9d',
  ANDERE_WENS: '_96ad7125__1ff8__4eef__a842__f50b7e6a7ea1',
  INDIVIDUAL_PERSONS: 'f97137fe__b560__439d__bce4__04344f501573',
  EXTERNE_IDS: 'ExternalIds',
} as const;

export const NOTITIE_FIELDS = {
  INHOUD: 'Content',
  RECORD: 'Entity',
  EXTERNE_IDS: 'ExternalIds',
} as const;

/** Every record the koppeling creates gets an external identifier with the OF reference as Id, used to find it again on a redrive. */
export const EXTERN_IDENTIFIER = {
  SERVICE: 'OpenForms',
  TYPE: {
    PERSOON: 'Energieloket.Persoon',
    PARTICULIER: 'Energieloket.Particulier',
    WONING: 'Energieloket.Woning',
    VVE: 'Energieloket.VvE',
    NOTITIE: 'Energieloket.Notitie',
  },
} as const;

/** Choice list "Woonplaats", for WONING_FIELDS.WOONPLAATS. */
export const WOONPLAATS_IDS = {
  NIJMEGEN: '20266d61-8ff2-4a16-8e23-9f1d491a6410',
  LENT: '127f4d5d-f213-4d2f-9ce9-b8c6b34693f1',
} as const;

/** Choice list "Woningtype", for WONING_FIELDS.WONINGTYPE. */
export const WONINGTYPE_IDS = {
  TUSSENWONING: 'e081d51c-bd6a-4880-9e0a-b9506f54d047',
  HOEKWONING: '2e7632dc-e9e8-4f42-9296-5adc9a2aafe4',
  TWEE_ONDER_EEN_KAP: 'd7f17207-b2a9-4835-92e8-f78a12cc990a',
  VRIJSTAANDE_WONING: 'be1baf23-d63c-4f28-80a7-6cdd2459e634',
  BOVENWONING: 'a03452c6-4110-4fb3-9265-7c272e2849f8',
  BENEDENWONING: '474aec06-9785-4ab5-bb31-d1620f92bbea',
  APPARTEMENT: 'a4c84b76-23de-486d-8bb1-2e347f5758ee',
} as const;

/** Choice list "Verwarmingssysteem", for WONING_FIELDS.VERWARMINGSSYSTEEM. */
export const VERWARMINGSSYSTEEM_IDS = {
  GASKACHEL_GEISER: '470de501-c0f7-479f-86ed-d274e89bdcc0',
  VR_KETEL_GEISER: 'c13ac30a-9fe6-4e51-bfe9-532328d1d724',
  HR_COMBIKETEL: 'e3db28a4-54ff-4556-b0f6-66a029522673',
  VR_COMBIKETEL_ZONNEBOILER: 'ac627703-7fb0-4f1f-8174-a874f015ac88',
  HR_COMBIKETEL_ZONNEBOILER: '3151f618-36a4-418c-8471-0092a0bb10f8',
  STADSVERWARMING: '3184b50b-4e05-441a-98b0-a05a567e086f',
  HYBRIDE_WARMTEPOMP: '899a5fde-ba32-47a4-a95c-62503fdfb23c',
  ANDERS: '38227034-73cd-47b1-8241-c3a963622338',
} as const;

/** Choice list "Verbetering/wens", for WONING_FIELDS.GEDANE_VERBETERINGEN and WONING_FIELDS.WENSEN_VOOR_VERBETERING. */
export const VERBETERING_WENS_IDS = {
  DAKISOLATIE: '7e1423c7-2597-4dd6-8835-5f58c1fb02ee',
  ISOLATIEGLAS: '2729652b-85b8-4d20-b039-5fe64214f676',
  GEVEL_SPOUWMUURISOLATIE: 'e1de4c95-25e4-495b-b242-7524d964ba2b',
  BODEM_VLOERISOLATIE: 'fabf1d7d-0699-4416-a78e-e3ccbc8d6dc4',
  ZONNEPANELEN_OF_PVT: '4f6888c8-6105-4caf-90c8-d486a6d5dc70',
  ZONNEBOILER: '09729330-66b5-4364-8501-4dfbe8bb2433',
  HYBRIDE_WARMTEPOMP: '8e4ce415-8c4e-40e1-80b5-b99719360bc3',
  VENTILATIE: '0a4192dd-8300-483e-bd2a-79a2a25060a8',
  ANDERS: '4833fc1f-c5f5-4fef-b6a6-6dc63508bcbf',
} as const;

/** Choice list "Verhouding eigendom", for VVE_FIELDS.VERHOUDING_EIGENDOM. */
export const VERHOUDING_EIGENDOM_IDS = {
  ALLEEN_KOOP: 'aa7817a2-dd89-427a-97ad-c0a67c80d154',
  ALLEEN_HUUR: 'ab192ad6-52f3-476a-aa53-e058c60fd785',
  MIX_HUUR_KOOP: '65eb38bd-a7b6-4472-80e4-810edd9268ed',
} as const;

/** Choice list "Wijk", for WONING_FIELDS.BUURT, keyed by the name in Tribe. Five names start with whitespace in Tribe; trimmed here. */
export const WIJK_IDS_BY_NAME: Record<string, string> = {
  'Benedenstad': '01a1229a-53e6-456f-abca-2434bab217b7',
  'Stadscentrum': '2733718f-23d7-429a-ae08-1021e6411528',
  'Bottendaal': 'a106fbbb-5351-4e61-8cdc-5e428d906c6d',
  'Galgenveld': '5a2e3af3-24d6-40fb-948a-8e0cf0dc4a74',
  'Altrade': '8ec5bdf3-5261-40ed-b339-03bb53be8147',
  'Hunnerberg': '93dfe30a-9f53-4b1a-a74e-9a1508f8933d',
  'Hengstdal': '5f0cf90d-0983-4a63-9c22-2366d564e416',
  'Kwakkenberg': 'e196b6cb-42c5-4231-aa5e-3932c31b7f00',
  'Groenewoud': '21a96512-f1f1-4311-b2b4-945abedc034d',
  'Ooyse Schependom': '84313bf5-761e-471c-8331-fff52d89c23d',
  'Biezen': '24b1afdc-dd6e-4a0f-9a39-10e05fa21583',
  'Wolfskuil': '6dee5696-de0c-4830-8999-b3a44740b49b',
  'Hees': 'd7a06a02-e1b7-4689-8b31-4165123287d5',
  'Heseveld': '298067a0-f8ee-4129-b353-21e4e01d03b9',
  'Neerbosch-Oost': '5a0f7727-e4ee-4ec0-8af5-7c35490c2e89',
  'Nije Veld': '4d936eea-069b-437c-9121-6b26d8e1aa63',
  'Hazenkamp': 'ff6f9ba8-7474-4d4c-a693-7ac3f3db2827',
  'Goffert': 'd2bc7a2a-c81d-4c9e-9264-e95f26b4e715',
  'St. Anna': '13783e21-d40e-4a06-bb0d-f5e18790f529',
  'Heijendaal': '3059cd72-8a85-4947-b4ef-92ce6feb857e',
  'Hatertse Hei': '8b77b030-92be-4ee7-b7cf-bef5fed68542',
  'Grootstal': '9ce98ecc-e11b-4f45-b203-d286f6a053c3',
  'Hatert': 'd3caa4fd-85a9-4248-9e44-b0261d0b9949',
  'Brakkenstein': '62252f33-ac0b-42ff-9067-f477e0608ba7',
  'Tolhuis': 'f827f03b-483f-4a2b-a829-1a7d67694bb7',
  'Zwanenveld': '1560e8a3-7af0-4946-9511-404329dbd58a',
  'Meijhorst': 'd61147ca-c789-422d-bead-0da34524fc91',
  'Lankforst': '62b8197e-f126-4cf3-bf5c-3184fae95a9b',
  'Aldenhof': '95ba7b27-1073-4ef5-95d2-0c5770cc7d23',
  'Malvert': '464f7c23-d4dc-4202-8c04-2599542eb2dc',
  'Weezenhof': 'd23ea733-b13d-4d5c-9053-1475d0b68912',
  'Vogelzang': 'f58de3b8-40fd-4d81-8664-545d63446195',
  'Staddijk': 'f9a6ea58-e4f4-4339-9e09-9f3215f9d450',
  '\'t Acker': '805c4644-5da5-414d-8a87-c07af6f2069b',
  'De Kamp': 'df116b5c-ef5d-43bd-b126-b61e33406391',
  '\'t Broek': '5b5f080f-6c08-4bad-b2fb-2b8cc94134cd',
  'Kerkenbos': 'fb4598dd-c0d9-475b-805f-19590154a11e',
  'Westkanaaldijk': 'c3544e93-173f-4255-ac02-aafe9254a635',
  'Neerbosch-West': 'e7f76067-4395-4978-a8ea-39592fb598db',
  'Bijsterhuizen': '3dba9975-c485-4323-8dc4-2876d3a56b23',
  'Oosterhout': '56c54503-94ec-4e3b-abd9-d3afdcc349fc',
  'Ressen': '1b828179-435d-4c51-8c76-8e2863c83b6f',
  'Lent': '2e1ee241-1230-476a-a4a9-cbf275fd824d',
  'Haven- en industrieterrein': 'befdf426-dd4c-46e2-82b2-6ca8d68c816e',
};
