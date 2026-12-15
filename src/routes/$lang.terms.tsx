import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, legalText } from "@/components/site/legal-page";
import { toLang } from "@/data/brand";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/$lang/terms")({
  head: ({ params }) => {
    const text = legalText.terms[toLang(params.lang)];
    return { meta: pageMeta(`${text.title} | ANGA`, text.intro) };
  },
  component: LegalRoute,
});

function LegalRoute() {
  return <LegalPage lang={toLang(Route.useParams().lang)} kind="terms" />;
}
