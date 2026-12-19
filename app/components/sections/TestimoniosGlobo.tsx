"use client";

import TestimonialGlobe, { type GlobeTestimonial } from "../ui/testimonial-globe";
import "./testimonios-globo.css";

/**
 * Los testimonios, cada uno sobre la ciudad del cliente: la sección que
 * cierra antes del pie la home y las páginas de servicios. Las citas son
 * las de "Lo que dicen" (WebDesign.tsx); sin fotos de los clientes, el pin
 * muestra sus iniciales. En la portada estática lo monta src/home/cliente.ts
 * cuando el visitante se acerca (src/home/testimonios-isla.tsx).
 */
export const RESENAS: GlobeTestimonial[] = [
  {
    id: "maioli",
    quote:
      "Desde el primer día se pusieron la camiseta y llevaron adelante todo nuestro proyecto con una visión increíble. Manual de marca, logo, renders, material para redes, una web y app móvil impecables, un ERP a medida que nos ordenó la vida y una plataforma publicitaria que nos hizo volar en el mercado inmobiliario.",
    name: "M. Maioli",
    company: "mympropiedades.com.ar",
    city: "Buenos Aires",
    country: "AR",
    lat: -34.6,
    lng: -58.38,
    tone: 1,
  },
  {
    id: "borrero",
    quote:
      "Se metieron de lleno en el proyecto y desarrollaron una app que no solo es intuitiva y potente, sino que refleja nuestra esencia y compromiso con el usuario. Desde el diseño elegante y funcional hasta la tecnología de punta, lograron una solución integral.",
    note: "App desarrollada en conjunto con el equipo de Rappi.",
    name: "S. Borrero",
    company: "rappi.com.ar",
    city: "Bogotá",
    country: "CO",
    lat: 4.71,
    lng: -74.07,
    tone: 2,
  },
  {
    id: "winnik",
    quote:
      "Estamos más que satisfechos con los resultados y confiamos plenamente en su capacidad para seguir impulsando nuestro crecimiento. Totalmente recomendados para cualquier empresa que busque innovación y calidad en sus proyectos digitales.",
    name: "H. Winnik",
    company: "flow.com.ar",
    city: "Letonia",
    country: "LV",
    lat: 56.95,
    lng: 24.11,
    tone: 3,
  },
];

export default function TestimoniosGlobo() {
  return (
    <TestimonialGlobe
      className="tg-casa"
      items={RESENAS}
      eyebrow="Clientes"
      heading="Lo que dicen, desde donde lo dicen."
      autoplay
      interval={6500}
      size={460}
    />
  );
}
