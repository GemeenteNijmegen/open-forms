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

// Splits "12a" or "12 a" into number and addition, unless the form delivered the addition separately.
export function splitHuisnummer(huisnummer: unknown, toevoeging: unknown): { nummer?: string; toevoeging?: string } {
  const nummer = text(huisnummer);
  const losseToevoeging = text(toevoeging);
  if (nummer === undefined || losseToevoeging !== undefined) {
    return { nummer, toevoeging: losseToevoeging };
  }
  const match = /^(\d+)\s*-?\s*(.*)$/.exec(nummer);
  return match ? { nummer: match[1], toevoeging: text(match[2]) } : { nummer };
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
