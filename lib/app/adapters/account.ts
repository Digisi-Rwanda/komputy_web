// DTOs mirror komputy_server/api/src/modules/account/account.dto.ts.
export type AccountDto = {
  name: string; title: string; email: string; emailVerified: boolean; phone: string; locale: string; timeZone: string; numberFormat: string;
  photo: string | null; mfa: boolean; passwordChanged: string; appearance: Record<string, unknown>;
};
export type SessionDto = { id: string; name: string; mobile: boolean; current: boolean; lastSeen: string; ip: string | null; location: string | null };
export type SecurityEventsDto = { items: { id: string; at: string; action: string; label: string; ip: string | null; userAgent: string | null }[]; nextCursor: string | null };
export type ProfileInput = { name: string; title: string; phone: string; locale: "en" | "fr"; timeZone: string; numberFormat: string };
export type DeviceSession = { id: string; device: string; kind: "phone" | "laptop"; last: string; current: boolean; where: string };

export const toProfileInput = (a: AccountDto): ProfileInput => ({
  name: a.name, title: a.title, phone: a.phone, locale: a.locale === "fr" ? "fr" : "en", timeZone: a.timeZone, numberFormat: a.numberFormat,
});
// Current device first so "This device" is always the top row.
export const toSessions = (rows: SessionDto[]): DeviceSession[] =>
  rows.map((s) => ({ id: s.id, device: s.name, kind: s.mobile ? "phone" as const : "laptop" as const, last: s.lastSeen, current: s.current, where: [s.ip, s.location].filter(Boolean).join(" · ") }))
    .sort((a, b) => Number(b.current) - Number(a.current));
