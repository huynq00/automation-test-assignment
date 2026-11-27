import { randomUUID } from 'node:crypto';
import type { User } from '../test-data/types';

/**
 * Builds a brand-new user with a unique email on every call.
 *
 * Why unique: the target site is shared by everyone on the internet, and a
 * signup with an existing email fails ("Email Address already exist!").
 * A UUID fragment makes collisions between parallel workers / CI runs
 * practically impossible, so tests never depend on each other's data.
 */
export function buildUser(overrides: Partial<User> = {}): User {
  const id = randomUUID().slice(0, 8);
  return {
    title: 'Mr',
    name: `QA User ${id}`,
    email: `qa.auto.${Date.now()}.${id}@example.com`,
    password: `Pw!${id}`,
    birthDay: '15',
    birthMonth: '6',
    birthYear: '1995',
    firstName: 'Huy',
    lastName: `Tester${id}`,
    company: 'QA Corp',
    address1: `${id} Nguyen Hue Street`,
    address2: 'District 1',
    country: 'Singapore',
    state: 'Central',
    city: 'Singapore',
    zipcode: '700000',
    mobileNumber: '0901234567',
    ...overrides,
  };
}
