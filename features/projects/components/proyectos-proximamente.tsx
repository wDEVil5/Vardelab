import Image from "next/image";
import Link from "next/link";
import { RevealFooter } from "@/components/reveal-footer";
import { SiteFooter } from "@/components/site-footer";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ProyectosProximamente() {
  return (
    <>
      <main className="relative z-10 grid min-h-[calc(100svh-3.5rem)] flex-1 place-items-center bg-white px-5 py-12 md:mb-(--footer-h,0px) md:shadow-[0_8px_24px_-16px_rgba(13,37,59,0.12)]">
        <div className="flex flex-col items-center text-center">
          <Image
            src="/landing/proyectos-en-preparacion.svg"
            alt=""
            width={220}
            height={152}
            className="mb-7 w-40 sm:mb-9 sm:w-52"
            unoptimized
          />
          <h1 className="text-[clamp(2.25rem,9vw,4.5rem)] leading-none font-semibold tracking-[-0.055em] text-ink">
            Próximamente
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-balance text-muted sm:text-lg">
            Estamos preparando los primeros proyectos de Vardelab. Aquí podrás
            explorar los desafíos y elegir a qué rol postular.
          </p>
          <Link
            href="/#como-funciona"
            className={cn(
              buttonClasses(),
              "group mt-8 h-12 gap-3 px-6 text-base",
            )}
          >
            Cómo funciona
            <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none">
              →
            </span>
          </Link>
        </div>
      </main>
      <RevealFooter>
        <SiteFooter />
      </RevealFooter>
    </>
  );
}
