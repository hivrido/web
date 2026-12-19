import Link from "next/link";
import type { ComponentProps } from "react";

/**
 * Link que sabe que la raíz no es una página de Next: "/" es el anillo
 * (public/web/index.html, servido con un rewrite). Con <Link> el router la
 * pide como página, recibe 404 —que queda en la consola— y recién entonces
 * navega. Para "/" va un <a> común; el resto sigue con el router.
 */
export default function Destino({ href, prefetch, ...rest }: ComponentProps<typeof Link>) {
  if (href === "/") {
    // eslint-disable-next-line @next/next/no-html-link-for-pages
    return <a href="/" {...rest} />;
  }
  return <Link href={href} prefetch={prefetch} {...rest} />;
}
