import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useSiteImage } from "@/lib/site-images";

export function FinalCta() {
  const jar = useSiteImage("final-cta");
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="group relative isolate w-full min-w-0 overflow-hidden rounded-3xl border border-gold/25 bg-background shadow-warm-lg">
          <img
            src={jar}
            alt="Veerja Eats A2 cow ghee"
            loading="lazy"
            width={2103}
            height={748}
            className="block h-auto w-full object-contain"
          />
          <div className="pointer-events-none absolute inset-0 hidden bg-sidebar/0 transition-colors duration-300 [@media(hover:hover)]:block [@media(hover:hover)]:group-hover:bg-sidebar/30" />
          <div className="flex justify-center p-4 [@media(hover:hover)]:absolute [@media(hover:hover)]:inset-0 [@media(hover:hover)]:items-center [@media(hover:hover)]:p-0">
            <Button
              asChild
              size="lg"
              className="bg-gold text-sidebar-primary-foreground shadow-warm transition-all duration-300 hover:bg-gold-deep hover:text-sidebar-primary-foreground focus-visible:ring-sidebar-foreground [@media(hover:hover)]:translate-y-2 [@media(hover:hover)]:opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100"
            >
              <Link to="/shop">Shop Now</Link>
            </Button>
          </div>
        </div>
    </section>
  );
}
