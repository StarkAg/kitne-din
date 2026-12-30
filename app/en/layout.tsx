import { Shell } from "@/components/Shell";

export const revalidate = 3600;
export const viewport = { themeColor: "#ffffff", colorScheme: "light" };
export default function Layout({ children }: { children: React.ReactNode }) { return <Shell lang="en">{children}</Shell>; }
