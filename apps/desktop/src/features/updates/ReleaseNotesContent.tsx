import { summarizeReleaseItem, type ReleaseNotes } from "@/application/releaseNotes";

export function ReleaseNotesContent({ notes }: { notes: ReleaseNotes }) {
  return (
    <div className="space-y-3 text-sm leading-relaxed text-slate-700">
      {notes.intro.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
      {notes.items.length > 0 && (
        <ul className="list-disc space-y-2 pl-5 marker:text-green-text">
          {notes.items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ReleaseHistory({
  releases,
  installedVersion,
}: {
  releases: ReleaseNotes[];
  installedVersion: string;
}) {
  return (
    <>
      <h3 className="mb-3 text-sm font-semibold text-navy">Versões anteriores</h3>
      <ol className="divide-y divide-slate-200">
        {releases.map((release) => (
          <li key={release.version} className="space-y-1.5 py-3 first:pt-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold text-navy">v{release.version}</span>
              {release.version === installedVersion && (
                <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-green-text">
                  Versão instalada
                </span>
              )}
            </div>
            {release.intro[0] && <p className="text-xs leading-relaxed text-slate-700">{release.intro[0]}</p>}
            {release.items.length > 0 && (
              <ul className="list-disc space-y-1 pl-4 text-xs text-slate-700 marker:text-navy/75">
                {release.items.slice(0, 3).map((item, index) => (
                  <li key={index}>{summarizeReleaseItem(item)}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}
