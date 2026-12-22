import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import Mark, { type MarkDirection } from "./Mark";

/**
 * Every button on the site. Give it `to` (a page on this site), `href`
 * (somewhere else) or `onClick`. `mark` is the way the triangle points.
 */
type Common = {
  children?: ReactNode;
  mark?: MarkDirection;
  /** Filled instead of outlined. Use for the one main action in a group. */
  solid?: boolean;
  className?: string;
};

type Props = Common &
  (
    | ({ to: string; href?: never } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">)
    | ({ href: string; to?: never } & AnchorHTMLAttributes<HTMLAnchorElement>)
    | ({ to?: never; href?: never } & ButtonHTMLAttributes<HTMLButtonElement>)
  );

const Button = ({ children, mark, solid, className = "", ...rest }: Props) => {
  const cls = `btn ${solid ? "btn--solid" : ""} ${children ? "" : "btn--icon"} ${className}`;
  const inner = (
    <>
      {children && <span>{children}</span>}
      {mark && <Mark to={mark} />}
    </>
  );

  if ("to" in rest && rest.to) {
    const { to, ...a } = rest as { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>;
    return <Link to={to} className={cls} {...a}>{inner}</Link>;
  }
  if ("href" in rest && rest.href) {
    const a = rest as AnchorHTMLAttributes<HTMLAnchorElement>;
    const external = !a.href!.startsWith("mailto:") && !a.href!.startsWith("#");
    return (
      <a className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...a}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" className={cls} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {inner}
    </button>
  );
};

export default Button;
