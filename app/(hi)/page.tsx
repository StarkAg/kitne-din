import { Home, homeMeta } from "@/components/pages";

export const generateMetadata = () => homeMeta("hi");
export default function Page() { return <Home lang="hi" />; }
