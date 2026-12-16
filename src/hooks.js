import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/* ============================================================
   useClickOutside
   ============================================================ */

/**
 * Calls `onOutside` when the user clicks outside the returned ref's element
 * or presses Escape. Only listens while `active` is true.
 */
export function useClickOutside(onOutside, active = true) {
  const ref = useRef(null);
  const handlerRef = useRef(onOutside);

  useEffect(() => {
    handlerRef.current = onOutside;
  });

  useEffect(() => {
    if (!active) return undefined;
    function onPointer(event) {
      if (ref.current && !ref.current.contains(event.target)) handlerRef.current(event);
    }
    function onKey(event) {
      if (event.key === "Escape") handlerRef.current(event);
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [active]);

  return ref;
}

/* ============================================================
   useDebounce
   ============================================================ */

/** Returns `value` only after it has stopped changing for `delay` ms. */
export function useDebounce(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

/* ============================================================
   useFetch
   ============================================================ */

/**
 * Fetch JSON with loading / error state, cancellation and retry.
 *  - pass `url = null` to skip the request
 *  - automatically retries `retries` times with a growing delay
 *  - `refetch()` lets the UI offer a "Try again" button
 */
export function useFetch(url, { retries = 2, retryDelay = 800 } = {}) {
  const [state, setState] = useState({ data: null, error: null, loading: Boolean(url), url });
  const [attempt, setAttempt] = useState(0);
  const timer = useRef(null);

  // Reset to "loading" synchronously (during render) when the URL changes.
  if (state.url !== url) {
    setState({ data: null, error: null, loading: Boolean(url), url });
  }

  useEffect(() => {
    if (!url) return undefined;
    const controller = new AbortController();
    let cancelled = false;

    async function run(tries) {
      try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`The server answered with status ${res.status}.`);
        const json = await res.json();
        if (!cancelled) setState({ data: json, error: null, loading: false, url });
      } catch (err) {
        if (cancelled || err.name === "AbortError") return;
        if (tries < retries) {
          timer.current = setTimeout(() => run(tries + 1), retryDelay * (tries + 1));
        } else {
          setState({
            data: null,
            error: err.message || "Something went wrong while loading.",
            loading: false,
            url,
          });
        }
      }
    }

    run(0);
    return () => {
      cancelled = true;
      controller.abort();
      clearTimeout(timer.current);
    };
  }, [url, attempt, retries, retryDelay]);

  const refetch = useCallback(() => {
    setState((s) => ({ ...s, error: null, loading: true }));
    setAttempt((n) => n + 1);
  }, []);

  return { data: state.data, error: state.error, loading: state.loading, refetch };
}

/* ============================================================
   useForm
   ============================================================ */

/**
 * Small form helper: values, errors, touched, and validation by a rules object.
 *
 *   const form = useForm({ name: "" }, { name: (v) => (!v ? "Required" : "") });
 *   <TextField {...form.field("name")} />
 *   form.handleSubmit((values) => ...)
 *
 * A rule receives (value, allValues) and returns an error string or "".
 */
export function useForm(initialValues, rules = {}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const validateOne = useCallback(
    (name, value, all) => (rules[name] ? rules[name](value, all) || "" : ""),
    [rules]
  );

  const validateAll = useCallback(
    (all) => {
      const found = {};
      Object.keys(rules).forEach((name) => {
        const message = validateOne(name, all[name], all);
        if (message) found[name] = message;
      });
      return found;
    },
    [rules, validateOne]
  );

  function setValue(name, value) {
    const next = { ...values, [name]: value };
    setValues(next);
    // re-validate the edited field (and show its error straight away)
    setErrors((e) => ({ ...e, [name]: validateOne(name, value, next) }));
  }

  const field = (name) => ({
    name,
    value: values[name],
    error: touched[name] || errors[name] ? errors[name] : "",
    onChange: (event) => {
      const target = event && event.target ? event.target : null;
      setValue(name, target ? target.value : event);
    },
    onBlur: () => {
      setTouched((t) => ({ ...t, [name]: true }));
      setErrors((e) => ({ ...e, [name]: validateOne(name, values[name], values) }));
    },
  });

  /** Validate only some fields (used by multi-step forms). Returns true when all are valid. */
  function validateFields(names) {
    const found = {};
    names.forEach((n) => {
      const message = validateOne(n, values[n], values);
      if (message) found[n] = message;
    });
    setErrors((e) => {
      const next = { ...e };
      names.forEach((n) => {
        next[n] = found[n] || "";
      });
      return next;
    });
    setTouched((t) => names.reduce((acc, n) => ({ ...acc, [n]: true }), { ...t }));
    return Object.keys(found).length === 0;
  }

  function handleSubmit(onValid, onInvalid) {
    return (event) => {
      if (event && event.preventDefault) event.preventDefault();
      const found = validateAll(values);
      setErrors(found);
      setTouched(Object.keys(rules).reduce((acc, k) => ({ ...acc, [k]: true }), {}));
      if (Object.keys(found).length === 0) onValid(values);
      else if (onInvalid) onInvalid(found);
    };
  }

  return { values, errors, setValue, setValues, field, handleSubmit, validateAll, validateFields };
}

/* ============================================================
   useLocalStorage
   ============================================================ */

/** useState that mirrors its value into localStorage (safe if storage is blocked). */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? initialValue : JSON.parse(raw);
    } catch {
      return initialValue;
    }
  });

  const set = useCallback(
    (next) => {
      setValue((prev) => {
        const resolved = typeof next === "function" ? next(prev) : next;
        try {
          if (resolved === undefined) window.localStorage.removeItem(key);
          else window.localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          /* ignore quota / privacy-mode errors */
        }
        return resolved;
      });
    },
    [key]
  );

  return [value, set];
}

/* ============================================================
   usePagination
   ============================================================ */

/** Client-side pagination. The page resets to 1 whenever `resetKey` changes. */
export function usePagination(items, pageSize = 5, resetKey = "") {
  const [state, setState] = useState({ page: 1, key: resetKey });
  const page = state.key === resetKey ? state.page : 1;

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const pageItems = useMemo(
    () => items.slice((safePage - 1) * pageSize, safePage * pageSize),
    [items, safePage, pageSize]
  );

  function setPage(next) {
    const clamped = Math.min(Math.max(1, next), totalPages);
    setState({ page: clamped, key: resetKey });
  }

  return { page: safePage, totalPages, pageItems, setPage, total: items.length };
}
