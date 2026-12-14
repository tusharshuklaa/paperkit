'use client';

import { CustomerAndTimeFields } from '@fuel/components/CustomerAndTimeFields';
import { DispenseFields } from '@fuel/components/DispenseFields';
import { EffectsControls } from '@fuel/components/EffectsControls';
import { LookControls } from '@fuel/components/LookControls';
import { ProfilePicker } from '@fuel/components/ProfilePicker';
import { ReceiptPreview } from '@fuel/components/ReceiptPreview';
import { ReceiptTabs } from '@fuel/components/ReceiptTabs';
import { StationFields } from '@fuel/components/StationFields';
import { clearSavedData } from '@fuel/lib/fuel-receipt/clear-saved-data';
import { createDefaultValues } from '@fuel/lib/fuel-receipt/create-default-values';
import { draftStorage } from '@fuel/lib/fuel-receipt/draft-storage';
import { type FormValues, formSchema } from '@fuel/lib/fuel-receipt/form-schema';
import { profileOperations } from '@fuel/lib/fuel-receipt/profile-operations';
import { type ProfileStore, profileStorage } from '@fuel/lib/fuel-receipt/profile-storage';
import { zodResolver } from '@hookform/resolvers/zod';
import { printDocument } from '@repo/document-engine';
import { Button } from '@repo/ui/Button';
import { Download, Printer, RotateCcw, Save, Trash2, Undo2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { type FieldErrors, type FieldPath, FormProvider, useForm, useWatch } from 'react-hook-form';

const EMPTY_STORE: ProfileStore = { profiles: [], lastUsedId: null };

const saveFailure = {
  quota: 'Browser storage is full. Nothing new was saved and your earlier saved data is unchanged.',
  unavailable: 'This browser could not save data. Nothing new was saved.',
} as const;

export function FuelReceipt() {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    // Placeholder date until the browser clock is read on mount; the server clock would be stale here.
    defaultValues: createDefaultValues(new Date(2000, 0, 1, 12, 0)),
    mode: 'onTouched',
    shouldFocusError: false,
  });
  const [activeTab, setActiveTab] = useState('Station');
  const formRef = useRef<HTMLFormElement>(null);
  const values = useWatch({ control: form.control }) as FormValues;
  const [store, setStore] = useState<ProfileStore>(EMPTY_STORE);
  const [hasDraft, setHasDraft] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  useEffect(() => {
    const now = new Date();
    const { store: saved, problem } = profileStorage.load();
    const profile = saved.profiles.find(({ id }) => id === saved.lastUsedId);
    const defaults = createDefaultValues(now);
    form.reset(profile ? profileOperations.apply(defaults, profile) : defaults);
    setStore(saved);
    setHasDraft(draftStorage.load() !== null);
    if (problem) {
      setMessage(
        problem === 'corrupt'
          ? 'Saved profiles could not be read. Saving a profile will replace them.'
          : 'Saved profiles were written by another version. Saving a profile will replace them.',
      );
    }
  }, [form]);

  const commitProfiles = (next: ProfileStore, done: string) => {
    const result = profileStorage.save(next);
    if (result.saved) setStore(next);
    setMessage(result.saved ? done : saveFailure[result.reason]);
  };

  const rememberFor = (product: FormValues['product']) => {
    const profile = store.profiles.find(({ id }) => id === store.lastUsedId);
    if (!profile?.memory[product]) return;
    const { rate, density } = profileOperations.remembered(profile, product, form.getValues());
    form.setValue('rate', rate, { shouldDirty: true });
    form.setValue('density', density, { shouldDirty: true });
  };

  const showInvalid = (errors: FieldErrors<FormValues>) => {
    const first = Object.keys(errors)[0] as FieldPath<FormValues> | undefined;
    setMessage('Complete the highlighted details first.');
    if (!first) return;
    const field = formRef.current?.querySelector(`[name="${first}"]`);
    const tab = field?.closest<HTMLElement>('[data-tab]')?.dataset.tab;
    if (tab) flushSync(() => setActiveTab(tab));
    const section = field?.closest('details');
    if (section) section.open = true;
    form.setFocus(first);
  };

  const runOutput = (action: (validated: FormValues) => Promise<string>) =>
    form.handleSubmit(async (validated) => {
      if (busyRef.current) return;
      busyRef.current = true;
      setBusy(true);
      try {
        setMessage(await action(validated));
      } catch {
        setMessage('That did not work. Try again.');
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    }, showInvalid);

  const download = runOutput(async (validated) => {
    setMessage('Preparing PDF...');
    const { downloadFuelReceipt } = await import('@fuel/lib/fuel-receipt/download-fuel-receipt');
    await downloadFuelReceipt(validated);
    return 'PDF download started.';
  });

  const print = runOutput(async () => {
    await printDocument();
    return '';
  });

  const keepDraft = form.handleSubmit((validated) => {
    const result = draftStorage.save(validated);
    setHasDraft(result.saved || hasDraft);
    setMessage(result.saved ? 'Draft kept in this browser.' : saveFailure[result.reason]);
  }, showInvalid);

  const restoreDraft = () => {
    const draft = draftStorage.load();
    if (!draft) return setMessage('No saved draft could be restored.');
    form.reset(draft);
    setMessage('Draft restored.');
  };

  const clearAll = () => {
    if (!window.confirm('Clear all saved Fuel Receipt profiles and drafts from this browser?'))
      return;
    const cleared = clearSavedData();
    if (cleared) {
      setStore(EMPTY_STORE);
      setHasDraft(false);
    }
    setMessage(
      cleared ? 'Saved data cleared.' : 'Saved data could not be cleared in this browser.',
    );
  };

  return (
    <main className="tool-shell">
      <a className="jump-link" href="#preview-title">
        Jump to preview
      </a>
      <FormProvider {...form}>
        <div className="workspace">
          <section aria-label="Receipt details" className="form-panel">
            <form
              className="receipt-form"
              id="fuel-receipt-form"
              ref={formRef}
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                void print();
              }}
            >
              <ReceiptTabs
                active={activeTab}
                onChange={setActiveTab}
                panels={{
                  Station: (
                    <>
                      <details open>
                        <summary>Station Profile</summary>
                        <ProfilePicker store={store} onCommit={commitProfiles} />
                      </details>
                      <details open>
                        <summary>Fuel Station</summary>
                        <StationFields />
                      </details>
                    </>
                  ),
                  Transaction: (
                    <>
                      <details open>
                        <summary>Dispense</summary>
                        <DispenseFields onProductChange={rememberFor} />
                      </details>
                      <CustomerAndTimeFields />
                    </>
                  ),
                  Appearance: (
                    <>
                      <details className="appearance-controls" open>
                        <summary>Template and paper</summary>
                        <LookControls />
                      </details>
                      <details className="effects-controls">
                        <summary>Aging effects (optional)</summary>
                        <EffectsControls />
                      </details>
                    </>
                  ),
                }}
              />
              <div className="form-actions">
                <Button disabled={busy} type="button" onClick={() => void download()}>
                  <Download aria-hidden="true" /> Download PDF
                </Button>
                <Button disabled={busy} type="submit" variant="secondary">
                  <Printer aria-hidden="true" /> Print
                </Button>
                <Button type="button" variant="outline" onClick={() => void keepDraft()}>
                  <Save aria-hidden="true" /> Keep draft
                </Button>
                <Button disabled={!hasDraft} type="button" variant="outline" onClick={restoreDraft}>
                  <Undo2 aria-hidden="true" /> Restore draft
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    form.reset(createDefaultValues(new Date()));
                    setMessage('');
                  }}
                >
                  <RotateCcw aria-hidden="true" /> Reset
                </Button>
                <Button type="button" variant="outline" onClick={clearAll}>
                  <Trash2 aria-hidden="true" /> Clear saved data
                </Button>
              </div>
              <output aria-live="polite" className="receipt-output-message">
                {message}
              </output>
              <p className="privacy-note">
                Everything stays in this browser. Nothing is uploaded and nothing is tracked.
              </p>
            </form>
          </section>
          <section aria-labelledby="preview-title" className="preview-panel">
            <ReceiptPreview values={values} />
          </section>
        </div>
      </FormProvider>
    </main>
  );
}
