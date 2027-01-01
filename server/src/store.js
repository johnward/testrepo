import { randomUUID } from 'node:crypto';

export function createStore() {
  const contacts = [];

  return {
    add(fields) {
      const contact = { id: randomUUID(), ...fields };
      contacts.push(contact);
      return contact;
    },
    list() {
      return contacts.toSorted((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: 'accent' }),
      );
    },
  };
}
