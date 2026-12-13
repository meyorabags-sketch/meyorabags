"use client";

import { Copy, KeyRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/components/StoreProvider";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  PageHeader,
  inputClass,
  tableCell,
  tableHead,
  useNow,
} from "@/components/admin/ui";
import { formatOrderDateTime } from "@/lib/format";
import { codeStatus, formatCode, formatCountdown, waLink } from "@/lib/wholesale";
import type { AccessCode } from "@/lib/types";

const STATUS_TONE = { ACTIVE: "green", USED: "neutral", EXPIRED: "amber", REVOKED: "red" } as const;

export default function WholesaleCodesPage() {
  const { accessCodes, generateAccessCode, revokeAccessCode, settings, showToast } = useStore();
  const now = useNow(1000);
  const cfg = settings.wholesale;

  const [buyer, setBuyer] = useState("");
  const [phone, setPhone] = useState("");
  const [latestId, setLatestId] = useState<string | null>(null);

  const latest = accessCodes.find((c) => c.id === latestId) ?? null;
  const latestStatus = latest ? codeStatus(latest, now) : null;

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const rec = generateAccessCode({ buyerName: buyer, buyerPhone: phone });
    setLatestId(rec.id);
    setBuyer("");
    setPhone("");
  };

  const copy = async (c: AccessCode) => {
    try {
      await navigator.clipboard.writeText(formatCode(c.code));
      showToast("Code copied");
    } catch {
      showToast("Select the code and copy it");
    }
  };

  const message = (c: AccessCode) =>
    `Hi ${c.buyerName.split(",")[0]}, your Meyora Bags wholesale access code is ${formatCode(
      c.code
    )}. It works once and expires in ${cfg.codeValidityMinutes} minutes. Open the website, tap Wholesale and enter it.`;

  return (
    <div className="max-w-6xl">
      <PageHeader
        title="Wholesale access codes"
        subtitle="Give a buyer a one-time code to open wholesale rates on the website. Codes are short-lived and work once, so a forwarded screenshot or message stops being useful."
        actions={
          <Link href="/" target="_blank">
            <Button variant="outline">Open store to test</Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-6">
        <Card title="Generate a code" className="lg:col-span-2">
          <form onSubmit={handleGenerate} className="space-y-4">
            <Field label="Buyer or shop name" hint="Shown on the watermark and on their orders">
              <input
                value={buyer}
                onChange={(e) => setBuyer(e.target.value)}
                placeholder="Sharma Traders, Delhi"
                className={inputClass}
              />
            </Field>
            <Field label="Phone (optional)">
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                inputMode="tel"
                placeholder="98xxxxxxxx"
                className={inputClass}
              />
            </Field>
            <Button type="submit" className="w-full">
              <KeyRound className="w-4 h-4" />
              Generate code
            </Button>
            <p className="text-xs text-[#666666] leading-relaxed">
              Valid for {cfg.codeValidityMinutes} minutes. {cfg.singleUse ? "Works once." : "Can be reused until it expires."}{" "}
              Wholesale prices stay open for {cfg.sessionMinutes} minutes after it is entered.{" "}
              <Link href="/admin/settings" className="underline underline-offset-2">Change rules</Link>
            </p>
          </form>
        </Card>

        <Card title="Latest code" className="lg:col-span-3">
          {!latest ? (
            <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-center text-sm text-[#888888]">
              <KeyRound className="w-8 h-8 mb-2 text-[#C4C4CA]" />
              Generate a code and it appears here, ready to send.
            </div>
          ) : (
            <div>
              <p className="text-xs text-[#666666]">For {latest.buyerName}</p>
              <p className="mt-2 text-5xl sm:text-6xl font-bold tracking-[0.18em] text-[#111111] tabular-nums">
                {formatCode(latest.code)}
              </p>
              <div className="mt-3 flex items-center gap-2.5 text-sm">
                <Badge tone={STATUS_TONE[latestStatus ?? "ACTIVE"]}>{latestStatus}</Badge>
                {latestStatus === "ACTIVE" && (
                  <span className="tabular-nums font-semibold">
                    expires in {formatCountdown(new Date(latest.expiresAt).getTime() - now)}
                  </span>
                )}
                {latestStatus === "USED" && <span className="text-[#555555]">Buyer entered it</span>}
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => copy(latest)}>
                  <Copy className="w-4 h-4" />
                  Copy code
                </Button>
                <a href={waLink(latest.buyerPhone || cfg.enquiryWhatsapp, message(latest))} target="_blank" rel="noopener noreferrer">
                  <Button className="bg-[#25D366] hover:bg-[#1FB85A]">Send on WhatsApp</Button>
                </a>
                {latestStatus === "ACTIVE" && (
                  <Button variant="danger" onClick={() => revokeAccessCode(latest.id)}>Revoke</Button>
                )}
              </div>
            </div>
          )}
        </Card>
      </div>

      <Card title={`All codes (${accessCodes.length})`} className="mt-4 sm:mt-6" padded={false}>
        {accessCodes.length === 0 ? (
          <EmptyState>No codes yet.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead>
                <tr>
                  <th className={tableHead}>Code</th>
                  <th className={tableHead}>Buyer</th>
                  <th className={tableHead}>Issued</th>
                  <th className={tableHead}>Status</th>
                  <th className={tableHead}>Entered at</th>
                  <th className={tableHead} />
                </tr>
              </thead>
              <tbody>
                {accessCodes.map((c) => {
                  const st = codeStatus(c, now);
                  return (
                    <tr key={c.id}>
                      <td className={`${tableCell} font-mono font-semibold tracking-wider`}>{formatCode(c.code)}</td>
                      <td className={tableCell}>
                        <p>{c.buyerName}</p>
                        {c.buyerPhone && <p className="text-xs text-[#71717A]">{c.buyerPhone}</p>}
                      </td>
                      <td className={`${tableCell} text-[#555555]`}>{formatOrderDateTime(c.createdAt)}</td>
                      <td className={tableCell}>
                        <Badge tone={STATUS_TONE[st]}>{st}</Badge>
                        {st === "ACTIVE" && (
                          <span className="ml-2 text-xs tabular-nums text-[#555555]">
                            {formatCountdown(new Date(c.expiresAt).getTime() - now)}
                          </span>
                        )}
                      </td>
                      <td className={`${tableCell} text-[#555555]`}>{c.usedAt ? formatOrderDateTime(c.usedAt) : "—"}</td>
                      <td className={`${tableCell} text-right`}>
                        {st === "ACTIVE" && (
                          <Button size="sm" variant="danger" onClick={() => revokeAccessCode(c.id)}>Revoke</Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
