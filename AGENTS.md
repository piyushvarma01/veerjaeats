<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- Admin panel screens live in src/components/admin/ as reusable panels; the admin route only handles layout and navigation. Why: keeps the route small and makes it easy to add sections.
- Admin navigation uses a scrollable flex sidebar and account actions are rendered by the Settings panel independently of content loading. Why: prevents short-screen overlap and keeps session controls available on content errors.

- The app always renders in light mode and clears the retired theme preference at the root. Why: prevents old saved dark-mode settings from overriding the storefront requirement.
- Catalog discovery filters published products in the browser using dynamic category metadata and pantry-group aliases. Why: supports named pantry groups without changing admin-managed categories.
- Product uploads persist the selected variant on image records and validate product ownership; storefront galleries use only that variant's photos plus shared photos. Why: prevents photos leaking between pack sizes.
- Review photos/videos live in the private review-media bucket under the uploader's user-id folder; the public media route serves only files of approved reviews. Why: pending/rejected uploads must never leak.
- Administrator access is granted only by an existing administrator or directly in the database; the app has no self-service claim path. Why: a claim shortcut lets any signed-in user take over the store.
- Public image routes serve a file only while a published record references it; admin screens render stored photos with AdminImg, which falls back to a short-lived signed link. Why: hidden products and gallery items must not leak, but admins still need to see them.
- Internal columns (cost prices, non-COD payment switches) are withheld from visitors with column-level grants, so public queries must list columns explicitly instead of selecting everything. Why: row rules alone expose every column.
- Order status changes are logged by a database trigger into a history table; the customer order page listens to that table live and also refreshes on a timer. Why: the customer sees admin updates without reloading, and the full order row never travels over the live channel.
- Checkout and order creation require a signed-in session, verified on the server; the cart is kept in browser storage only so it survives the sign-in step. Why: every order must belong to an account.
- Admins never edit the name, rating or text of a customer-written review; the server ignores those fields unless the review was created by the store. Why: genuine ratings must stay genuine.
