import { EXTERN_IDENTIFIER } from '../constants';

export type TribeBody = Record<string, unknown>;

export function setIfPresent(body: TribeBody, field: string, value: unknown): void {
  if (value !== undefined) {
    body[field] = value;
  }
}

// Form values are often pasted, so trim and turn non-breaking spaces into normal spaces.
export function text(value: unknown): string | undefined {
  if (value === null || value === undefined || typeof value === 'object') {
    return undefined;
  }
  const normalized = String(value).replace(/ /g, ' ').trim();
  return normalized === '' ? undefined : normalized;
}

export function number(value: unknown): number | undefined {
  return typeof value === 'number' ? value : undefined;
}

export function postcode(value: unknown): string | undefined {
  return text(value)?.replace(/\s/g, '').toUpperCase();
}

/**
 * The leading digits are the number; the rest of the field and a separately delivered addition together form the addition.
 * Without leading digits, such as "hs", the field stays whole as the number.
 */
export function splitHuisnummer(huisnummer: unknown, toevoeging: unknown): { nummer?: string; toevoeging?: string } {
  const nummer = text(huisnummer);
  const losseToevoeging = text(toevoeging);
  const cijfersEnRest = nummer === undefined ? null : /^(\d+)\s*-?\s*(.*)$/.exec(nummer);
  if (!cijfersEnRest) {
    return { nummer, toevoeging: losseToevoeging };
  }
  const [, cijfers, rest] = cijfersEnRest;
  return { nummer: cijfers, toevoeging: text([rest, losseToevoeging ?? ''].join(' ')) };
}

// The house number as the applicant wrote it, for a title. A separate addition goes directly behind it if it starts with a letter.
export function huisnummerAlsTekst(huisnummer: unknown, toevoeging: unknown): string | undefined {
  const nummer = text(huisnummer);
  const losseToevoeging = text(toevoeging);
  if (nummer === undefined || losseToevoeging === undefined) {
    return nummer ?? losseToevoeging;
  }
  return /^\p{L}/u.test(losseToevoeging) ? `${nummer}${losseToevoeging}` : `${nummer} ${losseToevoeging}`;
}

export function jaNee(value: unknown): boolean | undefined {
  if (value === true || text(value)?.toLowerCase() === 'ja') {
    return true;
  }
  if (value === false || text(value)?.toLowerCase() === 'nee') {
    return false;
  }
  return undefined;
}

export function checkedOptions(checkboxes: Record<string, boolean> | null | undefined): string[] {
  return Object.entries(checkboxes ?? {}).filter(([, checked]) => checked === true).map(([option]) => option);
}

export function joinText(values: Array<string | undefined>): string | undefined {
  return text(values.filter((value) => value !== undefined).join(', '));
}

export function externalId(type: string, reference: string): TribeBody {
  return { Service: EXTERN_IDENTIFIER.SERVICE, Type: type, Id: reference };
}

export function mapChoice(body: TribeBody, field: string, value: unknown, idByOption: Record<string, string>, onUnknown: () => void): void {
  const option = text(value);
  if (option === undefined) {
    return;
  }
  if (idByOption[option] !== undefined) {
    body[field] = { ID: idByOption[option] };
  } else {
    onUnknown();
  }
}

export function optionLabel(value: unknown, labels: Record<string, string>): string | undefined {
  const option = text(value);
  return option === undefined ? undefined : labels[option] ?? option;
}
