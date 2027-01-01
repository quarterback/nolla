# nolla

A reference desk with a price list, behind 0000th.ai for a few invited people. Each call is sorted, priced before anything runs, and sent to the people who handle it. Some calls get an answer at the desk. When the desk gets something wrong, a counter refunds small amounts on the spot and a separate manager desk reviews larger ones.

Three parts:

- `src/web`: the interface. The call form and quotes, the tabloid answer page, the counter, the manager, and the register.
- `src/worker`: a Cloudflare Worker (Hono) that serves the interface, checks the Cloudflare Access login, and asks the model to sort, answer and check. Prices and refunds are arithmetic in `src/shared/desk.ts`, with tests.
- `modal/`: the model, an open-weights instruct model served by vLLM on Modal. See `modal/README.md`.

## Run it locally

```
npm install --legacy-peer-deps
cp .dev.vars.example .dev.vars
npm run dev
```

Open http://localhost:8787. With `DEV_MODE=1` and no model set, four calls answer from a script, so the whole desk works without a GPU. Put `MODAL_BASE_URL` and `MODAL_TOKEN` in `.dev.vars` to use the real model.

## Deploy

A push to `main` deploys through GitHub Actions (`.github/workflows/deploy.yml`). Add two repository secrets once: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Add the Modal proxy token as `MODAL_TOKEN`, in the form `wk-<id>.ws-<secret>`, and the next deploy connects the model; the endpoint URL is in `wrangler.toml`. Until then the desk answers from the script. Deploying by hand works too:

1. Deploy the model on Modal and put its endpoint URL in `wrangler.toml`.
2. In Cloudflare Zero Trust, add an Access application for `0000th.ai` with an email allowlist. Copy the team domain and the application audience tag into `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD` in `wrangler.toml`.
3. `wrangler secret put MODAL_BASE_URL` and `wrangler secret put MODAL_TOKEN`.
4. `npm run deploy`. With `SCRIPTED = "1"` in `wrangler.toml` the desk answers from the script until the model is up; set it to `"0"` once the Modal secrets are in.

The Worker verifies the Access token on every `/api` request, and `workers.dev` is off. `nollanolla.com` and `www.nollanolla.com` are routes on the same Worker and redirect to `0000th.ai`, the apex domain.

## Front page

The public site is at `/`, `/projects`, `/projects/<address>` and `/about`. The desk is at `/desk`. In Cloudflare Access, the application covers `0000th.ai/desk`, `0000th.ai/chat`, `0000th.ai/api` and `0000th.ai/editor`, which leaves the public site open.

## The site and its editor

The pages are Markdown files in `content/site/`: `home.md`, `about.md` and one file for each project. `npm run build` turns them into pages in `dist/_site/` and the Worker serves them. A project gets its own page when it has a film, a lead picture or a section. About appears in the menu when it has a picture or a section.

Edit the pages at `/editor/`. The editor is built on [Decibel CMS](https://github.com/joelgoodman/decibel-cms), with the same page types and sections approach as the editor on ronbronson.design.

1. Open `/editor/` and select **Connect GitHub**. Enter a fine-grained token that has read and write access to Contents for this repository. The token stays in memory until you reload.
2. Select **Project** or a starting arrangement for an exhibition, publication, gathering, experiment or interactive work, or open the front page or About from **Saved pages**.
3. Add, move or remove sections: text, film, row of pictures, dated list and credits.
4. Select **Save draft**. The draft is saved on its own branch.
5. Select **Publish**. The draft merges into `main` and the site deploys.

The front page shows the selection in its "Front page: projects" section. The Works index at `/projects` lists all entries by year, newest first. Each project keeps its own address when you change the selection.

Open **Works index** in a project’s page details to change its index title, description, credit or picture order. The index uses the page title, short phrase and place by default. Enter picture file names separated by commas to put those images first. The remaining pictures follow in page order. On the front page, set **Opening work in the index** to a project address such as `death-to-ux`.

Select a work to see its photographs. Select the blue title above the photograph to read the full project page. On phones, tap **Works** to return to the year index.

The editor saves every starting arrangement as a project. Medium, captions and the front page picture are optional. For related projects, enter the last part of each project address, separated by commas. Each reference must point to a project with a page.

The files:

- `editor/site.config.js`: page types, sections and fields.
- `editor/render.js`: the markup for every page, used by the build and by the editor preview.
- `editor/reader.js`: inline reading, film playback and image enlargement on public pages.
- `editor/works.js` and `editor/works.css`: the Works index and its image viewer.
- `editor/site.css`: the type system, color roles and grid.
- `editor/build.mjs`: builds the pages and the editor into `dist/`.

Set `SITE_BRANCH` when building to point the editor at a branch other than `main`.

## Chat

`/chat` is the model with no desk around it: plain messages, the model's own text streamed back with its reasoning, timing and token counts, nothing charged.

## Checks

`npm run check` runs the type checks, the build and the tests. `npm run check:docs` runs prosekeep and `closedtab check`.

## Content review

The [conversation guide](docs/conversation-design.md) defines proposed response rules and a review procedure alongside the current UI guidelines. The [20 example cases](docs/conversation-examples.md) pair captured scripted responses with findings and proposed wording for Ron's review. Run `node scripts/review-content.mjs content-baseline/scripted-observation.json` for the mechanical response checks. Semantic review and owner approval are recorded separately.

Each public page carries a description, a canonical address, Open Graph tags and Twitter card tags. A project's Search description field supplies the text and its lead picture supplies the share image. Pages without a picture share `public/card.png`.
