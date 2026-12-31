import { defineMiddleware } from 'astro:middleware';

const SUPPORTED_LOCALES = ['en', 'cs'] as const;
type Locale = (typeof SUPPORTED_LOCALES)[number];

const DEFAULT_LOCALE: Locale = 'en';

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

/**
 * Returns true for paths that should never be locale-redirected:
 * static files (have an extension), Astro internals (/_astro/), and other
 * asset directories served from /public.
 */
function isStaticAsset(pathname: string): boolean {
  return (
    pathname.startsWith('/_') || // Astro internals: /_astro/, /_image, etc.
    /\.[a-zA-Z0-9]+$/.test(pathname) // Any path ending in a file extension
  );
}

/**
 * Returns true if a path segment looks like a BCP-47 locale tag
 * (e.g. "de", "fr", "zh-CN", "pt-BR") — used to detect unsupported locale prefixes.
 */
function looksLikeLocale(segment: string): boolean {
  return /^[a-z]{2,3}(-[a-zA-Z]{2,4})?$/i.test(segment);
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;

  // --- 1. Root path: redirect based on Accept-Language ---
  // Must short-circuit before next() so Astro's built-in i18n middleware
  // (which unconditionally redirects "/" → "/en/") cannot override our decision.
  if (pathname === '/' || pathname === '') {
    const locale = detectLocale(context.request);
    return withIsolationHeaders(context.redirect(`/${locale}/`, 302));
  }

  const legacyGamesPath = pathname.match(
    /^\/(?:([a-z]{2,3})\/)?20-games-challenge(?:\/([^/]+))?\/?$/
  );
  if (legacyGamesPath) {
    const requestedLocale = legacyGamesPath[1];
    const locale =
      requestedLocale && (SUPPORTED_LOCALES as readonly string[]).includes(requestedLocale)
        ? (requestedLocale as Locale)
        : detectLocale(context.request);
    const slug = legacyGamesPath[2];
    const target = `/${locale}/games/${slug ? `${slug}/` : ''}${context.url.search}`;
    return withIsolationHeaders(context.redirect(target, 302));
  }

  // --- 2. Skip static assets entirely ---
  if (isStaticAsset(pathname)) {
    return withIsolationHeaders(await next());
  }

  // --- 3. Redirect paths that lack a supported locale prefix ---
  const firstSegment = pathname.split('/').filter(Boolean)[0] ?? '';
  const hasSupportedLocale = (SUPPORTED_LOCALES as readonly string[]).includes(firstSegment);

  if (!hasSupportedLocale) {
    // If the first segment looks like an unsupported locale tag (e.g. /de/blog/),
    // strip it so we don't double-nest (/en/de/blog/ would 404 anyway).
    // Otherwise just prepend the default locale (/blog/ → /en/blog/).
    const restSegments = pathname.split('/').filter(Boolean);
    if (looksLikeLocale(firstSegment)) {
      restSegments.shift(); // drop the unsupported locale
    }

    const redirectPath = `/${detectLocale(context.request)}/${restSegments.join('/')}${restSegments.length > 0 ? '/' : ''}`;
    return withIsolationHeaders(context.redirect(redirectPath, 302));
  }

  // --- 4. Valid locale prefix: pass through ---
  let response = await next();

  // --- 5. Rewrite 404s to the locale-specific error page ---
  if (response.status === 404) {
    const i18nConfig = (context.locals as { i18n?: { locales?: string[]; defaultLocale?: string } })
      .i18n;
    const locales: string[] = i18nConfig?.locales || [...SUPPORTED_LOCALES];
    const defaultLocale: string = i18nConfig?.defaultLocale || DEFAULT_LOCALE;

    const currentLang = pathname.split('/')[1];
    const validatedLang = locales.includes(currentLang) ? currentLang : defaultLocale;

    const rewrittenResponse = await context.rewrite(`/${validatedLang}/404/`);
    response = new Response(rewrittenResponse.body, {
      status: 404,
      statusText: 'Not Found',
      headers: rewrittenResponse.headers,
    });
  }

  return withIsolationHeaders(response);
});
