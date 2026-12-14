import { z } from 'zod';
import { profileFieldsSchema } from './profile-fields-schema';
import { readStorage } from './read-storage';
import { storageKeys } from './storage-keys';
import { writeStorage } from './write-storage';

const memory = z.object({ rate: z.string().max(12), density: z.string().max(10) });

const profileSchema = z.object({
  id: z.string().min(1).max(40),
  name: z.string().min(1).max(40),
  fields: profileFieldsSchema,
  lastReceiptNo: z.string().max(14),
  memory: z.object({ petrol: memory.optional(), diesel: memory.optional() }),
});

const storeSchema = z.object({
  version: z.literal(1),
  lastUsedId: z.string().nullable(),
  profiles: z.array(profileSchema).max(50),
});

export type StationProfile = z.infer<typeof profileSchema>;
export type ProfileStore = { profiles: StationProfile[]; lastUsedId: string | null };
type ProfileLoad = { store: ProfileStore; problem: 'corrupt' | 'unsupported' | null };

export const profileStorage = {
  load(): ProfileLoad {
    const empty: ProfileStore = { profiles: [], lastUsedId: null };
    const raw = readStorage(storageKeys.profiles);
    if (raw.status === 'missing' || raw.status === 'unavailable')
      return { store: empty, problem: null };
    if (raw.status === 'corrupt') return { store: empty, problem: 'corrupt' };
    const parsed = storeSchema.safeParse(raw.value);
    if (!parsed.success) {
      const version = (raw.value as { version?: unknown } | null)?.version;
      return { store: empty, problem: version === 1 ? 'corrupt' : 'unsupported' };
    }
    const { profiles, lastUsedId } = parsed.data;
    return {
      store: {
        profiles,
        lastUsedId: profiles.some(({ id }) => id === lastUsedId) ? lastUsedId : null,
      },
      problem: null,
    };
  },

  save(store: ProfileStore) {
    return writeStorage(storageKeys.profiles, { version: 1, ...store });
  },
};
