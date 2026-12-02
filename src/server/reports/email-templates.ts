import { MetricComparison, ReportMetrics, ReportPeriod } from "./types";

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

export interface ReportTemplateModel {
  brandName: string;
  tagline: string;
  portalUrl: string;
  portalCtaLabel: string;
  companyLegalName: string;
  deskName: string;
  colors: {
    canvasBg: string;
    primary: string;
    primaryDark: string;
    accent: string;
    dailyHeaderGradient: string;
    weeklyHeaderGradient: string;
    monthlyHeaderGradient: string;
  };
  sections: {
    showKpiGrid: boolean;
    showSosAlertBanner: boolean;
    showChannelBreakdown: boolean;
    showChannelBars: boolean;
    showDailyBreakdown: boolean;
  };
}

export const DEFAULT_LIFESAKHI_REPORT_MODEL: ReportTemplateModel = {
  brandName: "LifeSakhi",
  tagline: "Integrated Women, Child, Elder & Family Care Intelligence",
  portalUrl: "https://apna-care.vercel.app/",
  portalCtaLabel: "Open LifeSakhi Command Portal",
  companyLegalName: "LifeSakhi Care & Mobility Support Services",
  deskName: "LifeSakhi Operations Desk",
  colors: {
    canvasBg: "#faf9f6",
    primary: "#047857",
    primaryDark: "#064e3b",
    accent: "#c2410c",
    dailyHeaderGradient: "linear-gradient(135deg, #047857 0%, #064e3b 100%)",
    weeklyHeaderGradient: "linear-gradient(135deg, #065f46 0%, #0f172a 100%)",
    monthlyHeaderGradient: "linear-gradient(135deg, #9a3412 0%, #431407 100%)",
  },
  sections: {
    showKpiGrid: true,
    showSosAlertBanner: true,
    showChannelBreakdown: true,
    showChannelBars: true,
    showDailyBreakdown: true,
  },
};

export function resolveReportTemplateModel(
  overrides?: Partial<ReportTemplateModel>
): ReportTemplateModel {
  if (!overrides) return DEFAULT_LIFESAKHI_REPORT_MODEL;
  return {
    ...DEFAULT_LIFESAKHI_REPORT_MODEL,
    ...overrides,
    colors: {
      ...DEFAULT_LIFESAKHI_REPORT_MODEL.colors,
      ...(overrides.colors || {}),
    },
    sections: {
      ...DEFAULT_LIFESAKHI_REPORT_MODEL.sections,
      ...(overrides.sections || {}),
    },
  };
}

export function generateReportEmail(
  period: ReportPeriod,
  metrics: ReportMetrics,
  isTest = false,
  customModel?: Partial<ReportTemplateModel>
): RenderedEmail {
  const model = resolveReportTemplateModel(customModel);
  const subject = generateSubject(period, isTest, model);
  const html = generateHtml(period, metrics, isTest, model);
  const text = generateText(period, metrics, isTest, model);

  return { subject, html, text };
}

function generateSubject(
  period: ReportPeriod,
  isTest: boolean,
  model: ReportTemplateModel
): string {
  const prefix = isTest ? "[TEST] " : "";
  if (period.type === "daily") {
    return `${prefix}${model.brandName} | Daily Report | ${period.key}`;
  }
  if (period.type === "weekly") {
    return `${prefix}${model.brandName} | Weekly Report | ${period.key}`;
  }
  return `${prefix}${model.brandName} | Monthly Report | ${period.key}`;
}

function generateHtml(
  period: ReportPeriod,
  m: ReportMetrics,
  isTest: boolean,
  model: ReportTemplateModel
): string {
  const typeTitle =
    period.type === "daily"
      ? "Daily Operations Intelligence"
      : period.type === "weekly"
      ? "Weekly Executive Digest"
      : "Monthly Performance Review";

  const themeGradient =
    period.type === "daily"
      ? model.colors.dailyHeaderGradient
      : period.type === "weekly"
      ? model.colors.weeklyHeaderGradient
      : model.colors.monthlyHeaderGradient;

  const leadsCompHtml = renderTrendBadge(m.comparisons?.totalLeads);
  const bookingsCompHtml = renderTrendBadge(m.comparisons?.bookings);
  const visitorsCompHtml = renderTrendBadge(m.comparisons?.visitors);

  const youtubeLeads = m.youtubeLeads ?? 0;
  const linkedinLeads = m.linkedinLeads ?? 0;
  const sosAlerts = m.sosAlerts ?? 0;
  const totalEvents = m.totalEvents ?? 0;
  const totalLeads = m.totalLeads ?? 0;
  const isEmpty = totalLeads === 0 && (m.uniqueVisitors ?? 0) === 0;

  const channelRows = [
    { label: "6-Step Verified Bookings", icon: "⭐", value: m.bookings ?? 0, color: model.colors.primary },
    { label: "Quick Callback Requests", icon: "📞", value: m.callbacks ?? 0, color: "#0f172a" },
    { label: "Caregiver / Saha Applications", icon: "👩‍⚕️", value: m.attendantApplications ?? 0, color: "#0f172a" },
    { label: "Chatbot / AI Care Conversations", icon: "💬", value: m.chatbots ?? 0, color: "#0f172a" },
    { label: "YouTube Inquiries", icon: "🎥", value: youtubeLeads, color: "#0f172a" },
    { label: "LinkedIn Leads", icon: "💼", value: linkedinLeads, color: "#0f172a" },
    { label: "Ecosystem Partners", icon: "🤝", value: m.partners ?? 0, color: "#0f172a" },
    { label: "Contact Desk Submissions", icon: "✉️", value: m.contacts ?? 0, color: "#0f172a" },
    { label: "24/7 SOS Emergency Alerts", icon: "🚨", value: sosAlerts, color: "#dc2626" },
  ];

  const maxChannelVal = Math.max(1, ...channelRows.map((c) => c.value));

  const sosBannerHtml =
    model.sections.showSosAlertBanner && sosAlerts > 0
      ? `
      <div style="margin:16px 28px 0 28px;background:#fef2f2;border:1px solid #fecaca;border-left:4px solid #dc2626;border-radius:10px;padding:12px 16px;font-size:13px;color:#991b1b;">
        <strong>SOS Attention Required:</strong> ${sosAlerts} emergency alert(s) were logged during this reporting window. Please verify command center resolution.
      </div>`
      : "";

  const kpiGridHtml = model.sections.showKpiGrid
    ? `
    <div style="padding:22px 28px 12px 28px;">
      <table width="100%" style="border-collapse:separate;border-spacing:8px;margin-bottom:4px;">
        <tr>
          <td width="25%" style="background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:14px 10px;text-align:center;">
            <div style="font-size:10px;font-weight:700;color:#9a3412;letter-spacing:0.5px;">TOTAL LEADS</div>
            <div style="font-size:24px;font-weight:800;color:${model.colors.accent};margin:4px 0;">${totalLeads}</div>
            ${leadsCompHtml}
          </td>
          <td width="25%" style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;padding:14px 10px;text-align:center;">
            <div style="font-size:10px;font-weight:700;color:#065f46;letter-spacing:0.5px;">BOOKINGS</div>
            <div style="font-size:24px;font-weight:800;color:${model.colors.primary};margin:4px 0;">${m.bookings ?? 0}</div>
            ${bookingsCompHtml}
          </td>
          <td width="25%" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 10px;text-align:center;">
            <div style="font-size:10px;font-weight:700;color:#475569;letter-spacing:0.5px;">VISITORS</div>
            <div style="font-size:24px;font-weight:800;color:#0f172a;margin:4px 0;">${m.uniqueVisitors ?? 0}</div>
            ${visitorsCompHtml}
          </td>
          <td width="25%" style="background:#fefce8;border:1px solid #fde68a;border-radius:12px;padding:14px 10px;text-align:center;">
            <div style="font-size:10px;font-weight:700;color:#854d0e;letter-spacing:0.5px;">CONVERSION</div>
            <div style="font-size:24px;font-weight:800;color:#b45309;margin:4px 0;">${m.conversionRate ?? "0.00%"}</div>
            <div style="font-size:10px;color:#a16207;">Lead / Visitor</div>
          </td>
        </tr>
      </table>
    </div>`
    : "";

  const channelBreakdownHtml = model.sections.showChannelBreakdown
    ? `
      <h3 style="margin:12px 0 10px 0;font-size:13px;color:#0f172a;text-transform:uppercase;letter-spacing:0.7px;">Channel &amp; Service Breakdown</h3>
      <table width="100%" style="border-collapse:collapse;font-size:13px;">
        ${channelRows
          .map((row) => {
            const pct = Math.round((row.value / maxChannelVal) * 100);
            const barHtml = model.sections.showChannelBars
              ? `<div style="margin-top:4px;height:4px;width:100%;background:#f1f5f9;border-radius:999px;overflow:hidden;"><div style="height:4px;width:${row.value > 0 ? Math.max(8, pct) : 0}%;background:${row.color};border-radius:999px;"></div></div>`
              : "";
            return `
        <tr style="border-bottom:1px solid #f1f5f9;">
          <td style="padding:10px 0;color:#334155;">
            <div>${row.icon} ${row.label}</div>
            ${barHtml}
          </td>
          <td style="padding:10px 0;text-align:right;font-weight:700;color:${row.color};vertical-align:top;">${row.value}</td>
        </tr>`;
          })
          .join("")}
        <tr>
          <td style="padding:10px 0;color:#475569;">📈 Total Telemetry Events Logged</td>
          <td style="padding:10px 0;text-align:right;font-weight:700;color:#64748b;">${totalEvents}</td>
        </tr>
      </table>`
    : "";

  const dailyBreakdownHtml =
    model.sections.showDailyBreakdown && m.dailyBreakdown && m.dailyBreakdown.length > 0
      ? `
      <div style="margin-top:24px;border-top:1px solid #e2e8f0;padding-top:20px;">
        <h3 style="margin:0 0 12px 0;font-size:13px;color:#0f172a;text-transform:uppercase;letter-spacing:0.7px;">Daily Activity Breakdown</h3>
        <table width="100%" style="border-collapse:collapse;font-size:12px;text-align:left;">
          <thead>
            <tr style="background:#f1f5f9;color:#475569;">
              <th style="padding:8px 10px;border-radius:4px 0 0 4px;">Date</th>
              <th style="padding:8px 10px;">Visitors</th>
              <th style="padding:8px 10px;">Bookings</th>
              <th style="padding:8px 10px;border-radius:0 4px 4px 0;">Total Leads</th>
            </tr>
          </thead>
          <tbody>
            ${m.dailyBreakdown
              .map(
                (d) => `
              <tr style="border-bottom:1px solid #f1f5f9;">
                <td style="padding:8px 10px;font-weight:600;color:#0f172a;">${d.date}</td>
                <td style="padding:8px 10px;color:#64748b;">${d.visitors}</td>
                <td style="padding:8px 10px;font-weight:600;color:${model.colors.primary};">${d.bookings}</td>
                <td style="padding:8px 10px;font-weight:600;color:${model.colors.accent};">${d.leads}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>`
      : "";

  const sourceLabel =
    m.dataSource === "google_apps_script"
      ? "Google Sheets (Live)"
      : m.dataSource === "airtable"
      ? "Airtable CRM"
      : `${model.brandName} System`;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${generateSubject(period, isTest, model)}</title>
</head>
<body style="margin:0;padding:24px;background-color:${model.colors.canvasBg};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <div style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e7e5e4;box-shadow:0 6px 24px rgba(15,23,42,0.06);">

    <!-- Header -->
    <div style="background:${themeGradient};padding:30px 28px;color:#ffffff;">
      <table width="100%" style="border-collapse:collapse;">
        <tr>
          <td>
            <div style="font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:rgba(255,255,255,0.85);margin-bottom:6px;">
              ${model.brandName} · ${period.type.toUpperCase()} INTELLIGENCE
            </div>
          </td>
          <td style="text-align:right;">
            ${
              isTest
                ? '<span style="background:#fef08a;color:#854d0e;padding:3px 10px;border-radius:12px;font-size:11px;font-weight:bold;">MANUAL TEST</span>'
                : '<span style="background:rgba(255,255,255,0.16);color:#ffffff;padding:4px 10px;border-radius:12px;font-size:11px;font-weight:600;">AUTOMATED BRIEF</span>'
            }
          </td>
        </tr>
      </table>
      <h1 style="margin:8px 0 4px 0;font-size:24px;font-weight:800;color:#ffffff;letter-spacing:-0.4px;">${typeTitle}</h1>
      <p style="margin:0;font-size:14px;color:rgba(255,255,255,0.92);">${period.label}</p>
      <p style="margin:6px 0 0 0;font-size:12px;color:rgba(255,255,255,0.75);">${model.tagline}</p>
    </div>

    <!-- Metadata Bar -->
    <div style="background:#f5f5f4;padding:11px 28px;font-size:12px;color:#57534e;border-bottom:1px solid #e7e5e4;">
      <table width="100%" style="border-collapse:collapse;">
        <tr>
          <td>Generated: <strong>${period.generatedAt}</strong></td>
          <td style="text-align:right;">Source: <strong>${sourceLabel}</strong></td>
        </tr>
      </table>
    </div>

    ${sosBannerHtml}

    ${
      isEmpty
        ? '<div style="background:#f8fafc;border-left:4px solid #94a3b8;padding:12px 28px;font-size:12px;color:#64748b;margin:14px 28px 0 28px;border-radius:6px;">No activity recorded for this reporting window.</div>'
        : ""
    }

    ${kpiGridHtml}

    <div style="padding:0 28px 26px 28px;">
      ${channelBreakdownHtml}
      ${dailyBreakdownHtml}

      <div style="margin-top:28px;text-align:center;">
        <a href="${model.portalUrl}" target="_blank" style="background:${model.colors.primary};color:#ffffff;text-decoration:none;padding:12px 28px;border-radius:8px;font-weight:700;font-size:14px;display:inline-block;letter-spacing:0.3px;">
          ${model.portalCtaLabel} &rarr;
        </a>
      </div>
    </div>

    <!-- Footer -->
    <div style="background:#f5f5f4;padding:18px 28px;border-top:1px solid #e7e5e4;font-size:12px;color:#57534e;text-align:center;">
      <p style="margin:0 0 4px 0;">Dispatched automatically by <strong>${model.brandName} Intelligence Engine</strong>.</p>
      <p style="margin:0;">${model.companyLegalName} · 24/7 Command Operations</p>
    </div>

  </div>
</body>
</html>
`.trim();
}

function renderTrendBadge(comp?: MetricComparison): string {
  if (!comp) return '<div style="font-size:10px;color:#94a3b8;">vs prior: N/A</div>';
  const isUp = comp.trend === "up";
  const isDown = comp.trend === "down";
  const color = isUp ? "#16a34a" : isDown ? "#dc2626" : "#64748b";
  const arrow = isUp ? "▲" : isDown ? "▼" : "•";
  const sign = comp.changePercent > 0 ? "+" : "";
  return `<div style="font-size:10px;font-weight:700;color:${color};">${arrow} ${sign}${comp.changePercent}%</div>`;
}

function generateText(
  period: ReportPeriod,
  m: ReportMetrics,
  isTest: boolean,
  model: ReportTemplateModel
): string {
  const prefix = isTest ? "[MANUAL TEST] " : "";
  const youtubeLeads = m.youtubeLeads ?? 0;
  const linkedinLeads = m.linkedinLeads ?? 0;
  const sosAlerts = m.sosAlerts ?? 0;
  const totalEvents = m.totalEvents ?? 0;

  return `
${prefix}${model.brandName.toUpperCase()} ${period.type.toUpperCase()} INTELLIGENCE REPORT
==================================================
Period: ${period.label}
Generated: ${period.generatedAt}
Data Source: ${m.dataSource}

KEY METRICS:
--------------------------------------------------
* Total Inbound Leads: ${m.totalLeads ?? 0}
* 6-Step Care Bookings: ${m.bookings ?? 0}
* Unique Website Visitors: ${m.uniqueVisitors ?? 0}
* Page Views: ${m.pageViews ?? 0}
* Visitor-to-Lead Conversion Rate: ${m.conversionRate ?? "0.00%"}

CHANNEL BREAKDOWN:
--------------------------------------------------
* 6-Step Verified Bookings: ${m.bookings ?? 0}
* Quick Callback Requests: ${m.callbacks ?? 0}
* Caregiver / Saha Applications: ${m.attendantApplications ?? 0}
* Chatbot Conversations: ${m.chatbots ?? 0}
* YouTube Inquiries: ${youtubeLeads}
* LinkedIn Leads: ${linkedinLeads}
* Ecosystem Partners: ${m.partners ?? 0}
* Contact Desk Messages: ${m.contacts ?? 0}
* 24/7 SOS Emergency Alerts: ${sosAlerts}
* Total Telemetry Events Logged: ${totalEvents}

${model.portalCtaLabel}: ${model.portalUrl}

--
Generated automatically by ${model.brandName} Intelligence Engine.
${model.deskName}
`.trim();
}
