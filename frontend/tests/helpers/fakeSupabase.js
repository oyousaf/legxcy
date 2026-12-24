// Just enough of supabase-js's query builder, over plain arrays, to run the
// checkout function's real code without a network.
const first = ({ data, error }) => ({ data: data?.[0] ?? null, error });

export function fakeSupabase(tables) {
  const from = (table) => {
    const filters = [];
    let action = "select";
    let values;
    const unique = { orders: "stripeSessionId" }[table];

    const run = () => {
      const rows = (tables[table] ??= []);
      if (action === "insert") {
        if (unique && rows.some((r) => r[unique] === values[unique])) return { data: null, error: { code: "23505" } };
        const row = { id: `${table}-${rows.length + 1}`, ...values };
        rows.push(row);
        return { data: [row], error: null };
      }
      const matched = rows.filter((r) => filters.every((test) => test(r)));
      if (action === "update") matched.forEach((r) => Object.assign(r, values));
      if (action === "delete") tables[table] = rows.filter((r) => !matched.includes(r));
      return { data: matched, error: null };
    };

    const query = {
      select: () => query,
      order: () => query,
      update: (v) => ((action = "update"), (values = v), query),
      insert: (v) => ((action = "insert"), (values = v), query),
      delete: () => ((action = "delete"), query),
      eq: (key, value) => (filters.push((r) => r[key] === value), query),
      neq: (key, value) => (filters.push((r) => r[key] !== value), query),
      in: (key, list) => (filters.push((r) => list.includes(r[key])), query),
      maybeSingle: async () => first(run()),
      single: async () => first(run()),
      then: (resolve, reject) => Promise.resolve(run()).then(resolve, reject),
    };
    return query;
  };
  return { from };
}

// Calls an Express handler and returns what it sent back.
export async function call(handler, req) {
  const res = {
    statusCode: 200,
    headers: {},
    status(code) { this.statusCode = code; return this; },
    set(key, value) { this.headers[key] = value; return this; },
    json(body) { this.body = body; return this; },
    send(body) { this.body = body; return this; },
  };
  await handler(req, res);
  return res;
}
