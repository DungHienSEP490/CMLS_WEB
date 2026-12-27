import { Link } from "react-router";

import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import { buttonVariants } from "@/components/ui/button";
import { ROUTE_PATHS } from "@/config/paths";
import { useTranslations } from "@/i18n";

export default function HomePage() {
  const t = useTranslations("homePage");

  return (
    <>
      <PageMeta title={t("title")} description={t("description")} />
      <PageBreadcrumb pageTitle={t("title")} />
      <section className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
        <p className="mb-4 text-sm text-gray-600 dark:text-gray-300">
          {t("description")}
        </p>
        <Link className={buttonVariants()} to={ROUTE_PATHS.dashboard}>
          {t("openDashboard")}
        </Link>
      </section>
    </>
  );
}
