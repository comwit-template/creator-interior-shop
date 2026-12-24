import { buildMetadata } from "@/lib/seo";
import { storefrontText } from "@/lib/ui-text";
import About from "@/services/app/page/about";

export const metadata = buildMetadata({
  title: storefrontText.about,
  path: "/about",
});

export default function Page() {
  return <About />;
}
