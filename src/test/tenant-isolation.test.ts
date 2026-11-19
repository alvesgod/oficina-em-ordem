// Opt-in integration test. Credentials stay in /tmp, never in the repository.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const enabled = process.env['RUN_TENANT_TESTS'] === "1";
describe.skipIf(!enabled)("Real database tenant isolation", () => {
  it("gives each signup exactly one owner and a server-calculated 15-day trial", async () => {
    const accounts = JSON.parse(readFileSync("/tmp/browser/auth-check/accounts.json", "utf8"));
    for (const account of accounts) {
      const headers = { apikey: process.env['SUPABASE_PUBLISHABLE_KEY'] ?? "", Authorization: `Bearer ${account.session.access_token}` };
      const base = process.env['SUPABASE_URL'];
      const members = await (await fetch(`${base}/rest/v1/organization_members?select=*`, { headers })).json();
      expect(members).toHaveLength(1);
      expect(members[0].role).toBe("owner");
      expect(members[0].user_id).toBe(account.id);
      const trials = await (await fetch(`${base}/rest/v1/subscriptions?select=*`, { headers })).json();
      expect(trials).toHaveLength(1);
      expect(Date.parse(trials[0].trial_end) - Date.parse(trials[0].trial_start)).toBe(15 * 24 * 60 * 60 * 1000);
    }
  });

  it("prevents reads, writes, role escalation and cross-tenant foreign keys", async () => {
    const accounts = JSON.parse(readFileSync("/tmp/browser/auth-check/accounts.json", "utf8"));
    const base = process.env['SUPABASE_URL'];
    for (let i = 0; i < 2; i++) {
      const own = accounts[i], other = accounts[1-i];
      const headers = { apikey: process.env['SUPABASE_PUBLISHABLE_KEY'] ?? "", Authorization: `Bearer ${own.session.access_token}`, "Content-Type": "application/json", Prefer: "return=representation" };
      const request = (table: string, method = "GET", data?: unknown) => fetch(`${base}/rest/v1/${table}`, { headers, method, body: data === undefined ? null : JSON.stringify(data) });
      const organizations = await (await request("organizations?select=id")).json();
      expect(organizations.map((row: { id: string }) => row.id)).toEqual([own.organization_id]);
      const cross = await request("customers", "POST", { organization_id: other.organization_id, name: "Forbidden" });
      expect(cross.ok).toBe(false);
      const created = await request("customers", "POST", { organization_id: own.organization_id, name: "Isolation test" });
      expect(created.ok).toBe(true);
      const [customer] = await created.json();
      const otherHeaders = { ...headers, Authorization: `Bearer ${other.session.access_token}` };
      const hidden = await fetch(`${base}/rest/v1/customers?id=eq.${customer.id}&select=*`, { headers: otherHeaders });
      expect(await hidden.json()).toEqual([]);
      const move = await request(`customers?id=eq.${customer.id}`, "PATCH", { organization_id: other.organization_id });
      expect(move.ok).toBe(false);
      const foreignKey = await fetch(`${base}/rest/v1/vehicles`, { headers: otherHeaders, method: "POST", body: JSON.stringify({ organization_id: other.organization_id, customer_id: customer.id, plate: "TST1A23" }) });
      expect(foreignKey.ok).toBe(false);
      const escalation = await request(`organization_members?user_id=eq.${own.id}`, "PATCH", { role: "admin" });
      expect(escalation.ok).toBe(false);
      const billing = await request("subscriptions", "POST", { organization_id: own.organization_id });
      expect(billing.ok).toBe(false);
      const webhooks = await request("webhook_events?select=*");
      expect(webhooks.ok).toBe(false);
      await request(`customers?id=eq.${customer.id}`, "DELETE");
    }
  }, 30000);
});