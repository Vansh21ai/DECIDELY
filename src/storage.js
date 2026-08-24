export const USER_KEY = "decidely.demo.user";

function safeParse(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function readUser() {
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    const user = safeParse(raw);
    if (!user || typeof user !== "object") return null;
    if (typeof user.name !== "string" || typeof user.email !== "string") return null;
    return { name: user.name, email: user.email, since: user.since || null };
  } catch {
    return null;
  }
}

export function writeUser(user) {
  try {
    window.localStorage.setItem(
      USER_KEY,
      JSON.stringify(Object.assign({}, user, { since: user.since || new Date().toISOString() }))
    );
  } catch {
    /* storage may be blocked — the demo still works for the current visit */
  }
}

export function clearUser() {
  try {
    window.localStorage.removeItem(USER_KEY);
  } catch {
    /* ignore */
  }
}
