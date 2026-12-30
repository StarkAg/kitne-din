import { PlanPage, planKeys, planMeta } from "@/components/pages";

type Props = { params: Promise<{ key: string }> };
export const generateStaticParams = planKeys;
export const generateMetadata = async ({ params }: Props) => planMeta("en", (await params).key);
export default async function Page({ params }: Props) { return <PlanPage lang="en" planKey={(await params).key} />; }
