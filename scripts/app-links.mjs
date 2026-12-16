/**
 * Writes public/.well-known/apple-app-site-association and assetlinks.json from app-links.config.json.
 *
 *   node scripts/app-links.mjs           regenerate; warn if placeholders remain (website can ship without app IDs)
 *   node scripts/app-links.mjs --check   regenerate and fail if placeholders remain
 *
 * APP_LINKS_ALLOW_PLACEHOLDERS=1 also forces warn-only when a host would otherwise treat production as strict.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(readFileSync(join(root, 'app-links.config.json'), 'utf8'));
const wellKnown = join(root, 'public', '.well-known');

const TEAM_ID_RE = /^[A-Z0-9]{10}$/;
const SHA256_RE = /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/;

const problems = [];
if (!TEAM_ID_RE.test(config.appleTeamId || '')) {
  problems.push(`appleTeamId "${config.appleTeamId}" is not a 10-character Apple Team ID`);
}
const fingerprints = Array.isArray(config.androidSha256Fingerprints) ? config.androidSha256Fingerprints : [];
if (!fingerprints.length || fingerprints.some((fp) => !SHA256_RE.test(fp))) {
  problems.push('androidSha256Fingerprints must be SHA-256 fingerprints like AB:CD:...(32 pairs)');
}

const appId = `${config.appleTeamId}.${config.iosBundleId}`;
const aasa = {
  applinks: {
    apps: [],
    details: [
      {
        appID: appId,
        appIDs: [appId],
        paths: config.paths,
        components: config.paths.map((path) => ({ '/': path })),
      },
    ],
  },
};
const assetlinks = [
  {
    relation: ['delegate_permission/common.handle_all_urls'],
    target: {
      namespace: 'android_app',
      package_name: config.androidPackage,
      sha256_cert_fingerprints: fingerprints,
    },
  },
];

mkdirSync(wellKnown, { recursive: true });
writeFileSync(join(wellKnown, 'apple-app-site-association'), `${JSON.stringify(aasa, null, 2)}\n`);
writeFileSync(join(wellKnown, 'assetlinks.json'), `${JSON.stringify(assetlinks, null, 2)}\n`);

// Website deploy ships before native app IDs exist. Only `npm run check:app-links` fails hard.
const strict =
  process.argv.includes('--check') &&
  process.env.APP_LINKS_ALLOW_PLACEHOLDERS !== '1';

if (problems.length) {
  const message = `app-links.config.json is not filled in:\n  - ${problems.join('\n  - ')}`;
  if (strict) {
    console.error(`${message}\nFill app-links.config.json (see docs/mobile-release.md).`);
    process.exit(1);
  }
  console.warn(`${message}\n(Allowed until Apple/Android IDs are filled; use --check to enforce.)`);
}
