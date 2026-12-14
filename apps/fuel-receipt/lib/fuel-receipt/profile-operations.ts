import type { FormValues } from './form-schema';
import { nextReceiptNumber } from './next-receipt-number';
import { profileFieldsSchema } from './profile-fields-schema';
import type { ProfileStore, StationProfile } from './profile-storage';

const fieldKeys = profileFieldsSchema.keyof().options;

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

function snapshot(values: FormValues, previous?: StationProfile) {
  const fields = Object.fromEntries(
    fieldKeys.map((key) => [key, values[key]]),
  ) as StationProfile['fields'];
  const memory = {
    ...previous?.memory,
    [values.product]: { rate: values.rate, density: values.density },
  };
  return { fields, memory, lastReceiptNo: values.receiptNo };
}

export const profileOperations = {
  create(store: ProfileStore, name: string, values: FormValues): ProfileStore {
    const profile: StationProfile = { id: newId(), name: name.trim(), ...snapshot(values) };
    return { profiles: [...store.profiles, profile], lastUsedId: profile.id };
  },

  update(store: ProfileStore, id: string, values: FormValues): ProfileStore {
    return {
      ...store,
      profiles: store.profiles.map((profile) =>
        profile.id === id ? { ...profile, ...snapshot(values, profile) } : profile,
      ),
    };
  },

  duplicate(store: ProfileStore, id: string): ProfileStore {
    const source = store.profiles.find((profile) => profile.id === id);
    if (!source) return store;
    const copy = { ...source, id: newId(), name: `${source.name} copy`.slice(0, 40) };
    return { profiles: [...store.profiles, copy], lastUsedId: copy.id };
  },

  rename(store: ProfileStore, id: string, name: string): ProfileStore {
    return {
      ...store,
      profiles: store.profiles.map((profile) =>
        profile.id === id ? { ...profile, name: name.trim() } : profile,
      ),
    };
  },

  remove(store: ProfileStore, id: string): ProfileStore {
    return {
      profiles: store.profiles.filter((profile) => profile.id !== id),
      lastUsedId: store.lastUsedId === id ? null : store.lastUsedId,
    };
  },

  select(store: ProfileStore, id: string | null): ProfileStore {
    return { ...store, lastUsedId: id };
  },

  // Profile fields, the remembered rate/density for the current product, and the next receipt number.
  apply(values: FormValues, profile: StationProfile): FormValues {
    return {
      ...values,
      ...profile.fields,
      ...profileOperations.remembered(profile, values.product, values),
      receiptNo: nextReceiptNumber(profile.lastReceiptNo),
    };
  },

  remembered(profile: StationProfile, product: FormValues['product'], values: FormValues) {
    const saved = profile.memory[product];
    return { rate: saved?.rate ?? values.rate, density: saved?.density ?? values.density };
  },
};
