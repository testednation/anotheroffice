import { AppModule, LicenseClass, OfficeSuite, OoxmlFidelity, Platform } from '../data/officeSuites';
import { DevicePlatform, DownloadAction } from './github';

export interface SimpleSuiteCopy {
  description: string;
  shortType: string;
  beginnerFriendly: boolean;
}

const SIMPLE_COPY_BY_ID: Record<string, SimpleSuiteCopy> = {
  libreoffice: {
    description:
      'Complete free replacement for Word, Excel, and PowerPoint. Works offline on your computer with no account needed.',
    shortType: 'Full Computer App',
    beginnerFriendly: true,
  },
  onlyoffice: {
    description:
      'Looks and feels the most like Microsoft Word, Excel, and PowerPoint. Opens Microsoft files without messing up the layout.',
    shortType: 'Most Like MS Office',
    beginnerFriendly: true,
  },
  apexdesk: {
    description:
      'Small, fast, all-in-one app for writing documents, spreadsheets, slides, notes, and editing PDFs—works completely offline.',
    shortType: 'Fast All-in-One App',
    beginnerFriendly: true,
  },
  'google-docs-suite': {
    description:
      'Write documents, make spreadsheets, and build slides right in your browser or phone. Saves automatically online.',
    shortType: 'Online & Phone App',
    beginnerFriendly: true,
  },
  'microsoft-365-web': {
    description:
      'The official free online version of Microsoft Word, Excel, and PowerPoint—just sign in and use it in your web browser.',
    shortType: 'Official Free Web Office',
    beginnerFriendly: true,
  },
  'icloud-iwork-web': {
    description:
      'Apple’s clean document, spreadsheet, and slideshow apps—free on iPhone, iPad, Mac, or any web browser.',
    shortType: 'Apple Free Office',
    beginnerFriendly: true,
  },
  'proton-docs': {
    description:
      'Private, encrypted online documents and spreadsheets from Proton. Great if you want extra privacy.',
    shortType: 'Private Online Docs',
    beginnerFriendly: true,
  },
  'zoho-office-online': {
    description:
      'Clean, ad-free online Word, Excel, and PowerPoint alternative with no ads or tracking.',
    shortType: 'Ad-Free Online Suite',
    beginnerFriendly: true,
  },
  'onlyoffice-docspace-cloud': {
    description:
      'Use ONLYOFFICE’s familiar Word, Excel, and PowerPoint editors right in your web browser—nothing to install.',
    shortType: 'Online MS-Style Suite',
    beginnerFriendly: true,
  },
  'canva-docs': {
    description:
      'Easy drag-and-drop tool for making great-looking slides, flyers, reports, and editing PDFs.',
    shortType: 'Visual Docs & Slides',
    beginnerFriendly: true,
  },
  cryptpad: {
    description:
      'Private online documents, spreadsheets, and slides where nobody else—not even the website—can read your files.',
    shortType: 'Private Online Suite',
    beginnerFriendly: true,
  },
  framapad: {
    description:
      'Start writing and sharing a document online in one click—no account or sign-up required.',
    shortType: 'Instant No-Login Doc',
    beginnerFriendly: true,
  },
  'apache-openoffice': {
    description:
      'Classic, simple free office software that runs well on older computers and works offline.',
    shortType: 'Classic Computer App',
    beginnerFriendly: true,
  },
  appflowy: {
    description:
      'Clean app for notes, documents, and simple tables that saves directly on your phone or computer.',
    shortType: 'Notes & Docs App',
    beginnerFriendly: true,
  },
  affine: {
    description:
      'All-in-one app for writing documents, making slides, and sketching ideas on a digital whiteboard.',
    shortType: 'Docs & Whiteboard',
    beginnerFriendly: true,
  },
  elyoffice: {
    description:
      'A sleek, fast desktop app for documents, spreadsheets, slides, and PDFs with a modern look.',
    shortType: 'Modern Computer App',
    beginnerFriendly: false,
  },
  genoffice: {
    description:
      'Free desktop office app that opens and edits Word, Excel, PowerPoint, and PDF files offline.',
    shortType: 'Computer App',
    beginnerFriendly: false,
  },
  'ibis-office': {
    description:
      'New lightweight office app built from scratch for fast document, spreadsheet, and slide editing.',
    shortType: 'Lightweight App',
    beginnerFriendly: false,
  },
  hermesoffice: {
    description:
      'Single desktop app for Word docs, spreadsheets, slides, PDFs, and notes offline.',
    shortType: 'Computer App',
    beginnerFriendly: false,
  },
  'collabora-online': {
    description:
      'Full mobile and browser office suite powered by LibreOffice—great mobile app for Android and iPhone.',
    shortType: 'Phone & Team Office',
    beginnerFriendly: true,
  },
  zetaoffice: {
    description:
      'Runs LibreOffice right inside your web browser without installing software on your computer.',
    shortType: 'Browser Office',
    beginnerFriendly: false,
  },
  'nextcloud-office': {
    description:
      'Private online document editor for people who already use Nextcloud storage.',
    shortType: 'Private Cloud App',
    beginnerFriendly: false,
  },
  calligra: {
    description:
      'Simple free office and drawing suite designed mainly for Linux computers.',
    shortType: 'Linux Office App',
    beginnerFriendly: false,
  },
  univer: {
    description:
      'Web-based spreadsheet and document toolkit mainly built for developers to add to websites.',
    shortType: 'For Developers',
    beginnerFriendly: false,
  },
  ironcalc: {
    description:
      'Fast, lightweight spreadsheet tool for web browsers and developers.',
    shortType: 'Spreadsheets Only',
    beginnerFriendly: false,
  },
  etherpad: {
    description:
      'Simple live collaborative text editor that teams can run on their own server.',
    shortType: 'Team Text Editor',
    beginnerFriendly: false,
  },
  gnumeric: {
    description:
      'Tiny, fast spreadsheet-only app for older Linux computers.',
    shortType: 'Spreadsheets Only',
    beginnerFriendly: false,
  },
  abiword: {
    description:
      'Simple, lightweight word processor for basic writing on older Linux computers.',
    shortType: 'Writing Only',
    beginnerFriendly: false,
  },
  wordcraft: {
    description:
      'New free Word-style writing app from the ArtCraft team. Promising, but still alpha — keep backups.',
    shortType: 'New Word Alternative',
    beginnerFriendly: false,
  },
  gridcraft: {
    description:
      'New free Excel-style spreadsheet app from the ArtCraft team. Still alpha — check saved files elsewhere.',
    shortType: 'New Excel Alternative',
    beginnerFriendly: false,
  },
  deckcraft: {
    description:
      'New free PowerPoint-style slides app from the ArtCraft team. Still alpha — test decks before presenting.',
    shortType: 'New Slides Alternative',
    beginnerFriendly: false,
  },
  pdfcraft: {
    description:
      'New free PDF reader and editor from the ArtCraft team that works offline with no account.',
    shortType: 'New PDF App',
    beginnerFriendly: false,
  },
  bento: {
    description:
      'Make slides in your browser and send one single file that contains the deck and the editor.',
    shortType: 'Slides in One File',
    beginnerFriendly: true,
  },
  tinylittleoffice: {
    description:
      'Write a letter, sheet or deck online and share it as one link — no account, nothing saved on a server.',
    shortType: 'Document in a Link',
    beginnerFriendly: true,
  },
  vibeoffice: {
    description:
      'Classic Office-style documents, spreadsheets and slides right in your browser, with files staying on your computer.',
    shortType: 'Retro Browser Office',
    beginnerFriendly: true,
  },
  pptist: {
    description: 'Make and present PowerPoint-style slides online in your browser.',
    shortType: 'Online Slides',
    beginnerFriendly: true,
  },
  'wps-office': {
    description:
      'Free suite that looks much like Microsoft Word, Excel and PowerPoint, on computer and phone. Has ads and paid extras.',
    shortType: 'Most Like MS Office',
    beginnerFriendly: true,
  },
  freeoffice: {
    description:
      'Free, lightweight Word, Excel and PowerPoint-style apps for your computer from SoftMaker.',
    shortType: 'Lightweight Computer App',
    beginnerFriendly: true,
  },
  'polaris-office': {
    description:
      'Edit documents, spreadsheets, slides and PDFs in your browser or phone app; free tier is limited.',
    shortType: 'Online & Phone Office',
    beginnerFriendly: true,
  },
  notion: {
    description:
      'Notes, documents, wikis and simple databases in one online workspace, free for individuals.',
    shortType: 'Notes & Docs Workspace',
    beginnerFriendly: true,
  },
  framacalc: {
    description:
      'Start a shared spreadsheet online in one click — no account or sign-up required.',
    shortType: 'Instant No-Login Sheet',
    beginnerFriendly: true,
  },
};

const SIMPLE_MODULE_NAMES: Record<AppModule, string> = {
  Docs: 'Word Docs',
  Sheets: 'Spreadsheets',
  Slides: 'Slides',
  PDF: 'PDFs',
  Database: 'Databases',
  Notes: 'Notes',
  Draw: 'Drawing',
};

const SIMPLE_PLATFORM_NAMES: Record<Platform, string> = {
  Windows: 'Windows',
  macOS: 'Mac',
  Linux: 'Linux',
  Web: 'Web Browser',
  Android: 'Android',
  iOS: 'iPhone & iPad',
  'Self-Hosted': 'Private Server',
};

export function getSimpleSuiteCopy(suite: OfficeSuite): SimpleSuiteCopy {
  if (SIMPLE_COPY_BY_ID[suite.id]) {
    return SIMPLE_COPY_BY_ID[suite.id];
  }
  return {
    description: suite.tagline,
    shortType:
      suite.category === 'Online Office'
        ? 'Free Online App'
        : suite.isCustom
          ? 'Added by You'
          : 'Free Office App',
    beginnerFriendly: Boolean(suite.isCustom) || suite.category === 'Online Office',
  };
}

export function isBeginnerFriendlySuite(suite: OfficeSuite): boolean {
  if (suite.isCustom) return true;
  return getSimpleSuiteCopy(suite).beginnerFriendly;
}

export function formatSimpleModules(modules: AppModule[]): string {
  return modules.map((m) => SIMPLE_MODULE_NAMES[m] ?? m).join(' · ');
}

export function formatSimplePlatforms(platforms: Platform[]): string {
  const friendly = platforms
    .filter((p) => p !== 'Self-Hosted')
    .map((p) => SIMPLE_PLATFORM_NAMES[p] ?? p);
  return friendly.length > 0 ? friendly.slice(0, 5).join(', ') : 'Web Browser';
}

export function formatSimpleDeviceName(device: DevicePlatform): string {
  switch (device) {
    case 'Windows':
      return 'Windows PC';
    case 'macOS':
      return 'Mac';
    case 'iOS':
      return 'iPhone / iPad';
    case 'Android':
      return 'Android';
    case 'Linux':
      return 'Linux';
  }
}

export function formatSimpleLicense(licenseClass: LicenseClass): string {
  switch (licenseClass) {
    case 'OSI Open Source':
      return '100% Free';
    case 'Source-Available':
      return 'Free for Personal Use';
    case 'Free Online Service':
      return 'Free Online';
    case 'Freeware / Freemium':
      return 'Free (Paid Extras)';
  }
}

export function formatSimpleCompatibility(fidelity: OoxmlFidelity): string {
  switch (fidelity) {
    case 'High':
      return 'Very accurate with Word, Excel & PowerPoint files';
    case 'Good':
      return 'Works well with Word, Excel & PowerPoint files';
    case 'Basic':
      return 'Opens basic Word, Excel & PowerPoint files';
    case 'N/A (Markdown/Blocks)':
      return 'Made for modern notes & pages (not classic Word files)';
  }
}

export function getSimpleButtonLabel(
  action: DownloadAction,
  targetDevice: DevicePlatform,
  isResolving: boolean
): string {
  if (isResolving) return 'Finding download…';

  const friendlyDevice =
    targetDevice === 'macOS'
      ? 'Mac'
      : targetDevice === 'iOS'
        ? 'iPhone / iPad'
        : targetDevice;

  if (action.isMobileApp) {
    if (action.url.toLowerCase().endsWith('.apk') || action.needsResolution) {
      return 'Download Free for Android';
    }
    return `Get Free ${friendlyDevice} App`;
  }

  if (action.targetDevice === 'Web') {
    return 'Open Free in Browser';
  }

  if (
    (targetDevice === 'Android' || targetDevice === 'iOS') &&
    !action.isMobileApp
  ) {
    return 'Computer Only (See Download)';
  }

  if (action.fallbackNote) {
    return `View Download Page`;
  }

  return `Download Free for ${friendlyDevice}`;
}
