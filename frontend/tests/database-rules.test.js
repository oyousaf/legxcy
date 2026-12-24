import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeEach, expect, test } from "vitest";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const migrations = readdirSync(new URL("../../supabase/migrations/", import.meta.url)).sort();

const ADMIN = "00000000-0000-4000-8000-00000000000a";
const ANN = "00000000-0000-4000-8000-00000000000b";
const BOB = "00000000-0000-4000-8000-00000000000c";
const NEW = "00000000-0000-4000-8000-00000000000d";

let db;
// Runs SQL the way a visitor's browser would: as that person, under the rules.
const as = async (user, sql) => {
  await db.exec(`select set_config('request.user', '${user ?? ""}', false); set role ${user ? "authenticated" : "anon"};`);
  try {
    return await db.query(sql);
  } finally {
    await db.exec("reset role");
  }
};
const roleOf = async (id) => (await db.query(`select role from profiles where id = '${id}'`)).rows[0]?.role;

beforeEach(async () => {
  db = new PGlite();
  await db.exec(read("./helpers/schema.sql"));
  await db.exec(`
    insert into auth.users values ('${ADMIN}'), ('${ANN}'), ('${BOB}'), ('${NEW}');
    insert into profiles (id, name, role, email) values
      ('${ADMIN}', 'Admin', 'admin', 'admin@example.com'), ('${ANN}', 'Ann', 'customer', 'ann@example.com'), ('${BOB}', 'Bob', 'customer', 'bob@example.com');
    insert into coupons values ('1', 'ANN10', 10, '${ANN}'), ('2', 'BOB10', 10, '${BOB}'), ('3', 'FREE10', 10, '');
  `);
  for (const file of migrations) await db.exec(read(`../../supabase/migrations/${file}`));
});

test("a new customer can sign up, and is only ever a customer", async () => {
  await as(NEW, `insert into profiles (id, name, email) values ('${NEW}', 'New', 'new@example.com')`);
  expect(await roleOf(NEW)).toBe("customer");
});

test("nobody can sign up as an admin", async () => {
  await expect(as(NEW, `insert into profiles (id, role) values ('${NEW}', 'admin')`)).rejects.toThrow(/permission denied/);
});

test("nobody can create a profile for someone else", async () => {
  await expect(as(ANN, `insert into profiles (id, name) values ('${NEW}', 'Fake')`)).rejects.toThrow(/row-level security/);
});

test("a customer can edit their own name but not their role", async () => {
  await as(ANN, `update profiles set name = 'Annie' where id = '${ANN}'`);
  expect((await as(ANN, "select name from profiles")).rows).toEqual([{ name: "Annie" }]);
  await expect(as(ANN, `update profiles set role = 'admin' where id = '${ANN}'`)).rejects.toThrow(/permission denied/);
  expect(await roleOf(ANN)).toBe("customer");
});

test("a customer can't edit anyone else", async () => {
  expect((await as(ANN, `update profiles set name = 'Hacked' where id = '${BOB}'`)).affectedRows).toBe(0);
});

test("customers see only themselves, visitors see nobody, the admin sees everyone", async () => {
  const count = async (user) => (await as(user, "select id from profiles")).rows.length;
  expect([await count(ANN), await count(null), await count(ADMIN)]).toEqual([1, 0, 3]);
});

test("customers see only the voucher they hold", async () => {
  expect((await as(ANN, "select code from coupons")).rows).toEqual([{ code: "ANN10" }]);
});

test("customers can't make, change or delete vouchers", async () => {
  await expect(as(ANN, `insert into coupons values ('9', 'ALL', 100, '${ANN}')`)).rejects.toThrow(/row-level security/);
  expect((await as(ANN, `update coupons set "discountPercentage" = 100`)).affectedRows).toBe(0);
  expect((await as(ANN, "delete from coupons")).affectedRows).toBe(0);
});

test("the admin can manage vouchers", async () => {
  await as(ADMIN, "insert into coupons values ('9', 'NEW20', 20, '')");
  expect((await as(ADMIN, "select code from coupons")).rows).toHaveLength(4);
});
