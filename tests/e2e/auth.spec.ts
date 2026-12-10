import AxeBuilder from "@axe-core/playwright";
import { unzipSync, strFromU8 } from "fflate";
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
    const files = await admin
      .from("attachments")
      .select("object_path")
      .eq("owner_id", account.id);
    if (files.error)
      throw new Error("Unable to enumerate test files for cleanup.");
    if (files.data.length) {
      const removed = await admin.storage
        .from("personal-documents")
        .remove(files.data.map((file) => file.object_path));
      if (removed.error) throw new Error("Unable to clean up test documents.");
    }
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
  const mentorPath = new URL(page.url()).pathname;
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
  await page.goto(mentorPath);
  await expect(
    page.getByRole("link", { name: "Fictional summer lab", exact: true }),
  ).toBeVisible();
});

test("connected planning tracks experience hours, projects, academics and MCAT", async ({
  page,
}) => {
  test.setTimeout(90000);
  await login(page);
  async function create(
    resource: string,
    fields: Record<string, string>,
    selects: Record<string, string> = {},
  ) {
    await page.goto(`/${resource}/new`);
    for (const [label, value] of Object.entries(fields))
      await page.getByLabel(label, { exact: false }).fill(value);
    for (const [label, value] of Object.entries(selects))
      await page.getByLabel(label, { exact: false }).selectOption(value);
    await page.getByRole("button", { name: /^Save / }).click();
    await expect(page).toHaveURL(new RegExp(`/${resource}/[0-9a-f-]+$`));
    return page.url().split("/").pop()!;
  }
  const experience = await create(
    "experiences",
    { Name: "Fictional research experience", Organization: "Fictional campus" },
    { Kind: "research", Status: "active" },
  );
  await create(
    "hours",
    { Date: "2027-01-02", Minutes: "60" },
    { Experience: experience },
  );
  const project = await create(
    "projects",
    { Name: "Fictional recovery project" },
    { Kind: "entrepreneurship" },
  );
  await create(
    "milestones",
    { Name: "Fictional prototype milestone", "Target date": "2027-01-15" },
    { Project: project },
  );
  const course = await create(
    "courses",
    {
      Name: "Fictional neuroscience course",
      Term: "Spring 2027",
      Credits: "3",
    },
    { Status: "completed" },
  );
  await create("degree-requirements", {
    Name: "Fictional elective requirement",
    "Credits required": "3",
  });
  await page
    .getByLabel("Existing course", { exact: true })
    .selectOption(course);
  await page.getByRole("button", { name: "Link course", exact: true }).click();
  await expect(
    page.getByRole("link", {
      name: "Fictional neuroscience course",
      exact: true,
    }),
  ).toBeVisible();
  const plan = await create("mcat-plans", {
    Name: "Fictional MCAT plan",
    "Goal score": "510",
    "Target exam date": "2027-04-01",
  });
  await create(
    "study-sessions",
    {
      "Topic / name": "Fictional biology review",
      "Study date": "2027-01-03",
      Minutes: "90",
    },
    { "MCAT plan": plan, State: "completed" },
  );
  await create("applications", {
    Name: "Fictional school application",
    "School / program": "Fictional medical school",
    "Application cycle": "2028",
  });
  await create("reminders", {
    Title: "Fictional follow-up reminder",
    "Remind on": "2026-01-01",
  });
  await page.goto("/dashboard");
  await expect(
    page.getByRole("link", {
      name: "Fictional follow-up reminder",
      exact: true,
    }),
  ).toBeVisible();
  await page.goto("/analytics");
  await expect(
    page.getByRole("heading", { name: "3 credits", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "1.5 hours", exact: true }),
  ).toBeVisible();
  await page.goto("/timeline");
  await expect(
    page.getByRole("link", {
      name: "Fictional prototype milestone",
      exact: true,
    }),
  ).toBeVisible();
  await page.goto("/calendar?month=2027-01");
  await expect(
    page.getByRole("link", {
      name: "Fictional prototype milestone",
      exact: true,
    }),
  ).toBeVisible();
  const calendar = await page.request.get("/calendar/export");
  expect(await calendar.text()).toContain(
    "SUMMARY:Fictional prototype milestone",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/experiences");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("private attachments enforce owner paths and export real document bytes", async ({
  page,
  context,
}) => {
  await login(page);
  const foreignId = crypto.randomUUID();
  const foreignPath = `${accounts[1].id}/${foreignId}.txt`;
  const uploaded = await admin.storage
    .from("personal-documents")
    .upload(foreignPath, Buffer.from("Fictional private B"), {
      contentType: "text/plain",
    });
  expect(uploaded.error).toBeNull();
  const inserted = await admin.from("attachments").insert({
    id: foreignId,
    owner_id: accounts[1].id,
    name: "Fictional B.txt",
    object_path: foreignPath,
    mime_type: "text/plain",
    size_bytes: 19,
  });
  expect(inserted.error).toBeNull();
  await page.goto("/files");
  await expect(
    page.getByRole("heading", { name: "Fictional B.txt", exact: true }),
  ).toHaveCount(0);
  await page.getByLabel("Document", { exact: true }).setInputFiles({
    name: "bad.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("not a PDF"),
  });
  await page
    .getByRole("button", { name: "Upload private file", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("contents do not match");
  await page.getByLabel("Document", { exact: true }).setInputFiles({
    name: "Fictional notes.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("Fictional private A"),
  });
  await page
    .getByLabel("Attach to", { exact: true })
    .selectOption("opportunities");
  await page
    .getByLabel("Related record", { exact: true })
    .selectOption({ label: accounts[0].opportunity });
  await page
    .getByRole("button", { name: "Upload private file", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("uploaded privately");
  const link = page.getByRole("link", {
    name: "Download Fictional notes.txt",
    exact: true,
  });
  await expect(link).toBeVisible();
  const document = await page.request.get((await link.getAttribute("href"))!);
  expect(await document.text()).toBe("Fictional private A");
  expect(document.headers()["x-content-type-options"]).toBe("nosniff");
  expect(
    (await page.request.get(`/files/${foreignId}/download`)).status(),
  ).toBe(404);
  const client = createServerClient(url, publicKey, {
    cookies: { getAll: () => [], setAll: () => {} },
  });
  const cookies = await context.cookies();
  const authenticated = createServerClient(url, publicKey, {
    cookies: { getAll: () => cookies, setAll: () => {} },
  });
  expect(
    (
      await authenticated.storage
        .from("personal-documents")
        .download(foreignPath)
    ).error,
  ).not.toBeNull();
  await authenticated.storage.from("personal-documents").remove([foreignPath]);
  expect(
    (await admin.storage.from("personal-documents").download(foreignPath))
      .error,
  ).toBeNull();
  expect(
    (
      await authenticated.storage
        .from("personal-documents")
        .upload(`${accounts[1].id}/forbidden.txt`, Buffer.from("Denied"), {
          contentType: "text/plain",
        })
    ).error,
  ).not.toBeNull();
  expect(
    (await client.storage.from("personal-documents").download(foreignPath))
      .error,
  ).not.toBeNull();
  const zip = await page.request.get("/backup/download");
  expect(zip.status()).toBe(200);
  const entries = unzipSync(await zip.body());
  expect(JSON.parse(strFromU8(entries["records.json"])).version).toBe(2);
  const manifest = JSON.parse(strFromU8(entries["file-manifest.json"]));
  expect(manifest).toHaveLength(1);
  expect(strFromU8(entries[`files/${manifest[0].id}`])).toBe(
    "Fictional private A",
  );
  const card = page.getByRole("article").filter({
    has: page.getByRole("heading", {
      name: "Fictional notes.txt",
      exact: true,
    }),
  });
  await card.getByText("Remove file", { exact: true }).click();
  await card
    .getByLabel("Permanently delete this file", { exact: true })
    .check();
  await card.getByRole("button", { name: "Delete file", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Fictional notes.txt", exact: true }),
  ).toHaveCount(0);
});

test("record export restores an entire linked workspace after source recovery", async ({
  page,
}) => {
  async function account() {
    const email = `restore-${randomBytes(6).toString("hex")}@example.test`;
    const password = randomBytes(24).toString("base64url");
    const created = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    expect(created.error).toBeNull();
    const result = {
      id: created.data.user!.id,
      email,
      password,
      opportunity: "",
    };
    accounts.push(result);
    return result;
  }
  async function signInAs(user: { email: string; password: string }) {
    await page.goto("/login");
    await page.getByLabel("Email", { exact: true }).fill(user.email);
    await page.getByLabel("Password", { exact: true }).fill(user.password);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
  }
  const source = await account();
  const opportunity = await admin
    .from("opportunities")
    .insert({ owner_id: source.id, name: "Fictional recovery opportunity" })
    .select("id")
    .single();
  const task = await admin
    .from("tasks")
    .insert({ owner_id: source.id, title: "Fictional recovery task" })
    .select("id")
    .single();
  const contact = await admin
    .from("contacts")
    .insert({ owner_id: source.id, name: "Fictional recovery contact" })
    .select("id")
    .single();
  expect(opportunity.error).toBeNull();
  expect(task.error).toBeNull();
  expect(contact.error).toBeNull();
  expect(
    (
      await admin.from("opportunity_tasks").insert({
        owner_id: source.id,
        opportunity_id: opportunity.data!.id,
        task_id: task.data!.id,
      })
    ).error,
  ).toBeNull();
  await signInAs(source);
  const exported = await page.request.get("/export");
  expect(exported.status()).toBe(200);
  const payload = await exported.json();
  expect(payload.tables.opportunities).toHaveLength(1);
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  // Simulate loss/recovery of this test-only account; no real records are involved.
  expect((await admin.auth.admin.deleteUser(source.id)).error).toBeNull();
  accounts.splice(accounts.indexOf(source), 1);
  const target = await account();
  await signInAs(target);
  await page.goto("/backup");
  const file = {
    name: "records.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(payload)),
  };
  await page
    .getByLabel("Records JSON export", { exact: true })
    .setInputFiles(file);
  await page
    .getByLabel(
      "I understand this imports records only into an empty workspace.",
      { exact: true },
    )
    .check();
  await page
    .getByRole("button", { name: "Restore records", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Restored 4 records");
  const restored = await admin
    .from("opportunity_tasks")
    .select("owner_id,opportunity_id,task_id")
    .eq("owner_id", target.id);
  expect(restored.data).toEqual([
    {
      owner_id: target.id,
      opportunity_id: opportunity.data!.id,
      task_id: task.data!.id,
    },
  ]);
  await page
    .getByLabel("Records JSON export", { exact: true })
    .setInputFiles(file);
  await page
    .getByLabel(
      "I understand this imports records only into an empty workspace.",
      { exact: true },
    )
    .check();
  await page
    .getByRole("button", { name: "Restore records", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Restore failed");
});

test("stored-session expiry is refreshed before protected rendering", async ({
  page,
  context,
}) => {
  await login(page);
  function readSession(cookies: Awaited<ReturnType<typeof context.cookies>>) {
    const first = cookies.find((cookie) =>
      /^sb-.*-auth-token(?:\.\d+)?$/.test(cookie.name),
    );
    if (!first) throw new Error("Missing auth cookie.");
    const name = first.name.replace(/\.\d+$/, " ").trim();
    const base = cookies.find((cookie) => cookie.name === name);
    const value =
      base?.value ??
      cookies
        .filter((cookie) => cookie.name.startsWith(name + "."))
        .sort(
          (a, b) =>
            Number(a.name.split(".").pop()) - Number(b.name.split(".").pop()),
        )
        .map((cookie) => cookie.value)
        .join("");
    if (!value.startsWith("base64-"))
      throw new Error("Unexpected SSR cookie encoding.");
    return {
      name,
      first,
      session: JSON.parse(Buffer.from(value.slice(7), "base64url").toString()),
    };
  }
  const before = readSession(await context.cookies());
  const oldRefresh = before.session.refresh_token;
  before.session.expires_at = 1;
  const value =
    "base64-" +
    Buffer.from(JSON.stringify(before.session)).toString("base64url");
  await context.clearCookies({ name: /^sb-.*-auth-token(?:\.\d+)?$/ });
  const chunks = value.match(/.{1,3000}/g)!;
  await context.addCookies(
    chunks.map((chunk, index) => ({
      ...before.first,
      name: chunks.length === 1 ? before.name : `${before.name}.${index}`,
      value: chunk,
    })),
  );
  await page.goto("/dashboard");
  await expect(
    page.getByText(`Signed in as ${accounts[0].email}`),
  ).toBeVisible();
  const after = readSession(await context.cookies());
  expect(Boolean(after.session.expires_at > Date.now() / 1000)).toBe(true);
  expect(Boolean(after.session.refresh_token !== oldRefresh)).toBe(true);
});

test("forged session cookies do not grant private access", async ({
  page,
  context,
}) => {
  await login(page);
  const cookie = (await context.cookies()).find((item) =>
    /^sb-.*-auth-token(?:\.\d+)?$/.test(item.name),
  )!;
  await context.clearCookies();
  const value =
    "base64-" +
    Buffer.from(
      JSON.stringify({
        access_token: "forged",
        refresh_token: "forged",
        expires_at: Date.now() / 1000 + 3600,
        user: { id: accounts[0].id },
      }),
    ).toString("base64url");
  await context.addCookies([
    { ...cookie, name: cookie.name.replace(/\.\d+$/, ""), value },
  ]);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByText(`Signed in as ${accounts[0].email}`)).toHaveCount(
    0,
  );
});

test("core screens pass automated accessibility checks on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/login");
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
  await login(page);
  for (const route of [
    "/dashboard",
    "/opportunities/new",
    "/files",
    "/calendar",
    "/integrations",
  ]) {
    await page.goto(route);
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze()
      ).violations,
    ).toEqual([]);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
});

test("command center groups tasks and updates their shared source records", async ({
  page,
}) => {
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const { data: tasks, error } = await admin
    .from("tasks")
    .insert([
      {
        owner_id: accounts[0].id,
        title: "Dashboard overdue fixture",
        state: "to_do",
        due_date: "2020-01-01",
      },
      {
        owner_id: accounts[0].id,
        title: "Dashboard today fixture",
        state: "to_do",
        due_date: day,
      },
      {
        owner_id: accounts[0].id,
        title: "Dashboard unscheduled fixture",
        state: "to_do",
      },
      {
        owner_id: accounts[0].id,
        title: "Dashboard waiting fixture",
        state: "waiting",
        due_date: "2020-01-01",
      },
    ])
    .select("id,title");
  expect(error).toBeNull();
  await login(page);
  for (const [section, title] of [
    ["Overdue", "Dashboard overdue fixture"],
    ["Today", "Dashboard today fixture"],
    ["Unscheduled", "Dashboard unscheduled fixture"],
    ["Waiting", "Dashboard waiting fixture"],
  ]) {
    await expect(
      page
        .getByRole("region", { name: section, exact: true })
        .getByRole("link", { name: title, exact: true }),
    ).toBeVisible();
  }
  const waiting = page.getByRole("region", { name: "Waiting", exact: true });
  await expect(
    waiting.getByText("Follow-up overdue", { exact: false }),
  ).toBeVisible();
  const row = page
    .getByRole("listitem")
    .filter({
      has: page.getByRole("link", {
        name: "Dashboard today fixture",
        exact: true,
      }),
    });
  await row.getByText("Reschedule", { exact: false }).click();
  await row.getByLabel("Due date", { exact: true }).fill("2090-01-01");
  await row.getByRole("button", { name: "Save date" }).click();
  await expect(
    page
      .getByRole("region", { name: "Today", exact: true })
      .getByText("Dashboard today fixture"),
  ).toHaveCount(0);
  const changed = await admin
    .from("tasks")
    .select("due_date,state,completed_at")
    .eq("id", tasks![1].id)
    .single();
  expect(changed.data).toMatchObject({
    due_date: "2090-01-01",
    state: "to_do",
    completed_at: null,
  });
  await page.goto("/calendar?month=2090-01");
  await expect(
    page.getByRole("link", { name: "Dashboard today fixture", exact: true }),
  ).toBeVisible();
  await page.goto("/dashboard");
  await page
    .getByRole("button", {
      name: "Complete Dashboard overdue fixture",
      exact: true,
    })
    .click();
  await expect(
    page
      .getByRole("region", { name: "Overdue", exact: true })
      .getByText("Dashboard overdue fixture"),
  ).toHaveCount(0);
  const completed = await admin
    .from("tasks")
    .select("state,completed_at")
    .eq("id", tasks![0].id)
    .single();
  expect(completed.data?.state).toBe("done");
  expect(completed.data?.completed_at).toBeTruthy();
  await page.getByRole("link", { name: "View all unscheduled tasks" }).click();
  await expect(page).toHaveURL(/bucket=unscheduled/);
  await expect(
    page.getByRole("link", {
      name: "Dashboard unscheduled fixture",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Dashboard waiting fixture", exact: true }),
  ).toHaveCount(0);
});

test("dashboard mutations reject stale versions, another owner's ID, and signed-out replay", async ({
  page,
}) => {
  const { data: task, error } = await admin
    .from("tasks")
    .insert({
      owner_id: accounts[0].id,
      title: "Dashboard protected fixture",
      due_date: "2000-01-01",
    })
    .select("*")
    .single();
  expect(error).toBeNull();
  const { data: other, error: otherError } = await admin
    .from("tasks")
    .insert({
      owner_id: accounts[1].id,
      title: "Other private task",
      due_date: "2000-01-01",
    })
    .select("*")
    .single();
  expect(otherError).toBeNull();
  await login(page);
  await admin
    .from("tasks")
    .update({ title: "Updated elsewhere" })
    .eq("id", task!.id)
    .throwOnError();
  await page
    .getByRole("button", {
      name: "Complete Dashboard protected fixture",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "Could not update this task" }),
  ).toBeVisible();
  expect(
    (await admin.from("tasks").select("state").eq("id", task!.id).single()).data
      ?.state,
  ).toBe("to_do");
  await page.reload();
  // Tamper with the submitted ID/version, just as a direct hostile request could.
  const form = page.getByRole("form", {
    name: "Actions for Updated elsewhere",
    exact: true,
  });
  await form.locator('input[name="id"]').evaluate((element, value) => {
    (element as HTMLInputElement).value = value;
  }, other!.id);
  await form.locator('input[name="version"]').evaluate((element, value) => {
    (element as HTMLInputElement).value = value;
  }, other!.updated_at);
  const requestPromise = page.waitForRequest(
    (request) =>
      request.method() === "POST" && !!request.headers()["next-action"],
  );
  await form
    .getByRole("button", { name: "Complete Updated elsewhere", exact: true })
    .click();
  const request = await requestPromise;
  await expect(
    page.getByRole("status").filter({ hasText: "Could not update this task" }),
  ).toBeVisible();
  expect(
    (await admin.from("tasks").select("state").eq("id", other!.id).single())
      .data?.state,
  ).toBe("to_do");
  const headers = await request.allHeaders();
  delete headers.cookie;
  delete headers["content-length"];
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  const response = await page.request.post(request.url(), {
    headers,
    data: request.postData()!,
    maxRedirects: 0,
  });
  expect(
    response.headers()["x-action-redirect"] ??
      response.headers().location ??
      "",
  ).toContain("/login");
  expect(
    (await admin.from("tasks").select("state").eq("id", other!.id).single())
      .data?.state,
  ).toBe("to_do");
});
