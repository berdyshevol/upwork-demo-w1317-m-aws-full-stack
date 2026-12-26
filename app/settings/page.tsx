import SettingsForm from '@/components/SettingsForm';

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-3xl font-bold tracking-tight">AI Settings</h1>
      <p className="mt-2 text-sm text-slate-600">
        Bring your own key for instant AI match notes. Your key is saved only in this browser&apos;s localStorage and requests go straight from
        your browser to the provider — never through our server. Without a key, match notes use the author&apos;s shared demo AI, which is slow
        and queued, or a standard note when that is unavailable.
      </p>
      <SettingsForm />
    </div>
  );
}
