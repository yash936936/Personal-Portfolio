import { Link } from "react-router-dom";
import type { AnchorHTMLAttributes, ReactNode } from "react";

interface RepositoryLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string;
  children: ReactNode;
}

export default function RepositoryLink({ href, children, ...props }: RepositoryLinkProps) {
  const match = href.match(/^https?:\/\/github\.com\/([^/]+)\/([^/?#]+)/i);
  if (!match) return <a href={href} {...props}>{children}</a>;
  const owner = match[1];
  const repository = match[2].replace(/\.git$/i, "");
  return <Link to={"/repository/" + encodeURIComponent(owner) + "/" + encodeURIComponent(repository)} {...props}>{children}</Link>;
}
