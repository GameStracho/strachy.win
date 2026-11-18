import { defineMiddleware } from "astro:middleware";

const SUPPORTED_LOCALES = ['en', 'cs'] as const;
type Locale = typeof SUPPORTED_LOCALES[number];

const withIsolationHeaders = (response: Response) => {
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  response.headers.set('Cross-Origin-Embedder-Policy', 'require-corp');
  return response;
};

/**
 * Detect the preferred locale from the Accept-Language header.
 * Returns 'cs' if the browser's top-preference language starts with 'cs', otherwise 'en'.
 */
function detectLocale(request: Request): Locale {
  const acceptLanguage = request.headers.get('accept-language') ?? '';
  const preferredLang = acceptLanguage.split(',')[0]?.split(';')[0]?.trim().toLowerCase() ?? '';
  return preferredLang.startsWith('cs') ? 'cs' : 'en';
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;

  // Intercept root path and redirect to the locale detected from Accept-Language.
  // This must happen before `next()` so Astro's built-in i18n middleware (which
  // unconditionally redirects "/" → "/en/") cannot override our decision.
  if (pathname === '/' || pathname === '') {
    const locale = detectLocale(context.request);
    return withIsolationHeaders(context.redirect(`/${locale}/`, 302));
  }

  const i18nConfig = (context.locals as any).i18n;
  const locales = i18nConfig?.locales || ['en', 'cs'];
  const defaultLocale = i18nConfig?.defaultLocale || 'en';

  const hasLocalePrefix = locales.some(
    (locale: string) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)
  );

  // 2. Intercept 404s inside localized requests to make sure they resolve to the correct page
  let response = await next();
  
  if (response.status === 404) {
    // Extract the language code from the start of the path (e.g., "en" out of "/en/missing-page")
    const currentLang = pathname.split('/')[1];
    const validatedLang = locales.includes(currentLang) ? currentLang : defaultLocale;
    
    // Transparently rewrite the request to point directly to that language's dedicated error page
    const rewrittenResponse = await context.rewrite(`/${validatedLang}/404/`);
    response = new Response(rewrittenResponse.body, {
      status: 404,
      statusText: 'Not Found',
      headers: rewrittenResponse.headers,
    });
  }

  return withIsolationHeaders(response);
});