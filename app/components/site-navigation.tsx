"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brand } from "./brand";
import { PagePosition } from "./page-position";

export function SiteHeader() {
  const path = usePathname();
  const links = [
    ["/estudio", "Estúdio"],
    ["/solucoes", "Soluções"],
    ["/tecnologia", "Tecnologia"],
    ["/projetos", "Projetos"],
  ];

  return (
    <header className="site-header">
      <div className="shell header-content">
        <Brand />
        <nav aria-label="Navegação principal">
          {links.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>
          ))}
        </nav>
        <Link className="button header-button" href="/contato" aria-current={path === "/contato" ? "page" : undefined}>
          Começar um projeto <span aria-hidden="true">↗</span>
        </Link>
      </div>
      <PagePosition />
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-content">
        <Brand />
        <Link href="/contato">Começar um projeto <span aria-hidden="true">↗</span></Link>
      </div>
    </footer>
  );
}
