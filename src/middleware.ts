import { defineMiddleware } from "astro:middleware";

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;

  const i18nConfig = (context.locals as any).i18n;
  const locales = i18nConfig?.locales || ['en', 'cs'];
  const defaultLocale = i18nConfig?.defaultLocale || 'en';

  const hasLocalePrefix = locales.some(
    (locale: string) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)
  );

  // 1. If it doesn't have a prefix and it isn't an internal asset, handle root redirections normally
  if (!hasLocalePrefix && !pathname.startsWith('/_astro') && !pathname.startsWith('/games/')) {
    const targetPath = pathname === '/' ? `/${defaultLocale}/` : `/${defaultLocale}${pathname}`;
    return context.redirect(targetPath, 302);
  }

  // 2. Intercept 404s inside localized requests to make sure they resolve to the correct page
  const response = await next();
  
  if (response.status === 404) {
    // Extract the language code from the start of the path (e.g., "en" out of "/en/missing-page")
    const currentLang = pathname.split('/')[1];
    const validatedLang = locales.includes(currentLang) ? currentLang : defaultLocale;
    
    // Transparently rewrite the request to point directly to that language's dedicated error page
    return context.rewrite(`/${validatedLang}/404/`);
  }

  return response;
});