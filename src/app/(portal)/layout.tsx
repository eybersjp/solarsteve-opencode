import { Zap } from "lucide-react";
import Link from "next/link";
import { requirePortalCustomer } from "@/lib/auth/portal-context";
import { redirect } from "next/navigation";

const portalLinks = [
  { label: "Overview", href: "/portal" },
  { label: "Projects", href: "/portal/projects" },
  { label: "Quotes", href: "/portal/quotes" },
  { label: "Documents", href: "/portal/documents" },
  { label: "Support", href: "/portal/support" },
  { label: "Contact", href: "/portal/contact" },
];

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const portalCtx = await requirePortalCustomer().catch(() => {
    redirect("/login");
    return null;
  });

  if (!portalCtx) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/portal" className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-yellow-500">
              <Zap className="h-5 w-5 text-slate-900" />
            </div>
            <span className="text-lg font-bold">Solar Steve</span>
          </Link>
          <div className="text-sm text-muted-foreground">Customer Portal</div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-6">
        <nav className="flex gap-1 mb-8 overflow-x-auto pb-2" aria-label="Portal navigation">
          {portalLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-4 py-2 text-sm font-medium rounded-lg hover:bg-gray-100 transition-colors whitespace-nowrap"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <main>{children}</main>
      </div>
    </div>
  );
}
