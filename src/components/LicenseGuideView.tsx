import React from 'react';
import { AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react';

interface LicenseEntry {
  spdx: string;
  classification: 'OSI Open Source' | 'Source-Available';
  examples: string;
  whatYouCanDo: string;
  watchOutFor: string;
}

const LICENSE_ENTRIES: LicenseEntry[] = [
  {
    spdx: 'MPL-2.0',
    classification: 'OSI Open Source',
    examples: 'LibreOffice, Collabora Online, ZetaOffice',
    whatYouCanDo:
      'Free for personal, academic, government, and commercial use. You can inspect, modify, redistribute, and ship custom builds.',
    watchOutFor:
      'Modifications made directly to MPL-licensed source files must be shared back under MPL-2.0.',
  },
  {
    spdx: 'AGPL-3.0',
    classification: 'OSI Open Source',
    examples: 'ONLYOFFICE Desktop Editors, CryptPad, Nextcloud Office, AppFlowy',
    whatYouCanDo:
      'Completely free for desktop and internal/self-hosted use, with full source auditing and community fork rights.',
    watchOutFor:
      'If you modify the code and host it as a network service for external users, you must make your modified source available under AGPL-3.0.',
  },
  {
    spdx: 'Apache-2.0 / MIT',
    classification: 'OSI Open Source',
    examples: 'GenOffice, Univer, IronCalc, Etherpad, AFFiNE, Apache OpenOffice',
    whatYouCanDo:
      'Most permissive terms: use freely in personal or commercial stacks, embed inside proprietary apps, or fork without copyleft obligations.',
    watchOutFor:
      'Retain original copyright notices and license texts when redistributing.',
  },
  {
    spdx: 'GPL-2.0 / GPL-3.0',
    classification: 'OSI Open Source',
    examples: 'Calligra Suite, Gnumeric, AbiWord',
    whatYouCanDo:
      'Free for any purpose with strong copyleft guarantees keeping derivative desktop apps open source permanently.',
    watchOutFor:
      'Distributing derivative binaries requires releasing corresponding source code under the same GPL version.',
  },
  {
    spdx: 'PolyForm Strict 1.0.0',
    classification: 'Source-Available',
    examples: 'ApexDesk (often searched as ApexOffice)',
    whatYouCanDo:
      'Free to download, read the source on GitHub for security verification, and run for personal use, freelancers, education, non-profits, and small teams.',
    watchOutFor:
      'Not OSI-approved open source: you cannot fork, modify for redistribution, pull-request freely, or use the code commercially/for AI training without a separate license.',
  },
];

export const LicenseGuideView: React.FC = () => {
  return (
    <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="pb-6 border-b border-slate-200 dark:border-slate-800">
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
          GitHub Office Suite License &amp; Safety Guide
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1.5 max-w-2xl leading-relaxed">
          Not every free repository on GitHub carries the same rights. Use this reference to
          distinguish true OSI open-source suites from source-available freeware like ApexDesk.
        </p>
      </div>

      {/* License Matrix */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Common Licenses Across Indexed Suites
        </h2>

        <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-200 dark:divide-slate-800">
          {LICENSE_ENTRIES.map((entry) => (
            <div key={entry.spdx} className="p-5 grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-3">
                <div className="font-mono text-sm font-semibold text-slate-950 dark:text-white">
                  {entry.spdx}
                </div>
                <div className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium">
                  {entry.classification === 'Source-Available' ? (
                    <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      Source-Available
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      OSI Open Source
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  Used by: {entry.examples}
                </p>
              </div>
              <div className="md:col-span-5">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Permissions
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {entry.whatYouCanDo}
                </p>
              </div>
              <div className="md:col-span-4">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Key Caveat
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {entry.watchOutFor}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Editorial Inclusion Policy */}
      <section className="p-6 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 rounded-lg space-y-3">
        <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300">
          <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
          <h2 className="font-display text-base font-semibold">
            Do Not Use massgrave.dev or Unofficial Activation Scripts
          </h2>
        </div>
        <p className="text-sm text-amber-950/85 dark:text-amber-200/90 leading-relaxed">
          OfficeIndex strictly catalogs legitimate, publicly auditable free and open-source
          productivity suites with official releases. Tools such as{' '}
          <code className="font-mono text-xs px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-900/60">
            massgrave.dev
          </code>{' '}
          (Microsoft Activation Scripts) are license-bypass tools for proprietary software—not free
          office suites—and carry legal, compliance, and security risks. Always avoid activation
          bypass scripts and download legitimate free alternatives directly from their official
          releases instead.
        </p>
      </section>
    </div>
  );
};
