"use client";

import { useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { Button, Card, Field, PageHeader, Toggle, inputClass } from "@/components/admin/ui";
import type { WholesaleSettings } from "@/lib/types";

export default function AdminSettingsPage() {
  const { settings, saveSettingsAdmin, resetSampleData } = useStore();
  const [cfg, setCfg] = useState<WholesaleSettings>(settings.wholesale);
  const [dirty, setDirty] = useState(false);

  const patch = (p: Partial<WholesaleSettings>) => {
    setCfg((c) => ({ ...c, ...p }));
    setDirty(true);
  };
  const num = (v: string, fallback: number) => {
    const n = Math.floor(Number(v));
    return Number.isFinite(n) && n >= 0 ? n : fallback;
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Settings"
        subtitle="Rules that apply to every wholesale buyer."
        actions={
          <Button
            disabled={!dirty}
            onClick={() => {
              saveSettingsAdmin({ ...settings, wholesale: cfg });
              setDirty(false);
            }}
          >
            Save changes
          </Button>
        }
      />

      <div className="space-y-4 sm:space-y-6">
        <Card title="Wholesale access">
          <div className="divide-y divide-[#EFEFF1]">
            <Toggle
              checked={cfg.enabled}
              onChange={(v) => patch({ enabled: v })}
              label="Wholesale is on"
              description="Turn off to hide every wholesale entry point and close open sessions."
            />
            <Toggle
              checked={cfg.singleUse}
              onChange={(v) => patch({ singleUse: v })}
              label="Each code works once"
              description="After a buyer enters a code, nobody else can use it."
            />
            <Toggle
              checked={cfg.showWholesaleBadge}
              onChange={(v) => patch({ showWholesaleBadge: v })}
              label={'Show "Also available in wholesale" on retail pages'}
              description="Retail shoppers see that a product is sold wholesale, with an enquiry button. No rates are shown."
            />
          </div>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Code valid for (minutes)" hint="Time to enter a new code">
              <input inputMode="numeric" value={cfg.codeValidityMinutes} onChange={(e) => patch({ codeValidityMinutes: Math.max(1, num(e.target.value, 5)) })} className={inputClass} />
            </Field>
            <Field label="Wholesale view lasts (minutes)" hint="After a code is entered">
              <input inputMode="numeric" value={cfg.sessionMinutes} onChange={(e) => patch({ sessionMinutes: Math.max(1, num(e.target.value, 30)) })} className={inputClass} />
            </Field>
            <Field label="Minimum order (₹)" hint="Checkout stays closed below this">
              <input inputMode="numeric" value={cfg.minOrderValue} onChange={(e) => patch({ minOrderValue: num(e.target.value, 10000) })} className={inputClass} />
            </Field>
          </div>
        </Card>

        <Card title="Protect wholesale rates">
          <Toggle
            checked={cfg.screenshotProtection}
            onChange={(v) => patch({ screenshotProtection: v })}
            label="Protected view for wholesale buyers"
            description="Adds the buyer's name and code as a watermark, blanks the screen on screenshot shortcuts and when the window loses focus, and blocks printing, text selection and right-click. It deters casual sharing. It cannot stop a phone camera or a screen recording."
          />
        </Card>

        <Card title="Enquiry contacts">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="WhatsApp number" hint="With country code, for example 918650045778">
              <input value={cfg.enquiryWhatsapp} onChange={(e) => patch({ enquiryWhatsapp: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Call number">
              <input value={cfg.enquiryPhone} onChange={(e) => patch({ enquiryPhone: e.target.value })} className={inputClass} />
            </Field>
          </div>
        </Card>

        <Card title="Demo data">
          <p className="text-sm text-[#555555]">
            Everything in this demo is stored in this browser. Reset to bring back the sample
            products, orders and codes.
          </p>
          <Button
            variant="danger"
            className="mt-3"
            onClick={() => {
              if (window.confirm("Reset all demo data?")) resetSampleData();
            }}
          >
            Reset demo data
          </Button>
        </Card>
      </div>
    </div>
  );
}
