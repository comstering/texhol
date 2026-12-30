/**
 * 공개 주소. 도메인이 정해지지 않아(D-113) 환경 변수로 받는다.
 * 없으면 canonical과 sitemap을 내지 않는다.
 */
export function siteUrl(path: string): string | null {
  const base = process.env.SITE_URL?.replace(/\/+$/, "");
  return base ? `${base}${path}` : null;
}
