import { test, expect, type Page } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";

// Only this test setup uses an admin key, read in memory from the LOCAL CLI.
// It is never stored in app configuration, browser code, or test artifacts.
let admin: SupabaseClient;
let url: string;
let publicKey: string;
const accounts: {
  id: string;
  email: string;
  password: string;
  opportunity: string;
}[] = [];

test.beforeAll(async () => {
  const status = JSON.parse(
    execFileSync("node_modules/.bin/supabase", ["status", "--output", "json"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }),
  );
  url = status.API_URL;
  publicKey = status.PUBLISHABLE_KEY;
  if (
    new URL(url).hostname !== "127.0.0.1" ||
    new URL(url).port !== "54321" ||
    process.env.NEXT_PUBLIC_SUPABASE_URL !== url ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY !== publicKey
  ) {
    throw new Error(
      "Auth tests require the matching disposable local Supabase project.",
    );
  }
  admin = createClient(url, status.SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  for (const label of ["owner", "other"]) {
    const email = `auth-${label}-${randomBytes(6).toString("hex")}@example.test`;
    const password = randomBytes(24).toString("base64url");
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (error || !data.user)
      throw new Error("Unable to create local auth fixture.");
    const account = {
      id: data.user.id,
      email,
      password,
      opportunity: `Fictional ${label} opportunity`,
    };
    accounts.push(account);
    const { error: insertError } = await admin
      .from("opportunities")
      .insert({ owner_id: account.id, name: account.opportunity });
    if (insertError)
      throw new Error("Unable to create local opportunity fixture.");
  }
});

test.afterAll(async () => {
  for (const account of accounts) {
    const { error } = await admin.auth.admin.deleteUser(account.id);
    if (error) throw new Error("Failed to remove a local auth fixture.");
  }
});

async function login(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill(accounts[0].email);
  await page.getByLabel("Password", { exact: true }).fill(accounts[0].password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

test("signed-out private routes redirect without exposing records", async ({
  page,
}) => {
  for (const route of [
    "/dashboard",
    "/opportunities",
    "/opportunities/new",
    "/opportunities/known-id/edit",
  ]) {
    await page.goto(route);
    await expect(page).toHaveURL(/\/login$/);
    await expect(
      page.getByRole("heading", { name: "Welcome back." }),
    ).toBeVisible();
    await expect(page.getByText(accounts[0].opportunity)).toHaveCount(0);
  }
});

test("invalid credentials fail with a generic error", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill(accounts[0].email);
  await page
    .getByLabel("Password", { exact: true })
    .fill("incorrect-test-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Unable to sign in");
  await expect(page).toHaveURL(/\/login$/);
});

test("sign-in persists through reload and a new browser tab", async ({
  page,
  context,
}) => {
  await login(page);
  await expect(
    page.getByText(`Signed in as ${accounts[0].email}`),
  ).toBeVisible();
  await page.reload();
  await expect(page).toHaveURL(/\/dashboard$/);
  const tab = await context.newPage();
  await tab.goto("/dashboard");
  await expect(
    tab.getByText(`Signed in as ${accounts[0].email}`),
  ).toBeVisible();
  await page.goto("/login");
  await expect(page).toHaveURL(/\/dashboard$/);
});

test("application query returns only owned rows and a private response", async ({
  page,
}) => {
  await login(page);
  const response = await page.goto("/opportunities");
  expect(response?.headers()["cache-control"]).toContain("private");
  await expect(
    page.getByText(accounts[0].opportunity, { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText(accounts[1].opportunity, { exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByText("Cedar Neural Recovery Lab", { exact: true }),
  ).toHaveCount(0);
});

test("real session JWT identifies its owner to database RLS", async ({
  page,
  context,
}) => {
  await login(page);
  const cookies = await context.cookies();
  const client = createServerClient(url, publicKey, {
    cookies: { getAll: () => cookies, setAll: () => {} },
  });
  const {
    data: { user },
    error,
  } = await client.auth.getUser();
  expect(error).toBeNull();
  expect(user?.id).toBe(accounts[0].id);
  const own = await client.from("opportunities").select("owner_id,name");
  expect(own.error).toBeNull();
  expect(own.data).toEqual([
    { owner_id: accounts[0].id, name: accounts[0].opportunity },
  ]);
  const foreign = await client
    .from("opportunities")
    .select("id")
    .eq("owner_id", accounts[1].id);
  expect(foreign.error).toBeNull();
  expect(foreign.data).toEqual([]);
});

test("sign-out removes access, including direct navigation and reload", async ({
  page,
}) => {
  await login(page);
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/);
  await page.reload();
  await expect(page).toHaveURL(/\/login$/);
});

test("public signup remains disabled", async () => {
  const client = createClient(url, publicKey, {
    auth: { persistSession: false },
  });
  const { data, error } = await client.auth.signUp({
    email: `blocked-${randomBytes(6).toString("hex")}@example.test`,
    password: randomBytes(24).toString("hex"),
  });
  expect(error?.code).toBe("signup_disabled");
  expect(data.user).toBeNull();
});

test("opportunity workflow creates, links, edits, filters and archives records", async ({
  page,
}) => {
  await login(page);
  await page.goto("/tasks/new");
  await page.getByLabel("Title", { exact: false }).fill("Prepare fictional CV");
  await page.getByRole("button", { name: "Save task", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Prepare fictional CV" }),
  ).toBeVisible();
  await page.goto("/contacts/new");
  await page.getByLabel("Name", { exact: false }).fill("Fictional mentor");
  await page.getByRole("button", { name: "Save contact", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Fictional mentor" }),
  ).toBeVisible();
  await page.goto("/opportunities/new");
  await page.getByLabel("Name", { exact: false }).fill("Fictional summer lab");
  await page.getByLabel("Category", { exact: false }).selectOption("research");
  await page
    .getByRole("button", { name: "Save opportunity", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Fictional summer lab" }),
  ).toBeVisible();
  await page
    .getByLabel("Existing task", { exact: true })
    .selectOption({ label: "Prepare fictional CV" });
  await page.getByRole("button", { name: "Link task", exact: true }).click();
  await expect(
    page.getByRole("link", { name: "Prepare fictional CV", exact: true }),
  ).toBeVisible();
  await page
    .getByLabel("Existing contact", { exact: true })
    .selectOption({ label: "Fictional mentor" });
  await page.getByRole("button", { name: "Link contact", exact: true }).click();
  await expect(
    page.getByRole("link", { name: "Fictional mentor", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Edit opportunity", exact: true })
    .click();
  await page.getByLabel("Status", { exact: false }).selectOption("active");
  await page
    .getByRole("button", { name: "Save opportunity", exact: true })
    .click();
  await expect(page.getByText("Active", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Archive opportunity", exact: true })
    .click();
  await expect(
    page.getByRole("link", { name: "Fictional summer lab", exact: true }),
  ).toHaveCount(0);
  await page.getByLabel("View", { exact: true }).selectOption("yes");
  await page
    .getByRole("button", { name: "Apply filters", exact: true })
    .click();
  await page
    .getByRole("link", { name: "Fictional summer lab", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Restore opportunity", exact: true })
    .click();
  await expect(
    page.getByRole("link", { name: "Fictional summer lab", exact: true }),
  ).toBeVisible();
  const response = await page.request.get("/export");
  expect(response.status()).toBe(200);
  const backup = await response.json();
  expect(
    backup.tables.opportunities.every(
      (item: { owner_id: string }) => item.owner_id === accounts[0].id,
    ),
  ).toBe(true);
});
