import { SlugPage, slugMeta, slugs } from "@/components/pages";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = slugs;
export const generateMetadata = async ({ params }: Props) => slugMeta("en", (await params).slug);
export default async function Page({ params }: Props) { return <SlugPage lang="en" slug={(await params).slug} />; }
