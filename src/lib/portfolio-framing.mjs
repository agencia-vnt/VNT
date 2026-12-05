// Only public editorial pages may render inside VALMA. Keep the HTTP rule
// and the in-frame link behavior on the same allowlist.
export const valmaOrigin = "https://valmagraphic.com";
export const valmaPagePattern = "(?:es|en)(?:/(?:empresa|proyectos(?:/[a-z0-9-]+)?))?";
export const valmaPathPattern = `^/(?:${valmaPagePattern})/?$`;
