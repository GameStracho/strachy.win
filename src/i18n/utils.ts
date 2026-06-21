// import language module modules
const enFiles = import.meta.glob('./en/*.json', { eager: true });
const csFiles = import.meta.glob('./cs/*.json', { eager: true });

// combine language modules
const enDict: Record<string, any> = {};
const csDict: Record<string, any> = {};

function mergeFiles(files: Record<string, any>, targetDict: Record<string, any>) {
  for (const path in files) {
    const fileModule = files[path] as { default: Record<string, any> };
    if (fileModule?.default) {
      Object.assign(targetDict, fileModule.default);
    }
  }
}

mergeFiles(enFiles, enDict);
mergeFiles(csFiles, csDict);

const languages = { en: enDict, cs: csDict };

export function useTranslations(lang: keyof typeof languages) {
  return function translate(key: keyof typeof languages['en']) {
    // Returns the translated string, or falls back to English if missing
    return languages[lang]?.[key] || languages['en']?.[key] || key;
  }
}
