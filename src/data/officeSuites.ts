export type SuiteCategory =
  | 'Flagship Desktop'
  | 'New Wave Native'
  | 'Online Office'
  | 'Self-Hosted Web'
  | 'Modular Engine'
  | 'Lightweight Utility'
  | 'Local-First Workspace'
  | 'Custom';

export type LicenseClass = 'OSI Open Source' | 'Source-Available' | 'Free Online Service';

export type AppModule = 'Docs' | 'Sheets' | 'Slides' | 'PDF' | 'Database' | 'Notes' | 'Draw';

export type Platform = 'Windows' | 'macOS' | 'Linux' | 'Web' | 'Android' | 'iOS' | 'Self-Hosted';

export type OoxmlFidelity = 'High' | 'Good' | 'Basic' | 'N/A (Markdown/Blocks)';

export interface OfficeSuite {
  id: string;
  name: string;
  aliases?: string[];
  repo: string; // owner/name on GitHub or domain for custom websites
  githubUrl: string;
  releasesUrl: string;
  homepageUrl?: string;
  category: SuiteCategory;
  tagline: string;
  summary: string;
  license: string;
  licenseClass: LicenseClass;
  licenseNote?: string;
  primaryLanguage: string;
  techStack: string;
  platforms: Platform[];
  modules: AppModule[];
  ooxmlFidelity: OoxmlFidelity;
  ooxmlNotes: string;
  offlineCapable: boolean;
  telemetryFree: boolean;
  footprint: string;
  featuredRank?: number;
  highlights: string[];
  caveats: string[];
  isCustom?: boolean;
  pinnedTop?: boolean;
  isGitHubRepo?: boolean;
  directDownloads?: Partial<Record<Platform, string>>;
}

export const OFFICE_SUITES: OfficeSuite[] = [
  {
    id: 'libreoffice',
    name: 'LibreOffice',
    aliases: ['The Document Foundation', 'Writer', 'Calc', 'Impress'],
    repo: 'LibreOffice/core',
    githubUrl: 'https://github.com/LibreOffice/core',
    releasesUrl: 'https://www.libreoffice.org/download/download-libreoffice/',
    homepageUrl: 'https://www.libreoffice.org/',
    directDownloads: {
      Windows:
        'https://download.documentfoundation.org/libreoffice/stable/26.8.3/win/x86_64/LibreOffice_26.8.3_Win_x86-64.msi',
      macOS:
        'https://download.documentfoundation.org/libreoffice/stable/26.8.3/mac/aarch64/LibreOffice_26.8.3_MacOS_aarch64.dmg',
      Linux:
        'https://download.documentfoundation.org/libreoffice/stable/26.8.3/deb/x86_64/LibreOffice_26.8.3_Linux_x86-64_deb.tar.gz',
      Android:
        'https://play.google.com/store/apps/details?id=org.documentfoundation.libreoffice',
    },
    category: 'Flagship Desktop',
    tagline: 'The battle-tested open-source desktop standard for complete offline productivity.',
    summary:
      'Maintained by The Document Foundation, LibreOffice ships six full desktop applications (Writer, Calc, Impress, Draw, Base, and Math) with decades of format engineering, macro scripting, and strict local-first privacy.',
    license: 'MPL-2.0',
    licenseClass: 'OSI Open Source',
    primaryLanguage: 'C++',
    techStack: 'C++, VCL, LibreOfficeKit',
    platforms: ['Windows', 'macOS', 'Linux', 'Android'],
    modules: ['Docs', 'Sheets', 'Slides', 'PDF', 'Database', 'Draw'],
    ooxmlFidelity: 'High',
    ooxmlNotes:
      'Strongest overall legacy .doc/.xls and OpenDocument (.odt/.ods) support; handles complex .docx/.xlsx/.pptx well with occasional font-metric shifts.',
    offlineCapable: true,
    telemetryFree: true,
    footprint: '~350 MB installer',
    featuredRank: 1,
    highlights: [
      'Complete 6-app suite including Draw (vector/PDF editing) and Base (databases)',
      '100% offline with zero accounts, zero cloud lock-in, and zero forced telemetry',
      'Optional Tabbed Ribbon UI layout for users migrating from Microsoft Office',
    ],
    caveats: [
      'Default toolbar layout feels traditional until switched to Tabbed view',
      'Larger disk footprint and slower cold start than newer Rust-native suites',
    ],
  },
  {
    id: 'onlyoffice',
    name: 'ONLYOFFICE Desktop Editors',
    aliases: ['ONLYOFFICE', 'DocumentServer'],
    repo: 'ONLYOFFICE/DesktopEditors',
    githubUrl: 'https://github.com/ONLYOFFICE/DesktopEditors',
    releasesUrl: 'https://github.com/ONLYOFFICE/DesktopEditors/releases',
    homepageUrl: 'https://www.onlyoffice.com/desktop.aspx',
    directDownloads: {
      Windows:
        'https://download.onlyoffice.com/install/desktop/editors/windows/onlyoffice-desktopeditors.exe',
      macOS:
        'https://download.onlyoffice.com/install/desktop/editors/macos/ONLYOFFICE.dmg',
      Linux:
        'https://download.onlyoffice.com/install/desktop/editors/linux/DesktopEditors-x86_64.AppImage',
      Android:
        'https://play.google.com/store/apps/details?id=com.onlyoffice.documents',
      iOS: 'https://apps.apple.com/app/onlyoffice-documents/id944896972',
    },
    category: 'Flagship Desktop',
    tagline: 'Closest visual and OOXML layout match to Microsoft Office with a unified tabbed ribbon.',
    summary:
      'Built directly around Microsoft OOXML (.docx, .xlsx, .pptx) as its native internal format rather than converting via ODF, ONLYOFFICE delivers pixel-accurate document fidelity in a single tabbed desktop window.',
    license: 'AGPL-3.0',
    licenseClass: 'OSI Open Source',
    primaryLanguage: 'C++ / JavaScript',
    techStack: 'Qt/CEF wrapper + HTML5 Canvas rendering engine',
    platforms: ['Windows', 'macOS', 'Linux', 'Android', 'iOS'],
    modules: ['Docs', 'Sheets', 'Slides', 'PDF'],
    ooxmlFidelity: 'High',
    ooxmlNotes:
      'Native OOXML engine preserves Word, Excel, and PowerPoint pagination, SmartArt, and tables more faithfully than almost any other free suite.',
    offlineCapable: true,
    telemetryFree: true,
    footprint: '~260 MB installer',
    featuredRank: 2,
    highlights: [
      'Uses .docx, .xlsx, and .pptx as native formats—minimal layout drift when sharing with MS Office users',
      'Familiar ribbon UI inside a single multi-tab window for docs, sheets, slides, and PDF forms',
      'Optionally connects to self-hosted Nextcloud, ownCloud, or ONLYOFFICE Docs servers',
    ],
    caveats: [
      'No built-in database tool (equivalent to MS Access or LibreOffice Base)',
      'Canvas-based renderer uses more RAM on massive spreadsheets than pure C++ Calc',
    ],
  },
  {
    id: 'apexdesk',
    name: 'ApexDesk',
    aliases: ['ApexOffice', 'Apex Office', 'apexdesk'],
    repo: 'apexdesk/apexdesk',
    githubUrl: 'https://github.com/apexdesk/apexdesk',
    releasesUrl: 'https://github.com/apexdesk/apexdesk/releases',
    homepageUrl: 'https://apexdesk.github.io/',
    category: 'New Wave Native',
    tagline: 'Lightweight ~70 MB all-in-one Rust office suite packing six modules in one tabbed binary.',
    summary:
      'Frequently searched as "ApexOffice", ApexDesk is a fast, native Rust application combining word processing, spreadsheets, presentations, PDF editing, databases, and notebooks with instant startup and zero cloud dependencies.',
    license: 'PolyForm Strict 1.0.0',
    licenseClass: 'Source-Available',
    licenseNote:
      'Free for personal use, freelancers, small businesses, education, and non-profits, but NOT OSI open source—redistribution, modification/forking, and AI training are restricted without a commercial license.',
    primaryLanguage: 'Rust',
    techStack: 'Native Rust binary, zero runtime dependencies',
    platforms: ['Windows', 'Linux', 'Android'],
    modules: ['Docs', 'Sheets', 'Slides', 'PDF', 'Database', 'Notes'],
    ooxmlFidelity: 'Good',
    ooxmlNotes:
      'Reads and writes standard Microsoft Office (.docx, .xlsx, .pptx) and OpenDocument (.odt, .ods, .odp) formats directly.',
    offlineCapable: true,
    telemetryFree: true,
    footprint: '~70 MB single binary',
    featuredRank: 3,
    highlights: [
      'Tiny ~70 MB native Rust footprint with near-instant startup and low memory overhead',
      'Six tools (Docs, Sheets, Slides, PDF, Database, Notebooks) unified in one tabbed workspace',
      'Completely offline with zero telemetry, no user accounts, and portable GitHub Releases',
    ],
    caveats: [
      'Source-available (PolyForm Strict 1.0.0), not OSI open source; forks and pull requests are not permitted',
      'Newer codebase than LibreOffice; macOS support is still in progress',
    ],
  },
  {
    id: 'elyoffice',
    name: 'ElyOffice',
    aliases: ['Ely Office', 'ELY-Open-Source'],
    repo: 'ELY-Open-Source/ElyOffice',
    githubUrl: 'https://github.com/ELY-Open-Source/ElyOffice',
    releasesUrl: 'https://github.com/ELY-Open-Source/ElyOffice/releases',
    category: 'New Wave Native',
    tagline: 'Modern Rust + GPUI desktop frontend built over LibreOfficeKit for speed and fidelity.',
    summary:
      'ElyOffice solves the dated UI complaint of traditional open-source suites by rewriting the presentation layer in Rust using GPUI (the GPU-accelerated framework behind the Zed editor) while leveraging LibreOfficeKit underneath.',
    license: 'Open Source (GitHub)',
    licenseClass: 'OSI Open Source',
    primaryLanguage: 'Rust',
    techStack: 'Rust, GPUI (Zed UI framework), LibreOfficeKit',
    platforms: ['Windows', 'macOS', 'Linux'],
    modules: ['Docs', 'Sheets', 'Slides', 'PDF', 'Notes'],
    ooxmlFidelity: 'High',
    ooxmlNotes:
      'Inherits LibreOfficeKit layout, formula evaluation, and document conversion for DOCX, ODT, XLSX, PPTX, and PDF.',
    offlineCapable: true,
    telemetryFree: true,
    footprint: 'Native GPU app + LOKit',
    featuredRank: 4,
    highlights: [
      'Hardware-accelerated GPUI interface delivers crisp 120fps scrolling and clean modern ergonomics',
      'Backed by mature LibreOfficeKit engine so complex formulas and formatting remain accurate',
      'Includes built-in Markdown editing and local Git workflow tools alongside Office files',
    ],
    caveats: [
      'Rapidly evolving project; check GitHub Releases for current platform binary readiness',
      'Requires LibreOfficeKit libraries under the hood for full format conversion',
    ],
  },
  {
    id: 'genoffice',
    name: 'GenOffice',
    aliases: ['genspark-ai/genoffice'],
    repo: 'genspark-ai/genoffice',
    githubUrl: 'https://github.com/genspark-ai/genoffice',
    releasesUrl: 'https://github.com/genspark-ai/genoffice/releases',
    category: 'New Wave Native',
    tagline: 'Apache-2.0 desktop suite with byte-preserving OOXML editing and a headless CLI.',
    summary:
      'Built for modern desktop and developer workflows, GenOffice pairs an Electron/TypeScript interface with a Rust sidecar for fast .xlsx handling, Univer spreadsheet rendering, and tracked-change diffing.',
    license: 'Apache-2.0',
    licenseClass: 'OSI Open Source',
    primaryLanguage: 'TypeScript / Rust',
    techStack: 'Electron, TypeScript, Rust .xlsx sidecar, Univer, pdf.js',
    platforms: ['Windows', 'macOS', 'Linux'],
    modules: ['Docs', 'Sheets', 'Slides', 'PDF', 'Notes'],
    ooxmlFidelity: 'High',
    ooxmlNotes:
      'Uses byte-preserving XML/OOXML patching—edits only target nodes so untouched Word/PowerPoint styles stay intact.',
    offlineCapable: true,
    telemetryFree: true,
    footprint: '~180 MB Electron + Rust',
    featuredRank: 5,
    highlights: [
      'Permissive Apache-2.0 license covering Docs, Sheets, Slides, PDF, and Markdown locally',
      'Byte-preserving OOXML patching prevents the formatting corruption common in full re-serializers',
      'Ships a CLI tool for scripting and automating real .docx/.xlsx/.pptx files locally',
    ],
    caveats: [
      'Heavier memory footprint than pure Rust apps due to the Electron shell',
      'Optional AI agent features require bringing your own API key or local model',
    ],
  },
  {
    id: 'ibis-office',
    name: 'Ibis Office (office-rs)',
    aliases: ['office-rs', 'ibis-office'],
    repo: 'ibisjp/ibis-office',
    githubUrl: 'https://github.com/ibisjp/ibis-office',
    releasesUrl: 'https://github.com/ibisjp/ibis-office/releases',
    category: 'New Wave Native',
    tagline: 'Ground-up Rust and GPUI/WebGPU office engine targeting both native desktop and WASM.',
    summary:
      'Rather than wrapping LibreOffice or web views, Ibis Office implements memory-safe OOXML parsing and GPU-accelerated rendering directly via Metal, DirectX, Vulkan, and WebGPU.',
    license: 'Open Source (GitHub)',
    licenseClass: 'OSI Open Source',
    primaryLanguage: 'Rust',
    techStack: 'Rust, GPUI, WebGPU, WebAssembly (WASM)',
    platforms: ['Windows', 'macOS', 'Linux', 'Web'],
    modules: ['Docs', 'Sheets', 'Slides'],
    ooxmlFidelity: 'Good',
    ooxmlNotes:
      'Clean-room Rust OOXML parsers focused on deterministic GPU layout across desktop and browser targets.',
    offlineCapable: true,
    telemetryFree: true,
    footprint: 'Compact native binary / WASM',
    highlights: [
      'Pure Rust architecture with zero C++ legacy baggage and native GPU rendering',
      'Dual-target design compiles to both native desktop binaries and WebAssembly',
      'Modular crate structure suited for embedding into custom desktop or browser hosts',
    ],
    caveats: [
      'Early-stage clean-room engine; lacks edge-case parity with 30-year-old Word/Excel macros',
    ],
  },
  {
    id: 'hermesoffice',
    name: 'HermesOffice',
    aliases: ['Hermes Office'],
    repo: 'criptogus/HermesOffice',
    githubUrl: 'https://github.com/criptogus/HermesOffice',
    releasesUrl: 'https://github.com/criptogus/HermesOffice/releases',
    category: 'New Wave Native',
    tagline: 'Unified desktop editor for OOXML, PDF, and Markdown with local-first diff tracking.',
    summary:
      'An open-source multi-format office workspace combining word processing, spreadsheets, presentations, PDF viewing, and Markdown in one local desktop shell with non-destructive XML patching.',
    license: 'Open Source (GitHub)',
    licenseClass: 'OSI Open Source',
    primaryLanguage: 'TypeScript',
    techStack: 'Electron, TypeScript, Rust helpers',
    platforms: ['Windows', 'macOS', 'Linux'],
    modules: ['Docs', 'Sheets', 'Slides', 'PDF', 'Notes'],
    ooxmlFidelity: 'Good',
    ooxmlNotes:
      'Preserves underlying OOXML structure when editing documents locally.',
    offlineCapable: true,
    telemetryFree: true,
    footprint: '~170 MB desktop app',
    highlights: [
      'Single application covers Docs, Sheets, Slides, PDF, and Markdown without switching tools',
      'Tracks edits cleanly with reviewable diffs and rollback support',
    ],
    caveats: [
      'Smaller contributor base than LibreOffice or ONLYOFFICE',
    ],
  },
  {
    id: 'collabora-online',
    name: 'Collabora Online',
    aliases: ['CODE', 'Collabora Office'],
    repo: 'CollaboraOnline/online',
    githubUrl: 'https://github.com/CollaboraOnline/online',
    releasesUrl: 'https://github.com/CollaboraOnline/online/releases',
    homepageUrl: 'https://www.collaboraonline.com/',
    directDownloads: {
      Android: 'https://play.google.com/store/apps/details?id=com.collabora.libreoffice',
      iOS: 'https://apps.apple.com/app/collabora-office/id1440482071',
    },
    category: 'Self-Hosted Web',
    tagline: 'Real-time collaborative browser office suite powered by the full LibreOffice core.',
    summary:
      'Collabora Online runs LibreOffice server-side and streams high-fidelity tiles and interactive editing into any modern web browser, delivering a true self-hosted Google Docs & Microsoft 365 replacement.',
    license: 'MPL-2.0',
    licenseClass: 'OSI Open Source',
    primaryLanguage: 'C++ / TypeScript',
    techStack: 'LibreOfficeKit backend, WebSockets, TypeScript/HTML5 Canvas',
    platforms: ['Web', 'Self-Hosted', 'Linux', 'Android', 'iOS'],
    modules: ['Docs', 'Sheets', 'Slides', 'Draw'],
    ooxmlFidelity: 'High',
    ooxmlNotes:
      'Shares the LibreOffice core engine, giving best-in-class OpenDocument and strong OOXML compatibility in the browser.',
    offlineCapable: false,
    telemetryFree: true,
    footprint: 'Docker / Linux server',
    highlights: [
      'Real-time multi-user co-authoring, comments, and tracked changes in any browser',
      'Integrates natively with Nextcloud, ownCloud, Seafile, Moodle, and WOPI hosts',
      'Complete data sovereignty—documents never leave your own infrastructure',
    ],
    caveats: [
      'Requires a self-hosted server or Docker container (desktop/mobile builds exist separately as Collabora Office)',
    ],
  },
  {
    id: 'cryptpad',
    name: 'CryptPad',
    aliases: ['CryptPad Office'],
    repo: 'cryptpad/cryptpad',
    githubUrl: 'https://github.com/cryptpad/cryptpad',
    releasesUrl: 'https://github.com/cryptpad/cryptpad/releases',
    homepageUrl: 'https://cryptpad.fr/',
    category: 'Self-Hosted Web',
    tagline: 'Zero-knowledge, end-to-end encrypted collaborative office suite in the browser.',
    summary:
      'Every document, spreadsheet, presentation, form, and Kanban board in CryptPad is encrypted client-side in your browser before reaching the server, combining privacy with ONLYOFFICE-powered rich editing.',
    license: 'AGPL-3.0',
    licenseClass: 'OSI Open Source',
    primaryLanguage: 'JavaScript',
    techStack: 'Node.js, ChainPad CRDT, Client-side NaCl E2EE, ONLYOFFICE builds',
    platforms: ['Web', 'Self-Hosted'],
    modules: ['Docs', 'Sheets', 'Slides', 'Notes', 'Draw'],
    ooxmlFidelity: 'High',
    ooxmlNotes:
      'Bundles client-side ONLYOFFICE Document/Spreadsheet/Presentation editors for strong .docx/.xlsx/.pptx import and export.',
    offlineCapable: false,
    telemetryFree: true,
    footprint: 'Web app / Docker',
    highlights: [
      'True zero-knowledge encryption—not even the server administrator can read your files',
      'Free public instance at cryptpad.fr or easy self-hosting via Docker',
      'Includes Rich Text, Sheets, Slides, Code/Markdown, Forms, Diagrams, and Kanban',
    ],
    caveats: [
      'Client-side encryption adds modest load time on very large files',
      'No native desktop binary; designed for web browsers',
    ],
  },
  {
    id: 'zetaoffice',
    name: 'ZetaOffice / ZetaJS',
    aliases: ['ZetaOffice', 'LibreOffice WASM', 'zetajs'],
    repo: 'allotropia/zetajs',
    githubUrl: 'https://github.com/allotropia/zetajs',
    releasesUrl: 'https://github.com/allotropia/zetajs/releases',
    homepageUrl: 'https://zetaoffice.net/',
    category: 'Self-Hosted Web',
    tagline: 'Full LibreOffice compiled to WebAssembly—runs 100% locally inside your browser.',
    summary:
      'Developed by allotropia, ZetaOffice compiles LibreOffice directly to WebAssembly so web apps can open, edit, calculate, and convert Office files completely client-side with zero backend servers.',
    license: 'MPL-2.0',
    licenseClass: 'OSI Open Source',
    primaryLanguage: 'JavaScript / C++ (WASM)',
    techStack: 'Emscripten WebAssembly, LibreOffice core, ZetaJS DOM/API bridge',
    platforms: ['Web', 'Self-Hosted'],
    modules: ['Docs', 'Sheets', 'Slides', 'PDF'],
    ooxmlFidelity: 'High',
    ooxmlNotes:
      'Full LibreOffice rendering and format conversion engine running directly inside the browser tab.',
    offlineCapable: true,
    telemetryFree: true,
    footprint: 'Client-side WASM bundle',
    highlights: [
      'Zero server compute needed—all document processing stays inside the user’s browser sandbox',
      'JavaScript wrapper API allows embedding document editing or headless PDF conversion in any web app',
      'Works offline once WASM assets are cached',
    ],
    caveats: [
      'Large initial WebAssembly download compared to lightweight web editors',
      'Primarily aimed at web integration and browser-based workflows rather than a standalone installer',
    ],
  },
  {
    id: 'nextcloud-office',
    name: 'Nextcloud Office',
    aliases: ['richdocuments'],
    repo: 'nextcloud/richdocuments',
    githubUrl: 'https://github.com/nextcloud/richdocuments',
    releasesUrl: 'https://github.com/nextcloud/richdocuments/releases',
    homepageUrl: 'https://nextcloud.com/office/',
    directDownloads: {
      Android: 'https://play.google.com/store/apps/details?id=com.nextcloud.client',
      iOS: 'https://apps.apple.com/app/nextcloud/id1125420102',
    },
    category: 'Self-Hosted Web',
    tagline: 'Turnkey private-cloud document editing integrated directly into Nextcloud.',
    summary:
      'Built on top of Collabora Online, Nextcloud Office turns a self-hosted Nextcloud server into a complete Microsoft 365 / Google Workspace replacement with file sharing, permissions, and co-editing.',
    license: 'AGPL-3.0',
    licenseClass: 'OSI Open Source',
    primaryLanguage: 'PHP / TypeScript',
    techStack: 'Nextcloud App Framework, Vue/TypeScript, Collabora Online CODE',
    platforms: ['Web', 'Self-Hosted', 'Android', 'iOS'],
    modules: ['Docs', 'Sheets', 'Slides'],
    ooxmlFidelity: 'High',
    ooxmlNotes:
      'Full Collabora/LibreOffice rendering fidelity for ODF and Microsoft OOXML files.',
    offlineCapable: false,
    telemetryFree: true,
    footprint: 'Nextcloud app + CODE server',
    highlights: [
      'Seamless file versioning, granular share links, and chat/video integration within Nextcloud',
      'Supports built-in CODE AppImage for quick single-server deployment',
    ],
    caveats: [
      'Requires running a Nextcloud instance',
    ],
  },
  {
    id: 'apache-openoffice',
    name: 'Apache OpenOffice',
    aliases: ['OpenOffice', 'AOO'],
    repo: 'apache/openoffice',
    githubUrl: 'https://github.com/apache/openoffice',
    releasesUrl: 'https://www.openoffice.org/download/',
    homepageUrl: 'https://www.openoffice.org/',
    directDownloads: {
      Windows:
        'https://sourceforge.net/projects/openofficeorg.mirror/files/4.1.15/binaries/en-US/Apache_OpenOffice_4.1.15_Win_x86_install_en-US.exe/download',
      macOS:
        'https://sourceforge.net/projects/openofficeorg.mirror/files/4.1.15/binaries/en-US/Apache_OpenOffice_4.1.15_MacOS_x86-64_install_en-US.dmg/download',
      Linux:
        'https://sourceforge.net/projects/openofficeorg.mirror/files/4.1.15/binaries/en-US/Apache_OpenOffice_4.1.15_Linux_x86-64_install-deb_en-US.tar.gz/download',
    },
    category: 'Flagship Desktop',
    tagline: 'The historic open-source office suite under the permissive Apache-2.0 license.',
    summary:
      'The direct lineage predecessor from which LibreOffice forked in 2010. Apache OpenOffice still provides Writer, Calc, Impress, Draw, Base, and Math under Apache-2.0, though active feature development has largely shifted to LibreOffice.',
    license: 'Apache-2.0',
    licenseClass: 'OSI Open Source',
    primaryLanguage: 'C++',
    techStack: 'C++, OpenDocument native',
    platforms: ['Windows', 'macOS', 'Linux'],
    modules: ['Docs', 'Sheets', 'Slides', 'Database', 'Draw'],
    ooxmlFidelity: 'Basic',
    ooxmlNotes:
      'Can open modern .docx/.xlsx/.pptx files, but cannot save directly back to OOXML formats (saves to ODF or legacy .doc/.xls).',
    offlineCapable: true,
    telemetryFree: true,
    footprint: '~160 MB installer',
    highlights: [
      'Permissive Apache-2.0 license and very stable, unchanging classic interface',
      'Runs reliably on older Windows and Linux hardware',
    ],
    caveats: [
      'Very slow release cycle compared to LibreOffice; cannot export to .docx/.xlsx/.pptx',
      'Most users are better served by LibreOffice for security updates and modern compatibility',
    ],
  },
  {
    id: 'calligra',
    name: 'Calligra Suite',
    aliases: ['KDE Calligra', 'Calligra Words', 'Calligra Sheets'],
    repo: 'KDE/calligra',
    githubUrl: 'https://github.com/KDE/calligra',
    releasesUrl: 'https://calligra.org/get-calligra/',
    homepageUrl: 'https://calligra.org/',
    category: 'Flagship Desktop',
    tagline: 'KDE’s modular Qt-based office and creative suite with sidebar-first editing.',
    summary:
      'Developed by the KDE community, Calligra bundles Words, Sheets, Stage, and Karbon around a distinctive side-docker interface tailored for widescreen monitors and deep Linux/Plasma integration.',
    license: 'GPL-2.0 / LGPL-2.1',
    licenseClass: 'OSI Open Source',
    primaryLanguage: 'C++',
    techStack: 'C++, Qt6, KDE Frameworks',
    platforms: ['Linux', 'Windows'],
    modules: ['Docs', 'Sheets', 'Slides', 'Draw'],
    ooxmlFidelity: 'Basic',
    ooxmlNotes:
      'Uses OpenDocument (ODF) natively with basic Microsoft Office import filters; best for pure ODF workflows.',
    offlineCapable: true,
    telemetryFree: true,
    footprint: '~120 MB packages',
    highlights: [
      'Clean Qt6 sidebar-docker interface leaves more vertical space on widescreen displays',
      'Native integration with KDE Plasma desktop themes and file dialogs',
    ],
    caveats: [
      'Primarily maintained for Linux; OOXML compatibility lags behind LibreOffice and ONLYOFFICE',
    ],
  },
  {
    id: 'univer',
    name: 'Univer',
    aliases: ['Luckysheet successor', 'dream-num/univer'],
    repo: 'dream-num/univer',
    githubUrl: 'https://github.com/dream-num/univer',
    releasesUrl: 'https://github.com/dream-num/univer/releases',
    homepageUrl: 'https://univer.ai/',
    category: 'Modular Engine',
    tagline: 'High-performance canvas-rendered web engine for spreadsheets, docs, and slides.',
    summary:
      'Created by the team behind Luckysheet, Univer is an extensible TypeScript framework for embedding Excel-grade spreadsheets (with 500+ formulas), documents, and slides directly into web applications.',
    license: 'Apache-2.0',
    licenseClass: 'OSI Open Source',
    primaryLanguage: 'TypeScript',
    techStack: 'TypeScript, HTML5 Canvas, Modular Plugin Architecture',
    platforms: ['Web', 'Self-Hosted'],
    modules: ['Docs', 'Sheets', 'Slides'],
    ooxmlFidelity: 'Good',
    ooxmlNotes:
      'Strong Excel formula engine; full server-side .xlsx import/export plugins available in the broader Univer ecosystem.',
    offlineCapable: true,
    telemetryFree: true,
    footprint: 'Modular npm packages',
    highlights: [
      'Smooth HTML5 Canvas rendering handles hundreds of thousands of spreadsheet cells at 60fps',
      'Plugin-first architecture powers several modern open-source office apps (including GenOffice)',
    ],
    caveats: [
      'Designed primarily as an embeddable developer SDK/framework rather than an end-user desktop installer',
    ],
  },
  {
    id: 'ironcalc',
    name: 'IronCalc',
    aliases: ['TironCalc'],
    repo: 'ironcalc/IronCalc',
    githubUrl: 'https://github.com/ironcalc/IronCalc',
    releasesUrl: 'https://github.com/ironcalc/IronCalc/releases',
    homepageUrl: 'https://www.ironcalc.com/',
    category: 'Modular Engine',
    tagline: 'Blazing-fast open-source Rust spreadsheet engine with Web, Python, and terminal UIs.',
    summary:
      'IronCalc is a modern, dual-licensed (MIT/Apache-2.0) spreadsheet ecosystem written in Rust. Run it as a self-hosted web spreadsheet, headless calculation engine, Python library, or terminal app (TironCalc).',
    license: 'MIT / Apache-2.0',
    licenseClass: 'OSI Open Source',
    primaryLanguage: 'Rust',
    techStack: 'Rust core, React/WASM web UI, Python & Node.js bindings',
    platforms: ['Web', 'Self-Hosted', 'Linux', 'macOS', 'Windows'],
    modules: ['Sheets'],
    ooxmlFidelity: 'Good',
    ooxmlNotes:
      'Native .xlsx reader/writer with high Excel formula compatibility and strict numerical accuracy.',
    offlineCapable: true,
    telemetryFree: true,
    footprint: 'Tiny Rust/WASM binary',
    highlights: [
      'Permissive MIT/Apache-2.0 license with Docker self-hosting and terminal spreadsheet mode',
      'Embeds cleanly into Python, JavaScript/WASM, or Rust pipelines for automated workbook calculations',
    ],
    caveats: [
      'Spreadsheets only—does not include word processing or slide decks',
    ],
  },
  {
    id: 'etherpad',
    name: 'Etherpad',
    aliases: ['Etherpad Lite'],
    repo: 'ether/etherpad-lite',
    githubUrl: 'https://github.com/ether/etherpad-lite',
    releasesUrl: 'https://github.com/ether/etherpad-lite/releases',
    homepageUrl: 'https://etherpad.org/',
    category: 'Self-Hosted Web',
    tagline: 'Instant, ultra-lightweight collaborative rich-text editor with 250+ plugins.',
    summary:
      'The veteran open-source real-time collaborative document editor. Spin up a pad in seconds, share a link, and co-edit line-by-line with color-coded authorship, time-slider replay, and export to DOCX/ODT/PDF.',
    license: 'Apache-2.0',
    licenseClass: 'OSI Open Source',
    primaryLanguage: 'TypeScript',
    techStack: 'Node.js, TypeScript, Socket.IO, Plugin Ecosystem',
    platforms: ['Web', 'Self-Hosted'],
    modules: ['Docs', 'Notes'],
    ooxmlFidelity: 'Basic',
    ooxmlNotes:
      'Exports cleanly to HTML, Markdown, ODT, DOCX, and PDF via plugins or LibreOffice/AbiWord bridge.',
    offlineCapable: false,
    telemetryFree: true,
    footprint: 'Lightweight Node.js server',
    highlights: [
      'Zero-friction real-time collaboration with instant time-slider revision history',
      'Huge ecosystem of plugins for comments, tables, headings, and auth',
    ],
    caveats: [
      'Focused on simple collaborative documents rather than complex print-layout publishing or spreadsheets',
    ],
  },
  {
    id: 'gnumeric',
    name: 'Gnumeric',
    aliases: ['GNOME Office Sheets'],
    repo: 'GNOME/gnumeric',
    githubUrl: 'https://github.com/GNOME/gnumeric',
    releasesUrl: 'https://github.com/GNOME/gnumeric/tags',
    homepageUrl: 'http://www.gnumeric.org/',
    category: 'Lightweight Utility',
    tagline: 'Minimalist C/GTK spreadsheet prized by statisticians for numerical precision.',
    summary:
      'Part of the GNOME Office project, Gnumeric launches in milliseconds, consumes a fraction of the RAM of full suites, and offers statistical analysis functions renowned for accuracy.',
    license: 'GPL-2.0 / GPL-3.0',
    licenseClass: 'OSI Open Source',
    primaryLanguage: 'C',
    techStack: 'C, GTK, libgsf, goffice',
    platforms: ['Linux'],
    modules: ['Sheets'],
    ooxmlFidelity: 'Good',
    ooxmlNotes:
      'Solid .xlsx, .xls, .ods, and .csv import/export along with over 600 worksheet functions.',
    offlineCapable: true,
    telemetryFree: true,
    footprint: '~25 MB installed',
    highlights: [
      'Near-instant startup and tiny memory footprint even on decade-old hardware',
      'Ships built-in statistical tests and regression tools that rival commercial add-ins',
    ],
    caveats: [
      'Official Windows builds were discontinued years ago; primarily Linux/BSD today',
      'Spreadsheets only',
    ],
  },
  {
    id: 'abiword',
    name: 'AbiWord',
    aliases: ['GNOME Office Writer'],
    repo: 'AbiWord/abiword',
    githubUrl: 'https://github.com/AbiWord/abiword',
    releasesUrl: 'https://github.com/AbiWord/abiword/tags',
    category: 'Lightweight Utility',
    tagline: 'Ultra-lean standalone C++ word processor built for minimal and older systems.',
    summary:
      'When you only need a clean word processor without installing a 350 MB office suite, AbiWord delivers fast document writing, basic styles, and format conversion plugins on minimal hardware.',
    license: 'GPL-2.0',
    licenseClass: 'OSI Open Source',
    primaryLanguage: 'C++',
    techStack: 'C++, GTK',
    platforms: ['Linux'],
    modules: ['Docs'],
    ooxmlFidelity: 'Basic',
    ooxmlNotes:
      'Handles simple .docx, .rtf, and .odt files; complex tables or Word fields may lose formatting.',
    offlineCapable: true,
    telemetryFree: true,
    footprint: '~15 MB installed',
    highlights: [
      'Sub-second startup and minimal RAM consumption on lightweight Linux desktops',
      'Useful headless CLI conversion mode for plain/simple document batches',
    ],
    caveats: [
      'Maintenance-mode project with limited modern OOXML layout support',
    ],
  },
  {
    id: 'appflowy',
    name: 'AppFlowy',
    aliases: ['Open Source Notion'],
    repo: 'AppFlowy-IO/AppFlowy',
    githubUrl: 'https://github.com/AppFlowy-IO/AppFlowy',
    releasesUrl: 'https://github.com/AppFlowy-IO/AppFlowy/releases',
    homepageUrl: 'https://appflowy.io/',
    directDownloads: {
      Android: 'https://play.google.com/store/apps/details?id=io.appflowy.appflowy',
      iOS: 'https://apps.apple.com/app/appflowy/id6457261352',
    },
    category: 'Local-First Workspace',
    tagline: 'Private, Rust-powered local-first workspace for docs, tables, and wikis.',
    summary:
      'Built with Flutter and a Rust core, AppFlowy replaces cloud-locked workspaces like Notion and lightweight document hubs with a fast, self-hostable app where you own your local data.',
    license: 'AGPL-3.0',
    licenseClass: 'OSI Open Source',
    primaryLanguage: 'Rust / Dart',
    techStack: 'Rust core, Flutter UI, Local SQLite / Self-hosted Cloud',
    platforms: ['Windows', 'macOS', 'Linux', 'iOS', 'Android'],
    modules: ['Docs', 'Notes', 'Database'],
    ooxmlFidelity: 'N/A (Markdown/Blocks)',
    ooxmlNotes:
      'Block-based documents with Markdown, CSV, and HTML import/export rather than print-paginated .docx files.',
    offlineCapable: true,
    telemetryFree: true,
    footprint: '~95 MB desktop app',
    highlights: [
      'Cross-platform native feel across desktop and mobile with full offline mode',
      'Combines rich documents, kanban boards, calendars, and relational grid tables',
    ],
    caveats: [
      'Not a drop-in Word/Excel replacement for traditional paginated .docx/.xlsx workflows',
    ],
  },
  {
    id: 'affine',
    name: 'AFFiNE',
    aliases: ['toeverything/AFFiNE'],
    repo: 'toeverything/AFFiNE',
    githubUrl: 'https://github.com/toeverything/AFFiNE',
    releasesUrl: 'https://github.com/toeverything/AFFiNE/releases',
    homepageUrl: 'https://affine.pro/',
    directDownloads: {
      Android: 'https://play.google.com/store/apps/details?id=app.affine.pro',
      iOS: 'https://apps.apple.com/app/affine-write-draw-plan/id6736937980',
    },
    category: 'Local-First Workspace',
    tagline: 'MIT-licensed local-first workspace fusing documents, whiteboards, and slide decks.',
    summary:
      'AFFiNE merges structured document writing with an infinite edgeless canvas—allowing you to flip any document into a visual whiteboard or presentation frame while keeping files local-first.',
    license: 'MIT',
    licenseClass: 'OSI Open Source',
    primaryLanguage: 'TypeScript / Rust',
    techStack: 'BlockSuite, Yjs CRDT, Rust (OctoBase), Electron/Web',
    platforms: ['Windows', 'macOS', 'Linux', 'Web', 'Android', 'iOS'],
    modules: ['Docs', 'Slides', 'Notes', 'Database', 'Draw'],
    ooxmlFidelity: 'N/A (Markdown/Blocks)',
    ooxmlNotes:
      'Block-based local CRDT storage with Markdown, HTML, and PDF export.',
    offlineCapable: true,
    telemetryFree: true,
    footprint: '~140 MB desktop app',
    highlights: [
      'Seamless toggle between structured Page mode and infinite Whiteboard/Presentation mode',
      'Permissive MIT license with local-first storage and optional self-hosted sync',
    ],
    caveats: [
      'Built for modern block docs and visual canvases rather than traditional Excel spreadsheets or Word templates',
    ],
  },
  {
    id: 'google-docs-suite',
    name: 'Google Docs, Sheets & Slides',
    aliases: ['Google Workspace Free', 'Google Drive Office'],
    repo: 'docs.google.com',
    githubUrl: 'https://docs.google.com/',
    releasesUrl: 'https://docs.google.com/',
    homepageUrl: 'https://docs.google.com/',
    directDownloads: {
      Android: 'https://play.google.com/store/apps/details?id=com.google.android.apps.docs.editors.docs',
      iOS: 'https://apps.apple.com/app/google-docs-sync-edit-share/id842842640',
    },
    category: 'Online Office',
    tagline: 'Free browser-based word processor, spreadsheets, and slides with real-time collaboration.',
    summary:
      'Runs instantly in any modern browser with 15 GB of free cloud storage, live multi-user co-editing, version history, and direct import/export for .docx, .xlsx, .pptx, and PDF files.',
    license: 'Free Tier (Proprietary)',
    licenseClass: 'Free Online Service',
    primaryLanguage: 'Web App',
    techStack: 'Browser Canvas / Cloud SaaS',
    platforms: ['Web', 'Android', 'iOS'],
    modules: ['Docs', 'Sheets', 'Slides', 'PDF', 'Draw'],
    ooxmlFidelity: 'High',
    ooxmlNotes:
      'Opens and edits .docx, .xlsx, and .pptx files natively in browser with high day-to-day fidelity.',
    offlineCapable: true,
    telemetryFree: false,
    footprint: 'Zero install (Browser)',
    highlights: [
      'Instant browser launch with best-in-class real-time sharing and commenting',
      'Supports optional offline editing in Chrome/Chromium browsers',
    ],
    caveats: [
      'Requires a Google account; proprietary cloud platform rather than open source',
    ],
    isGitHubRepo: false,
  },
  {
    id: 'microsoft-365-web',
    name: 'Microsoft 365 for the Web',
    aliases: ['Office Online', 'Word Online', 'Excel Online', 'PowerPoint Online'],
    repo: 'microsoft365.com',
    githubUrl: 'https://www.microsoft365.com/',
    releasesUrl: 'https://www.microsoft365.com/',
    homepageUrl: 'https://www.microsoft365.com/',
    directDownloads: {
      Android: 'https://play.google.com/store/apps/details?id=com.microsoft.office.officehubrow',
      iOS: 'https://apps.apple.com/app/microsoft-365-office/id541164041',
    },
    category: 'Online Office',
    tagline: 'Official free browser editions of Microsoft Word, Excel, and PowerPoint.',
    summary:
      'The free, legitimate web version of Microsoft Office running directly in your browser via OneDrive (5 GB free storage)—preserving native OOXML formatting without any desktop license or activation scripts.',
    license: 'Free Tier (Proprietary)',
    licenseClass: 'Free Online Service',
    primaryLanguage: 'Web App',
    techStack: 'Microsoft Web Office / OneDrive Cloud',
    platforms: ['Web', 'Android', 'iOS'],
    modules: ['Docs', 'Sheets', 'Slides', 'Notes'],
    ooxmlFidelity: 'High',
    ooxmlNotes:
      '100% native Microsoft OOXML rendering and saving for .docx, .xlsx, and .pptx files.',
    offlineCapable: false,
    telemetryFree: false,
    footprint: 'Zero install (Browser)',
    highlights: [
      'Official free Word, Excel, and PowerPoint in any browser—no paid subscription needed',
      'Exact Microsoft layout fidelity with zero format conversion issues',
    ],
    caveats: [
      'Requires a free Microsoft account and internet connection; lacks advanced desktop-only VBA macros',
    ],
    isGitHubRepo: false,
  },
  {
    id: 'proton-docs',
    name: 'Proton Docs & Sheets',
    aliases: ['Proton Drive Docs', 'ProtonMail/WebClients'],
    repo: 'ProtonMail/WebClients',
    githubUrl: 'https://github.com/ProtonMail/WebClients',
    releasesUrl: 'https://drive.proton.me/',
    homepageUrl: 'https://drive.proton.me/',
    directDownloads: {
      Android: 'https://play.google.com/store/apps/details?id=me.proton.android.drive',
      iOS: 'https://apps.apple.com/app/proton-drive-photo-backup/id1509667851',
    },
    category: 'Online Office',
    tagline: 'End-to-end encrypted collaborative online documents backed by open-source web clients.',
    summary:
      'Built into Proton Drive, Proton Docs lets you write, co-edit, comment, and export .docx, Markdown, and PDF files online with zero-access encryption and publicly auditable client source code on GitHub.',
    license: 'GPL-3.0 (Client)',
    licenseClass: 'OSI Open Source',
    primaryLanguage: 'TypeScript',
    techStack: 'React, TypeScript, OpenPGP E2EE, Open-Source Web Client',
    platforms: ['Web', 'Android', 'iOS'],
    modules: ['Docs', 'Sheets', 'Notes'],
    ooxmlFidelity: 'Good',
    ooxmlNotes:
      'Clean import/export for .docx, HTML, Markdown, and PDF while keeping all document data end-to-end encrypted.',
    offlineCapable: false,
    telemetryFree: true,
    footprint: 'Zero install (Browser)',
    highlights: [
      'Swiss-hosted zero-access encryption with real-time presence and comments',
      'Client source code is open source (GPL-3.0) and auditable on GitHub',
    ],
    caveats: [
      'Requires a free Proton account; does not yet include a presentation slide editor',
    ],
    isGitHubRepo: true,
  },
  {
    id: 'zoho-office-online',
    name: 'Zoho Office Suite (Writer, Sheet, Show)',
    aliases: ['Zoho Docs', 'Zoho Writer', 'Zoho Sheet', 'Zoho Show'],
    repo: 'zoho.com/officeplatform',
    githubUrl: 'https://www.zoho.com/officeplatform/',
    releasesUrl: 'https://www.zoho.com/officeplatform/',
    homepageUrl: 'https://www.zoho.com/officeplatform/',
    directDownloads: {
      Android: 'https://play.google.com/store/apps/details?id=com.zoho.writer',
      iOS: 'https://apps.apple.com/app/zoho-writer-document-editor/id1083892820',
    },
    category: 'Online Office',
    tagline: 'Ad-free, privacy-conscious online Word, Excel, and PowerPoint suite in the browser.',
    summary:
      'Zoho offers a mature, full-featured browser office suite—Writer (docs), Sheet (spreadsheets with 350+ functions & pivot tables), and Show (slides)—free for personal use with strong MS Office compatibility.',
    license: 'Free Personal Tier',
    licenseClass: 'Free Online Service',
    primaryLanguage: 'Web App',
    techStack: 'Zoho Cloud Office Web Apps',
    platforms: ['Web', 'Android', 'iOS'],
    modules: ['Docs', 'Sheets', 'Slides', 'PDF'],
    ooxmlFidelity: 'High',
    ooxmlNotes:
      'Strong .docx, .xlsx, and .pptx import/export including clean Word mail-merge and Excel pivot support.',
    offlineCapable: false,
    telemetryFree: true,
    footprint: 'Zero install (Browser)',
    highlights: [
      'Clean, distraction-free editor UI with zero advertising and strict anti-tracking stance',
      'Deep spreadsheet formula library and built-in document signing/PDF workflows',
    ],
    caveats: [
      'Requires a free Zoho account; closed-source cloud infrastructure',
    ],
    isGitHubRepo: false,
  },
  {
    id: 'icloud-iwork-web',
    name: 'Apple iCloud Pages, Numbers & Keynote',
    aliases: ['iWork Web', 'Pages Web', 'Numbers Web', 'Keynote Web'],
    repo: 'icloud.com/pages',
    githubUrl: 'https://www.icloud.com/pages',
    releasesUrl: 'https://www.icloud.com/pages',
    homepageUrl: 'https://www.icloud.com/pages',
    directDownloads: {
      iOS: 'https://apps.apple.com/app/pages/id361309726',
      macOS: 'https://apps.apple.com/app/pages/id409201541',
    },
    category: 'Online Office',
    tagline: 'Polished browser versions of Apple Pages, Numbers, and Keynote—free on any OS.',
    summary:
      'Works directly in Chrome, Edge, Firefox, or Safari on Windows, Linux, or macOS with a free Apple Account, offering high-design document templates, flexible spreadsheet canvases, and presentation decks.',
    license: 'Free Tier (Proprietary)',
    licenseClass: 'Free Online Service',
    primaryLanguage: 'Web App',
    techStack: 'Apple iCloud Web Apps',
    platforms: ['Web', 'macOS', 'iOS'],
    modules: ['Docs', 'Sheets', 'Slides', 'PDF'],
    ooxmlFidelity: 'Good',
    ooxmlNotes:
      'Imports and exports .docx, .xlsx, .pptx, and PDF directly from the browser.',
    offlineCapable: false,
    telemetryFree: false,
    footprint: 'Zero install (Browser)',
    highlights: [
      'Available free on Windows and Linux via any browser—no Mac or iPhone required',
      'Industry-leading typography, newsletter templates, and presentation transitions',
    ],
    caveats: [
      'Requires an Apple Account; free iCloud tier starts at 5 GB storage',
    ],
    isGitHubRepo: false,
  },
  {
    id: 'onlyoffice-docspace-cloud',
    name: 'ONLYOFFICE DocSpace (Free Cloud)',
    aliases: ['ONLYOFFICE Online', 'DocSpace Startup'],
    repo: 'onlyoffice.com/docspace',
    githubUrl: 'https://www.onlyoffice.com/docspace.aspx',
    releasesUrl: 'https://www.onlyoffice.com/docspace.aspx',
    homepageUrl: 'https://www.onlyoffice.com/docspace.aspx',
    directDownloads: {
      Android: 'https://play.google.com/store/apps/details?id=com.onlyoffice.documents',
      iOS: 'https://apps.apple.com/app/onlyoffice-documents/id944896972',
    },
    category: 'Online Office',
    tagline: 'Free hosted cloud edition of ONLYOFFICE’s MS-Office-style ribbon editors.',
    summary:
      'Get the exact ONLYOFFICE Docs, Sheets, Slides, and fillable PDF form editors directly in your browser without self-hosting—includes free Startup cloud rooms with real-time co-authoring.',
    license: 'Free Startup Tier',
    licenseClass: 'Free Online Service',
    primaryLanguage: 'Web App',
    techStack: 'ONLYOFFICE DocumentServer Cloud',
    platforms: ['Web', 'Android', 'iOS'],
    modules: ['Docs', 'Sheets', 'Slides', 'PDF'],
    ooxmlFidelity: 'High',
    ooxmlNotes:
      'Native .docx, .xlsx, and .pptx editing in browser with near-identical Microsoft Office layout fidelity.',
    offlineCapable: false,
    telemetryFree: true,
    footprint: 'Zero install (Browser)',
    highlights: [
      'Zero self-hosting required—launch ribbon-style OOXML editors in seconds',
      'Includes fillable PDF forms and room-based team sharing on the free tier',
    ],
    caveats: [
      'Free Startup cloud plan has storage and room limits compared to self-hosting ONLYOFFICE Docs',
    ],
    isGitHubRepo: false,
  },
  {
    id: 'canva-docs',
    name: 'Canva Docs & Presentations',
    aliases: ['Canva Office', 'Canva Slides'],
    repo: 'canva.com/docs',
    githubUrl: 'https://www.canva.com/docs/',
    releasesUrl: 'https://www.canva.com/docs/',
    homepageUrl: 'https://www.canva.com/docs/',
    directDownloads: {
      Android: 'https://play.google.com/store/apps/details?id=com.canva.editor',
      iOS: 'https://apps.apple.com/app/canva-design-photo-video/id897446215',
    },
    category: 'Online Office',
    tagline: 'Visual browser-based documents, slide decks, whiteboards, and PDF editing.',
    summary:
      'Great for visually rich reports, proposals, and slide decks directly in the browser, with drag-and-drop layouts, free charts, real-time collaboration, and direct PDF/PPTX export.',
    license: 'Freemium Web App',
    licenseClass: 'Free Online Service',
    primaryLanguage: 'Web App',
    techStack: 'Web Canvas / Cloud SaaS',
    platforms: ['Web', 'Windows', 'macOS', 'Android', 'iOS'],
    modules: ['Docs', 'Slides', 'PDF', 'Draw'],
    ooxmlFidelity: 'Basic',
    ooxmlNotes:
      'Imports/exports PDF and PowerPoint (.pptx) well; oriented around visual docs rather than traditional Word/Excel files.',
    offlineCapable: false,
    telemetryFree: false,
    footprint: 'Zero install (Browser)',
    highlights: [
      'Fastest browser workflow for visual slide decks, infographics, and PDF edits',
      'Free tier covers unlimited basic docs, slides, and collaborative whiteboards',
    ],
    caveats: [
      'Not a traditional spreadsheet or academic word-processing replacement; some templates require Pro',
    ],
    isGitHubRepo: false,
  },
  {
    id: 'framapad',
    name: 'Framapad (Hosted Etherpad)',
    aliases: ['Framasoft Pad', 'Instant Online Pad'],
    repo: 'framapad.org',
    githubUrl: 'https://framapad.org/abc/en/',
    releasesUrl: 'https://framapad.org/abc/en/',
    homepageUrl: 'https://framapad.org/abc/en/',
    category: 'Online Office',
    tagline: 'No-account, non-profit hosted online collaborative documents powered by Etherpad.',
    summary:
      'Operated by the French non-profit Framasoft on 100% open-source Etherpad infrastructure, Framapad lets you create a shareable real-time collaborative document in one click with zero sign-up.',
    license: 'Apache-2.0 (Hosted)',
    licenseClass: 'OSI Open Source',
    primaryLanguage: 'Web App (Node.js)',
    techStack: 'Hosted Etherpad Lite by Framasoft',
    platforms: ['Web'],
    modules: ['Docs', 'Notes'],
    ooxmlFidelity: 'Basic',
    ooxmlNotes:
      'Exports directly to HTML, Markdown, ODT, DOCX, and PDF right from the browser toolbar.',
    offlineCapable: false,
    telemetryFree: true,
    footprint: 'Zero install / No account',
    highlights: [
      'Zero registration required—click the link and start co-editing immediately',
      'Privacy-respecting non-profit service running fully open-source software',
    ],
    caveats: [
      'Temporary pads expire after inactivity unless renewed; focused on text documents rather than spreadsheets',
    ],
    isGitHubRepo: false,
  },
];

export const ALL_CATEGORIES: SuiteCategory[] = [
  'Flagship Desktop',
  'New Wave Native',
  'Online Office',
  'Self-Hosted Web',
  'Modular Engine',
  'Lightweight Utility',
  'Local-First Workspace',
  'Custom',
];

export const ALL_MODULES: AppModule[] = [
  'Docs',
  'Sheets',
  'Slides',
  'PDF',
  'Database',
  'Notes',
  'Draw',
];

export const ALL_PLATFORMS: Platform[] = [
  'Windows',
  'macOS',
  'Linux',
  'Web',
  'Self-Hosted',
  'Android',
  'iOS',
];
