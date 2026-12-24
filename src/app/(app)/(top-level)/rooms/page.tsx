import { buildMetadata } from "@/lib/seo";
import { storefrontText } from "@/lib/ui-text";
import Rooms from "@/services/app/page/rooms";

export const metadata = buildMetadata({
  title: storefrontText.rooms,
  path: "/rooms",
});

export default function Page() {
  return <Rooms />;
}
