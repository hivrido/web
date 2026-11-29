import Link from "next/link";

/* /web/ es la institucional: HTML escrito a mano en public/web/, servido por
   un rewrite (next.config.ts), no una página de Next. Un <Link> la precarga
   pidiendo su RSC —que no existe: 404 en la consola de cada visita— y al
   tocarla navega dos veces. Esas rutas van con <a> común. */
const ESTATICAS = ["/web/"];

/** Un link interno: <Link> para las páginas de Next, <a> para las estáticas. */
export default function Enlace({ href, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  if (ESTATICAS.some((r) => href.startsWith(r))) return <a href={href} {...props} />;
  return <Link href={href} {...props} />;
}
