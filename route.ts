import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { getAdminClient } from "@/lib/supabase";
import { requireAdmin } from "@/lib/session";

export const runtime = "nodejs";
export const maxDuration = 60;

type ExportScope =
  | "all" | "batsmen" | "bowlers" | "allrounders" | "wicketkeepers"
  | "auction" | "csv";

interface PlayerRow {
  registration_id: string;
  first_name: string;
  last_name: string;
  age: number;
  role: string;
  mobile: string;
  photo_path: string | null;
  fee_agreed: boolean;
  guardian_name: string | null;
  guardian_mobile: string | null;
  registration_status: string;
  auction_status: string;
  purchasing_team: string | null;
  fee_status: string;
  sold_amount: number | null;
  created_at: string;
}

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function baseHeaders(): string[] {
  return [
    "Registration ID", "Player Name", "Player Surname", "Age", "Player Role",
    "Mobile Number", "Image Reference", "Auction Fee Agreement",
    "Guardian Name", "Guardian Mobile",
    "Registration Date", "Registration Status", "Auction Status",
    "Purchasing Team", "₹100 Fee Payment Status", "Sold Amount (₹)",
  ];
}

function rowValues(p: PlayerRow, supabaseUrl: string): (string | number)[] {
  const imageRef = p.photo_path
    ? `${supabaseUrl}/storage/v1/object/sign/player-photos/${p.photo_path} (admin-only, via dashboard)`
    : "No photo uploaded";
  return [
    p.registration_id,
    p.first_name,
    p.last_name,
    p.age,
    p.role,
    p.mobile,
    imageRef,
    p.fee_agreed ? "AGREED" : "NOT AGREED",
    p.guardian_name ?? "-",
    p.guardian_mobile ?? "-",
    fmtDate(p.created_at),
    p.registration_status,
    p.auction_status,
    p.purchasing_team ?? "-",
    p.fee_status,
    p.sold_amount ?? "-",
  ];
}

/** GET /api/admin/export?scope=all|batsmen|bowlers|allrounders|wicketkeepers|auction&format=xlsx|csv */
export async function GET(req: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = getAdminClient();
  if (!admin) return NextResponse.json({ error: "Server not configured." }, { status: 503 });

  const url = new URL(req.url);
  const scope = (url.searchParams.get("scope") ?? "all") as ExportScope;
  const format = url.searchParams.get("format") ?? "xlsx";

  let query = admin.from("players").select("*").limit(5000);

  if (scope === "batsmen") query = query.eq("role", "Batsman");
  else if (scope === "bowlers") query = query.eq("role", "Bowler");
  else if (scope === "allrounders") query = query.eq("role", "All Rounder");
  else if (scope === "wicketkeepers") query = query.eq("role", "Wicket Keeper");
  else if (scope === "auction")
    query = query.or("auction_status.eq.SOLD,auction_status.eq.UNSOLD");

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const players = (data ?? []) as unknown as PlayerRow[];
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

  // ---------- CSV ----------
  if (format === "csv") {
    const escape = (v: string | number) => {
      const s = String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const lines = [baseHeaders().map(escape).join(",")];
    for (const p of players) lines.push(rowValues(p, supabaseUrl).map(escape).join(","));
    return new NextResponse("﻿" + lines.join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="DPL2-${scope}-${Date.now()}.csv"`,
      },
    });
  }

  // ---------- Excel (ExcelJS) ----------
  const wb = new ExcelJS.Workbook();
  wb.creator = "DPL Season 2 Admin";
  wb.created = new Date();

  const ws = wb.addWorksheet(scope === "auction" ? "Auction Report" : "Players", {
    views: [{ state: "frozen", ySplit: 1 }],
  });

  ws.columns = baseHeaders().map((h, i) => ({
    header: h,
    key: `c${i}`,
    width: i === 6 ? 46 : i === 1 || i === 2 ? 18 : Math.max(12, Math.min(h.length + 4, 22)),
  }));

  // Header styling — DPL gold on charcoal
  const headerRow = ws.getRow(1);
  headerRow.height = 26;
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FF1A1206" }, size: 11 };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE8B93A" } };
    cell.alignment = { vertical: "middle", horizontal: "center" };
    cell.border = {
      top: { style: "thin", color: { argb: "FF444444" } },
      left: { style: "thin", color: { argb: "FF444444" } },
      bottom: { style: "thin", color: { argb: "FF444444" } },
      right: { style: "thin", color: { argb: "FF444444" } },
    };
  });

  for (const p of players) {
    const row = ws.addRow(rowValues(p, supabaseUrl));
    row.eachCell((cell) => {
      cell.alignment = { vertical: "middle", wrapText: false };
    });
    // Highlight sold / unsold / pending-fee states
    const statusCell = row.getCell(13);
    if (p.auction_status === "SOLD") {
      statusCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFDCFCE7" } };
      statusCell.font = { bold: true, color: { argb: "FF166534" } };
    } else if (p.auction_status === "UNSOLD") {
      statusCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFEE2E2" } };
      statusCell.font = { bold: true, color: { argb: "FF991B1B" } };
    }
    const feeCell = row.getCell(15);
    if (p.fee_status === "PAID") {
      feeCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFDCFCE7" } };
    } else {
      feeCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFEF9C3" } };
    }
  }

  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: baseHeaders().length } };

  // Summary sheet for auction report
  if (scope === "auction") {
    const sum = wb.addWorksheet("Summary");
    sum.columns = [{ header: "Metric", width: 26 }, { header: "Value", width: 22 }];
    sum.getRow(1).font = { bold: true };
    const teams = new Map<string, number>();
    for (const p of players) {
      if (p.auction_status === "SOLD" && p.purchasing_team)
        teams.set(p.purchasing_team, (teams.get(p.purchasing_team) ?? 0) + 1);
    }
    sum.addRow(["Total Sold", players.filter((p) => p.auction_status === "SOLD").length]);
    sum.addRow(["Total Unsold", players.filter((p) => p.auction_status === "UNSOLD").length]);
    sum.addRow(["Fees Paid", players.filter((p) => p.fee_status === "PAID").length]);
    sum.addRow(["Fees Pending", players.filter((p) => p.fee_status === "PENDING").length]);
    sum.addRow([]);
    sum.addRow(["Team-wise purchases:", ""]);
    teams.forEach((count, team) => {
  sum.addRow([team, count]);
});
  }

  const buffer = await wb.xlsx.writeBuffer();
  const stamp = new Date().toISOString().slice(0, 10);
  const label = scope === "all" ? "All-Players" : scope === "allrounders" ? "All-Rounders" : scope === "wicketkeepers" ? "Wicket-Keepers" : scope.charAt(0).toUpperCase() + scope.slice(1);

  return new NextResponse(buffer as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="DPL2-${label}-${stamp}.xlsx"`,
    },
  });
}
