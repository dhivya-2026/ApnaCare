import {
  Users,
  HeartHandshake,
  Building2,
  ShieldCheck,
  LogIn,
  UserPlus,
  Lock,
  Clock,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ECOSYSTEM_APP_LIST,
  getAppUrl,
  isAppConfigured,
  type EcosystemAppKey,
} from "@/lib/ecosystemApps";
import { cn } from "@/lib/utils";

const APP_STYLES: Record<
  EcosystemAppKey,
  {
    icon: React.ElementType;
    iconBg: string;
    badgeColor: string;
    primaryBtnClass: string;
  }
> = {
  customer: {
    icon: Users,
    iconBg: "bg-primary-soft text-primary",
    badgeColor: "text-primary",
    primaryBtnClass: "bg-terracotta text-terracotta-foreground hover:bg-terracotta/90",
  },
  saha: {
    icon: HeartHandshake,
    iconBg: "bg-wine-soft text-wine",
    badgeColor: "text-wine",
    primaryBtnClass: "bg-primary text-primary-foreground hover:bg-primary/90",
  },
  partner: {
    icon: Building2,
    iconBg: "bg-gold-soft text-gold-foreground",
    badgeColor: "text-gold-foreground",
    primaryBtnClass: "bg-ink text-ink-foreground hover:bg-ink/90",
  },
  admin: {
    icon: ShieldCheck,
    iconBg: "bg-amber-500/12 text-amber-800",
    badgeColor: "text-amber-800",
    primaryBtnClass: "border border-amber-600/40 bg-amber-500/10 text-amber-900 hover:bg-amber-500/20",
  },
};

interface EcosystemAppsCardsProps {
  /** Optional click handler to select an app inside the central Get Started experience instead of jumping straight out */
  onSelectApp?: (appKey: EcosystemAppKey) => void;
  selectedApp?: EcosystemAppKey | null;
  compact?: boolean;
}

export function EcosystemAppsCards({
  onSelectApp,
  selectedApp,
  compact = false,
}: EcosystemAppsCardsProps) {
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
      {ECOSYSTEM_APP_LIST.map((app) => {
        const style = APP_STYLES[app.key];
        const Icon = style.icon;
        const configured = isAppConfigured(app.key);
        const primaryTargetPath =
          app.key === "customer" ? app.dashboardPath : app.loginPath;
        const loginHref = getAppUrl(app.key, primaryTargetPath);
        const registerHref = app.registerPath ? getAppUrl(app.key, app.registerPath) : null;
        const isSelected = selectedApp === app.key;

        return (
          <div
            key={app.key}
            className={cn(
              "card-soft flex flex-col justify-between transition-all duration-300 hover:border-primary/50 hover:shadow-lift",
              compact ? "p-5" : "p-6 sm:p-7",
              isSelected && "border-primary ring-2 ring-primary/25 shadow-lift"
            )}
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className={cn("size-12 rounded-2xl grid place-items-center", style.iconBg)}>
                  <Icon className="size-6" />
                </div>
                {app.restricted ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-600/30 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                    <Lock className="size-2.5" />
                    Restricted
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    {app.headerTitle}
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <span className={cn("text-[11px] font-bold uppercase tracking-wider block", style.badgeColor)}>
                  {app.audience}
                </span>
                <h3 className="font-display text-xl font-semibold text-foreground">{app.name}</h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {app.shortDesc}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-border space-y-2.5">
              {!configured ? (
                <div className="rounded-xl border border-border bg-secondary/50 px-3 py-2.5 text-center text-xs text-muted-foreground flex items-center justify-center gap-1.5">
                  <Clock className="size-3.5 text-primary" />
                  <span>Portal Coming Soon</span>
                </div>
              ) : onSelectApp ? (
                <>
                  <Button
                    type="button"
                    onClick={() => onSelectApp(app.key)}
                    className={cn("w-full justify-between font-semibold rounded-full", style.primaryBtnClass)}
                  >
                    <span>{app.primaryCta}</span>
                    <ArrowRight className="size-4" />
                  </Button>
                  {registerHref && app.secondaryCta ? (
                    <Button asChild variant="outline" className="w-full justify-between font-medium rounded-full">
                      <a href={registerHref}>
                        <span>{app.secondaryCta}</span>
                        <UserPlus className="size-4" />
                      </a>
                    </Button>
                  ) : (
                    <p className="text-[11px] text-center text-muted-foreground pt-1">
                      Authorised LifeSakhi staff only. No public sign-up.
                    </p>
                  )}
                </>
              ) : (
                <>
                  <Button
                    asChild
                    className={cn("w-full justify-between font-semibold rounded-full", style.primaryBtnClass)}
                  >
                    <a href={loginHref || "#"}>
                      <span>{app.primaryCta}</span>
                      <LogIn className="size-4" />
                    </a>
                  </Button>
                  {registerHref && app.secondaryCta ? (
                    <Button asChild variant="outline" className="w-full justify-between font-medium rounded-full">
                      <a href={registerHref}>
                        <span>{app.secondaryCta}</span>
                        <UserPlus className="size-4" />
                      </a>
                    </Button>
                  ) : (
                    <p className="text-[11px] text-center text-muted-foreground pt-1">
                      Authorised LifeSakhi staff only. No public sign-up.
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
