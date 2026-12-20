import { nanoid } from 'nanoid';

export type IdPrefix = 'cus' | 'call' | 'case' | 'evt';

/** Prefix plus a 21 character nanoid, e.g. `case_V1StGXR8_Z5jdHi6B-myT`. */
export function newId(prefix: IdPrefix): string {
  return `${prefix}_${nanoid()}`;
}
