'use client';

import type { FormValues } from '@fuel/lib/fuel-receipt/form-schema';
import { profileOperations } from '@fuel/lib/fuel-receipt/profile-operations';
import type { ProfileStore } from '@fuel/lib/fuel-receipt/profile-storage';
import { Button } from '@repo/ui/Button';
import { Select } from '@repo/ui/Select';
import { useFormContext } from 'react-hook-form';

type ProfilePickerProps = {
  store: ProfileStore;
  onCommit: (next: ProfileStore, message: string) => void;
};

export function ProfilePicker({ store, onCommit }: ProfilePickerProps) {
  const { getValues, reset } = useFormContext<FormValues>();
  const selected = store.profiles.find((profile) => profile.id === store.lastUsedId);

  const choose = (id: string) => {
    const profile = store.profiles.find((item) => item.id === id);
    if (profile) reset(profileOperations.apply(getValues(), profile));
    onCommit(
      profileOperations.select(store, profile ? id : null),
      profile ? `Loaded ${profile.name}.` : '',
    );
  };

  const create = () => {
    const name = window.prompt('Name this Station Profile', getValues('stationName'))?.trim();
    if (name)
      onCommit(profileOperations.create(store, name, getValues()), `Saved profile ${name}.`);
  };

  const save = () => {
    if (!selected) return create();
    onCommit(
      profileOperations.update(store, selected.id, getValues()),
      `Updated ${selected.name}.`,
    );
  };

  const rename = () => {
    if (!selected) return;
    const name = window.prompt('Rename Station Profile', selected.name)?.trim();
    if (name) onCommit(profileOperations.rename(store, selected.id, name), `Renamed to ${name}.`);
  };

  const remove = () => {
    if (!selected || !window.confirm(`Delete the profile "${selected.name}"?`)) return;
    onCommit(profileOperations.remove(store, selected.id), `Deleted ${selected.name}.`);
  };

  return (
    <fieldset className="form-section">
      <legend>Station Profile</legend>
      <div className="field-stack">
        <label className="field-label" htmlFor="profile-select">
          Saved profiles
        </label>
        <Select
          id="profile-select"
          value={selected?.id ?? ''}
          onChange={(event) => choose(event.target.value)}
        >
          <option value="">No profile</option>
          {store.profiles.map((profile) => (
            <option key={profile.id} value={profile.id}>
              {profile.name}
            </option>
          ))}
        </Select>
      </div>
      <div className="form-actions">
        <Button type="button" variant="outline" onClick={create}>
          New
        </Button>
        <Button type="button" variant="outline" onClick={save}>
          Save
        </Button>
        {selected && (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                onCommit(
                  profileOperations.duplicate(store, selected.id),
                  `Duplicated ${selected.name}.`,
                )
              }
            >
              Duplicate
            </Button>
            <Button type="button" variant="outline" onClick={rename}>
              Rename
            </Button>
            <Button type="button" variant="outline" onClick={remove}>
              Delete
            </Button>
          </>
        )}
      </div>
    </fieldset>
  );
}
