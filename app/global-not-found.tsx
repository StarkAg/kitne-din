import { Missing } from "@/components/pages";
import { Shell } from "@/components/Shell";

export const metadata = { title: "यह पन्ना नहीं मिला | कितने दिन", robots: "noindex" };
export default function NotFound() { return <Shell lang="hi"><Missing lang="hi" /></Shell>; }
