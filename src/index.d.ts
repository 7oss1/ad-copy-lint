export type Level = 'error' | 'warning';

export type Rule =
  | 'unknown-field'
  | 'not-text'
  | 'too-few'
  | 'too-many'
  | 'too-long'
  | 'over-recommended'
  | 'no-short-text'
  | 'unmeasured-dynamic-text'
  | 'hidden-characters'
  | 'forbidden-character'
  | 'unsupported-character'
  | 'phone-number'
  | 'repeated-punctuation'
  | 'duplicate';

export interface Issue {
  level: Level;
  rule: Rule;
  message: string;
  field?: string;
  /** Position in the field, starting at 0. */
  index?: number;
  text?: string;
  /** Counted length, for "too-long" and "over-recommended". */
  length?: number;
  limit?: number;
}

export interface Ad {
  /** For example "google-rsa". */
  format: string;
  /** Only used to label the result. */
  name?: string;
  [field: string]: string | string[] | undefined;
}

export type DoubleWidth = 'cjk' | 'emoji';

export interface FieldSpec {
  column: string;
  min: number;
  max?: number;
  maxLength?: number;
  recommendedLength?: number;
  atLeastOneWithin?: number;
  forbidden?: string[];
  unsupported?: string[];
  noEmoji?: boolean;
}

export interface Source {
  url: string;
  covers: string;
  checkedOn: string;
  status: 'verified' | 'needs-confirmation';
}

export interface Format {
  id: string;
  platform: string;
  name: string;
  doubleWidth: DoubleWidth[];
  dynamicText: boolean;
  ignoreOuterSpaces?: boolean;
  fields: Record<string, FieldSpec>;
  rules: string[];
  sources: Source[];
}

export const formats: Format[];
export function getFormat(id: string): Format | undefined;
export function lintAd(ad: Ad): Issue[];
export function lintAds(ads: Ad[]): { ad: Ad; issues: Issue[] }[];
export function countCharacters(text: string, options?: { doubleWidth?: DoubleWidth[]; ignoreOuterSpaces?: boolean }): number;
