import { useTranslations } from "@/i18n";
import { BoxIcon, GroupIcon, UserCircleIcon, UserDollarIcon } from "@/icons";
import { cn } from "@/utils";
import {
  type Customer,
  CustomerTier,
  type CustomerTierFilter,
  FILTER_ALL,
} from "../types";

export interface CustomerStatsProps {
  customers: Customer[];
  activeTier: CustomerTierFilter;
  onSelectTier: (tier: CustomerTierFilter) => void;
}

export default function CustomerStats({
  customers,
  activeTier,
  onSelectTier,
}: CustomerStatsProps) {
  const t = useTranslations("customers");

  const counts = {
    [FILTER_ALL]: customers.length,
    [CustomerTier.RETAIL]: customers.filter(
      (c) => c.tier === CustomerTier.RETAIL,
    ).length,
    [CustomerTier.CONTRACTOR]: customers.filter(
      (c) => c.tier === CustomerTier.CONTRACTOR,
    ).length,
    [CustomerTier.AGENT]: customers.filter((c) => c.tier === CustomerTier.AGENT)
      .length,
  };

  const cards: {
    key: CustomerTierFilter;
    label: string;
    value: number;
    icon: typeof GroupIcon;
    iconClassName: string;
  }[] = [
    {
      key: FILTER_ALL,
      label: t("stats.total"),
      value: counts[FILTER_ALL],
      icon: GroupIcon,
      iconClassName:
        "bg-gray-100 text-gray-700 dark:bg-white/5 dark:text-white/80",
    },
    {
      key: CustomerTier.RETAIL,
      label: t("stats.retail"),
      value: counts[CustomerTier.RETAIL],
      icon: UserCircleIcon,
      iconClassName:
        "bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400",
    },
    {
      key: CustomerTier.CONTRACTOR,
      label: t("stats.contractor"),
      value: counts[CustomerTier.CONTRACTOR],
      icon: UserDollarIcon,
      iconClassName:
        "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-orange-400",
    },
    {
      key: CustomerTier.AGENT,
      label: t("stats.agent"),
      value: counts[CustomerTier.AGENT],
      icon: BoxIcon,
      iconClassName:
        "bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const isSelected = activeTier === card.key;
        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelectTier(card.key)}
            className={cn(
              "flex items-center gap-3.5 rounded-2xl border bg-white p-4 text-start transition-colors sm:p-5 dark:bg-white/3",
              isSelected
                ? "border-brand-500 ring-1 ring-brand-500/20 dark:border-brand-500/70"
                : "border-gray-200 hover:border-gray-300 dark:border-gray-800 dark:hover:border-gray-700",
            )}
          >
            <div
              className={cn(
                "flex size-11 shrink-0 items-center justify-center rounded-xl",
                card.iconClassName,
              )}
            >
              <Icon className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-gray-500 sm:text-sm dark:text-gray-400">
                {card.label}
              </p>
              <p className="mt-0.5 text-xl font-semibold text-gray-800 sm:text-2xl dark:text-white/90">
                {card.value}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
