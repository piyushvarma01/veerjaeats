ALTER TABLE public.products ADD COLUMN show_on_homepage boolean NOT NULL DEFAULT false;
ALTER TABLE public.product_variants ADD COLUMN show_on_homepage boolean NOT NULL DEFAULT false;