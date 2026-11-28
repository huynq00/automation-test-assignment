import type { Locator } from '@playwright/test';

/** Subset of the browser's ValidityState that the tests care about. */
export interface FieldValidity {
  valid: boolean;
  valueMissing: boolean;
  typeMismatch: boolean;
  message: string;
}

/**
 * Reads the native HTML5 constraint-validation state of an input.
 * Used for forms where the browser (not the server) blocks invalid input,
 * so there is no error text in the DOM to assert on.
 */
export async function fieldValidity(input: Locator): Promise<FieldValidity> {
  return input.evaluate((el: HTMLInputElement) => ({
    valid: el.validity.valid,
    valueMissing: el.validity.valueMissing,
    typeMismatch: el.validity.typeMismatch,
    message: el.validationMessage,
  }));
}
