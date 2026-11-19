// import language module modules
const enFiles = import.meta.glob('./en/**/*.json', { eager: true });
const csFiles = import.meta.glob('./cs/**/*.json', { eager: true });

// combine language modules
const enDict: Record<string, any> = {};
const csDict: Record<string, any> = {};

// Automated merge helper that extracts the file paths as prefixes
function mergeFiles(
  files: Record<string, any>,
  targetDict: Record<string, any>,
  langCode: 'en' | 'cs'
) {
  for (const path in files) {
    const fileModule = files[path] as { default: Record<string, any> };
    if (!fileModule?.default) continue;

    // This regex captures everything after the language folder up to the .json extension
    // e.g., "./en/index.json" -> "index"
    // e.g., "./en/games/pong.json" -> "games/pong"
    const match = path.match(new RegExp(`\\./${langCode}/(.*)\\.json`));

    if (match && match[1]) {
      // Replace folder slashes with dots (games/pong -> games.pong)
      const prefix = match[1].replace(/\//g, '.');

      // Loop through the inner keys of the JSON file and assign them with the path prefix
      for (const key in fileModule.default) {
        const prefixedKey = `${prefix}.${key}`;
        targetDict[prefixedKey] = fileModule.default[key];
      }
    }
  }
}

mergeFiles(enFiles, enDict, 'en');
mergeFiles(csFiles, csDict, 'cs');

const languages = { en: enDict, cs: csDict };

export function useTranslations(lang: keyof typeof languages) {
  return function translate(key: keyof (typeof languages)['en']) {
    // Returns the translated string, or falls back to English if missing
    return languages[lang]?.[key] || languages['en']?.[key] || key;
  };
}
