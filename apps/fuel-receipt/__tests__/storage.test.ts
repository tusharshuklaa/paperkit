import { beforeEach, describe, expect, it } from 'bun:test';
import { clearSavedData } from '../lib/fuel-receipt/clear-saved-data';
import { draftStorage } from '../lib/fuel-receipt/draft-storage';
import { profileOperations } from '../lib/fuel-receipt/profile-operations';
import { profileStorage } from '../lib/fuel-receipt/profile-storage';
import { storageKeys } from '../lib/fuel-receipt/storage-keys';
import { filledValues } from './fixtures/filled-values';
import { type FakeStorage, installLocalStorage } from './fixtures/install-local-storage';

let fake: FakeStorage;
beforeEach(() => {
  fake = installLocalStorage();
});

const empty = { profiles: [], lastUsedId: null };

it('loads v1 drafts and profiles saved before receipt options existed', () => {
  const store = profileOperations.create(empty, 'Main', filledValues);
  const options = [
    'greeting',
    'duplicateCopy',
    'showSeparators',
    'showTemplateFooter',
    'extraTopMm',
    'extraBottomMm',
  ];
  const legacy = (key: string, value: unknown) => (options.includes(key) ? undefined : value);
  fake.data.set(storageKeys.draft, JSON.stringify({ version: 1, values: filledValues }, legacy));
  fake.data.set(storageKeys.profiles, JSON.stringify({ version: 1, ...store }, legacy));
  expect(draftStorage.load()).toEqual(filledValues);
  expect(profileStorage.load()).toEqual({ store, problem: null });
});

it('round-trips custom receipt options in profiles and drafts', () => {
  const options = {
    greeting: '',
    duplicateCopy: true,
    showSeparators: true,
    showTemplateFooter: true,
    extraTopMm: 12,
    extraBottomMm: 5,
    address: 'SEC-21A\nNOIDA',
  };
  const values = { ...filledValues, ...options };
  profileStorage.save(profileOperations.create(empty, 'Main', values));
  draftStorage.save(values);
  expect(profileStorage.load().store.profiles[0]?.fields).toMatchObject(options);
  expect(draftStorage.load()).toEqual(values);
});

describe('profileOperations', () => {
  it('creates a profile from the form and marks it last used', () => {
    const store = profileOperations.create(empty, ' Main outlet ', filledValues);
    const [profile] = store.profiles;
    expect(profile).toMatchObject({
      name: 'Main outlet',
      lastReceiptNo: 'K4521',
      memory: { petrol: { rate: '98.25', density: '745.3' } },
    });
    expect(profile?.fields.stationName).toBe('SHREE GANESH FUELS');
    expect(store.lastUsedId).toBe(profile?.id as string);
  });

  it('applies profile fields, remembered rate and density, and the next receipt number', () => {
    const store = profileOperations.create(empty, 'Main', filledValues);
    const profile = store.profiles[0];
    if (!profile) throw new Error('missing profile');
    const applied = profileOperations.apply(
      { ...filledValues, stationName: '', rate: '', density: '', receiptNo: '' },
      profile,
    );
    expect(applied).toMatchObject({
      stationName: 'SHREE GANESH FUELS',
      rate: '98.25',
      density: '745.3',
      receiptNo: 'K4522',
    });
  });

  it('remembers rate and density separately for each product', () => {
    let store = profileOperations.create(empty, 'Main', filledValues);
    const id = store.profiles[0]?.id as string;
    store = profileOperations.update(store, id, {
      ...filledValues,
      product: 'diesel',
      rate: '90.1',
      density: '830',
    });
    expect(store.profiles[0]?.memory).toEqual({
      petrol: { rate: '98.25', density: '745.3' },
      diesel: { rate: '90.1', density: '830' },
    });
  });

  it('duplicates, renames, and deletes', () => {
    let store = profileOperations.create(empty, 'Main', filledValues);
    const id = store.profiles[0]?.id as string;
    store = profileOperations.duplicate(store, id);
    expect(store.profiles.map((profile) => profile.name)).toEqual(['Main', 'Main copy']);
    const copyId = store.profiles[1]?.id as string;
    expect(copyId).not.toBe(id);
    store = profileOperations.rename(store, copyId, 'Branch');
    expect(store.profiles[1]?.name).toBe('Branch');
    store = profileOperations.remove(store, copyId);
    expect(store.profiles).toHaveLength(1);
    expect(store.lastUsedId).toBeNull();
  });
});

describe('profileStorage', () => {
  it('round-trips a store', () => {
    const store = profileOperations.create(empty, 'Main', filledValues);
    expect(profileStorage.save(store)).toEqual({ saved: true });
    expect(profileStorage.load()).toEqual({ store, problem: null });
  });

  it('starts empty with no problem when nothing is saved', () => {
    expect(profileStorage.load()).toEqual({ store: empty, problem: null });
  });

  it('reports corrupt JSON and unsupported versions instead of throwing', () => {
    fake.data.set(storageKeys.profiles, '{not json');
    expect(profileStorage.load()).toEqual({ store: empty, problem: 'corrupt' });
    fake.data.set(storageKeys.profiles, JSON.stringify({ version: 99, profiles: [] }));
    expect(profileStorage.load()).toEqual({ store: empty, problem: 'unsupported' });
    fake.data.set(
      storageKeys.profiles,
      JSON.stringify({ version: 1, profiles: [{ id: 1 }], lastUsedId: null }),
    );
    expect(profileStorage.load()).toEqual({ store: empty, problem: 'corrupt' });
  });

  it('on a full quota reports it and keeps the previously saved data', () => {
    const first = profileOperations.create(empty, 'Main', filledValues);
    profileStorage.save(first);
    const before = fake.data.get(storageKeys.profiles);
    fake.failWrites();
    const result = profileStorage.save(
      profileOperations.duplicate(first, first.profiles[0]?.id as string),
    );
    expect(result).toEqual({ saved: false, reason: 'quota' });
    expect(fake.data.get(storageKeys.profiles)).toBe(before);
  });

  it('drops a last-used pointer that no profile owns', () => {
    const store = profileOperations.create(empty, 'Main', filledValues);
    profileStorage.save({ ...store, lastUsedId: 'gone' });
    expect(profileStorage.load().store.lastUsedId).toBeNull();
  });
});

describe('draftStorage', () => {
  it('stores nothing until the user keeps a draft', () => {
    expect(fake.data.size).toBe(0);
    expect(draftStorage.load()).toBeNull();
  });

  it('keeps and restores a draft, and clears it', () => {
    const draft = { ...filledValues, presetType: 'volume' as const, volume: '00046.72' };
    expect(draftStorage.save(draft)).toEqual({ saved: true });
    expect(draftStorage.load()).toEqual(draft);
    expect(draftStorage.clear()).toBe(true);
    expect(draftStorage.load()).toBeNull();
  });

  it('ignores corrupt, old, or invalid drafts', () => {
    fake.data.set(storageKeys.draft, 'nope');
    expect(draftStorage.load()).toBeNull();
    fake.data.set(storageKeys.draft, JSON.stringify({ version: 2, values: filledValues }));
    expect(draftStorage.load()).toBeNull();
    fake.data.set(
      storageKeys.draft,
      JSON.stringify({ version: 1, values: { ...filledValues, rate: '0' } }),
    );
    expect(draftStorage.load()).toBeNull();
  });

  it('reports quota errors', () => {
    fake.failWrites();
    expect(draftStorage.save(filledValues)).toEqual({ saved: false, reason: 'quota' });
  });
});

describe('clearSavedData', () => {
  it('removes only PaperKit fuel receipt keys', () => {
    draftStorage.save(filledValues);
    profileStorage.save(profileOperations.create(empty, 'Main', filledValues));
    fake.data.set('paperkit.driver-salary-slip.draft', '{}');
    expect(clearSavedData()).toBe(true);
    expect(Array.from(fake.data.keys())).toEqual(['paperkit.driver-salary-slip.draft']);
  });
});
