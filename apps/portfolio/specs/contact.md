---
page: Contact
route: /contact
figmaNodes:
  desktop: 580:58152
  mobile: 580:58195
---

# Contact

## Purpose

One form for every "contact" ask on the site: an email address, a subject and a message, sent to Daniel's inbox. Links from other pages can arrive with a subject already chosen. An intro call is offered beside it, for anyone who'd rather talk.

It sits in the shell [`home-shell.md`](home-shell.md) defines, follows the content and Markdown conventions of [`home-sections.md`](home-sections.md), and renders the shared PageMain, PageIntro, PageLayout, PageAside and Profiles of [`speaking.md`](speaking.md), [`case-study.md`](case-study.md) and [`about.md`](about.md). Their decisions apply here unchanged unless this spec says otherwise.

TextField, Select, Textarea and the Field they share are app patterns, built here and promoted to `@dy/react` later, each through its own `/spec` (Daniel, 2026-12-13; D3).

## Sources

| What                                                         | Figma node                                                        |
| :----------------------------------------------------------- | :---------------------------------------------------------------- |
| Contact, desktop (1440)                                      | 580:58152                                                         |
| Contact, mobile (390)                                        | 580:58195                                                         |
| Arriving with `?subject=accessibility`                       | 580:59280                                                         |
| ContactForm (`state`, `width`)                               | 580:58151, in "Patterns — Contact" 580:57790                      |
| TextField, Select, Textarea, SelectPicker                    | 580:57538, 580:57655, 580:57694, 580:57695                        |
| Subjects, links and build notes                              | 580:60080                                                         |
| Daniel's field rules, layout A and the copy                  | 2026-12-13                                                        |
| App-level fields, Resend, the hints and the "Email me" label | Daniel, 2026-12-13, while this spec was written (D3, D7, D9, D12) |

As in the other page specs, Figma's `state` and `width` variants document the pattern and are never props (home-shell D4). Footer "Contact" is the current item in the frames, which the code derives from the URL.

## Decisions

### Content and route

- **D1 · Content.** `content/contact.ts` holds everything the page shows: the intro, the field labels, the error messages, both notices, the button's two labels and the call aside. `content/contact-subjects.ts` holds the subjects (D6). The page and its Markdown twin read the same modules (home-sections D1). Pronouns and profiles is `content/profiles.ts`, as on About and Media kit (about D17).
- **D2 · The page renders per request.** It reads `searchParams`, so `/contact` is the site's one dynamic page. That way the server HTML already has the right subject selected: nothing changes after hydration, and it works without JavaScript (A11Y-02). Reading the query on the client would do neither. `alternates.canonical` is `/contact`, so every `?subject=` is one page to a search engine.

### Fields

- **D3 · App patterns, shaped for promotion.** They know nothing about Contact: subjects, copy and messages stay in ContactForm and the content. Until promotion they have no stories or docs page, so Vitest, the page's review and Daniel's screen reader check cover them (Daniel, 2026-12-13).
- **D4 · The field rules (Daniel, 2026-12-13).** The label is always visible, above the control. There's never a placeholder: a hint is the `description`, between the label and the control. Fields are required by default, through the native `required` attribute and with no asterisk. `isOptional` drops it and adds "(optional)" inside the `<label>`, so it's part of the name. There's one look, with no intent, variant or size. The prose's "Complete the form" is the text that says every field is needed (A11Y-11).
- **D5 · An error message is what makes a field invalid.** Figma names `isInvalid` and `errorMessage`. The patterns take only `errorMessage`: with it, the field is invalid, so one can't be marked invalid without saying why (A11Y-11). `isDisabled` is left out until a field needs it: nothing here is ever disabled (D10).

### Subjects and links

- **D6 · Subjects are one list.** `contactSubjects` is keyed by its `?subject=` value, in Figma's order, and each has a `label` and a `hint`. The select, the links, the email and the Markdown twin all read it. A missing, repeated or unknown value leaves Subject empty.
- **D7 · The hint shows only on arrival with a subject (Daniel, 2026-12-13).** Then Message's `description` is that subject's hint, and it follows the select, so it never describes a subject that's no longer chosen. On plain `/contact` there's never a hint, whatever is picked, so the form doesn't shift. This amends the frame at 580:59280, which hides it.
- **D8 · Every contact link moves to `/contact`.** In `site.ts`, `CONTACT_HREF` becomes `'/contact'`, the footer's Contact link uses it, and the address moves to a new `CONTACT_EMAIL`. `contactHref({ subject })`, beside the subjects, builds the rest:

  | Link                                                   | Destination                      |
  | :----------------------------------------------------- | :------------------------------- |
  | "Let's talk" (header, Home's Hero), "Contact" (footer) | `/contact`                       |
  | "Invite me to speak" (Speaking, Home)                  | `/contact?subject=speaking`      |
  | "Commission an article" (Writing, Home, articles)      | `/contact?subject=writing`       |
  | "Email me" (Home, Design systems work)                 | `/contact?subject=work`          |
  | "email me" (Accessibility)                             | `/contact?subject=accessibility` |

  No link uses `press` or `other` yet. `linkIcon` gives the calls to action their arrow back by itself, now that they're app routes (home-sections D5).

- **D9 · "Email me" keeps its wording** on Home and Accessibility (Daniel, 2026-12-13): the form does send an email.

### The form

- **D10 · States.** Figma's five, held by `useContactForm`:
  - **Default.** Every field is empty, except a subject from the URL.
  - **Invalid.** Every problem shows at its field and focus moves to the first (D11).
  - **Pending.** The Button gets `isPending` and reads "Sending…". The fields' wrapper is `inert` and dimmed, so nothing can be edited mid-send. The Button sits outside the wrapper: it keeps focus and stays announced (A11Y-05). If Enter in a field submitted the form, focus moves to the Button before the wrapper goes inert. A second submit is ignored.
  - **Failed.** A negative Notice appears between the fields and the Button. Everything typed is still there, focus stays on the Button, and Daniel's email address is the way out. A failure covers an error from the server, a network that drops and a page older than the current deployment: the client catches a rejected action rather than letting it reach an error boundary, which would lose the message. The next submit removes the Notice, also one the browser turns away (D11).
  - **Sent.** A positive Notice replaces the form and takes focus, since the Button that had it is gone.
- **D11 · Validation: the browser's rules, our words.** The native constraints, `required` and `type="email"`, decide what's valid (A11Y-02, A11Y-11). On submit the browser fires `invalid` on each failing control: the handler prevents its bubble and shows the field's own message, read from `validity`. Once shown, a message updates on every change and goes when the field is valid; nothing is flagged before the first submit. The server checks again and also trims, so a message of only spaces comes back as an error. Server errors show the same way, with the same focus.
- **D12 · Sending: a Server Action and Resend (Daniel, 2026-12-13).** `app/contact/sendContactMessage.ts` is a thin `'use server'` module over `utils/submitContactMessage.ts`, since the app's tests cover its utilities and not `app/` (`vitest.config.mjs`). It validates, then calls `POST https://api.resend.com/emails` with `fetch`, so there's no new dependency.
  - **Email:** to `CONTACT_EMAIL`, `reply_to` the visitor, subject "Portfolio: {subject label}". The body is plain text, never HTML, so nothing a visitor types can be markup.
  - **Sender:** named "Portfolio Contact", since an inbox otherwise shows "onboarding" (Daniel, 2026-12-14), from the address in `CONTACT_FROM`, or Resend's shared `onboarding@resend.dev` while that's unset. The shared address is reported to deliver only to the Resend account's own address, so until a domain is verified the account must be `CONTACT_EMAIL`'s. Verifying one and setting `CONTACT_FROM` needs no code change.
  - **Failure:** no `RESEND_API_KEY`, a response that isn't OK, or no answer in 10 seconds all return `failed`. The log gets one line on `process.stderr` with the status or the error's name, never the address, the message or Resend's response, which could repeat them. (`console` is an error in every package, GEN-01.)
  - **Environment:** `apps/portfolio/turbo.json` lists both variables in the `build` task's `passThroughEnv`, which `turbo/no-undeclared-env-vars` requires. They're read at request time, so they don't belong in the build's hash. That file is a setting, so the build prompts for it.
- **D13 · It works without JavaScript.** The form's `action` is the Server Action, through `useActionState`. The browser validates, the page comes back with the result, and after a failure or an error the returned values refill the fields. With JavaScript, `onSubmit` prevents that and calls the same action in a transition, because React resets an uncontrolled form after its `action` runs, which would clear a failed message.
- **D14 · Announcements go through Announcer.** Figma draws `role="alert"` and `role="status"` on the notices. A live region has to exist before its content does (A11Y-12), so the site's two regions (media-kit D9) announce instead and the Notice has no live role. Failed is assertive: its title and text. Sent is polite and announces only the text, because focus lands on the Notice, which is named by its title, so nothing is read twice.
- **D15 · Spam: a honeypot and a rate limit, no CAPTCHA,** which shuts people out (Figma's notes). The honeypot is a text input named `website` inside a `hidden` wrapper, so no one sees, tabs to or hears it. If it's filled in, the action returns `sent` and sends nothing. The rate limit is a Vercel Firewall rule, not code (Before launch). **Amended (2026-12-14):** it has no path condition. Next runs a Server Action posted to any of the site's paths, `/`, `/about` and even a 404 included, so a rule on `/contact` alone is bypassed by posting somewhere else. It matches a `POST` whose `content-type` contains `multipart/form-data` instead: the form sends that with and without JavaScript, the action can't reach sending with any other type, and Vercel Analytics posts its page views to the same domain without it, so they aren't counted.
- **D16 · Limits.** The server turns away a message over 10,000 characters and an address over 254. There's no `maxlength` on the message, because it would silently cut a paste.

### Page

- **D17 · Layout.** PageMain holds one `PageLayout mainSize="prose" asideSize="s"`, as About does. The main column is PageIntro with its Prose, then ContactForm. The asides are "Rather call?", then Pronouns and profiles.
- **D18 · Headings.** The `h1` is "Let's talk". The two asides' titles are the only `h2`s. Form labels and notice titles aren't headings.
- **D19 · Client code.** Only ContactForm and the fields it renders are client code. The intro, the asides and the page are Server Components (home-sections D10).
- **D20 · The Markdown twin.** `/contact.md`, from a `contact` entry in `markdown/pages.ts`, titled "Contact". A twin can't hold a form, so it gives the email address instead: the title, eyebrow and lede, then `markdownBody` (Content), a "Subjects" `h2` with a list of "{label}: {hint}", then both asides as About's twin renders its own.

## Patterns

Each follows home-shell D1 to D3: a folder in `apps/portfolio/patterns/`, a module CSS file in `@layer dy.react`, and its Props list as its whole API. State and computation go in a sibling hook (RX-09).

### Field

The label, description, error message and their wiring, shared by the three controls. New, and used only by them.

- **Props:** `children: (controlProps) => ReactNode`, `description?: string`, `errorMessage?: string`, `id?: string`, `isOptional?: boolean` and `label: string`.
- **Wiring:** `controlProps` holds `id`, generated when none is given; `required`; `aria-invalid="true"` only with an error; `aria-describedby`, the description then the error, only for those that render; and `className`, the control look below, since modules aren't shared (CSS-05) and Lightning CSS rejects `composes` inside `@layer`. Each control spreads it after the consumer's attributes, so nothing undoes it. The `id` comes from `utils/useResolvedId.ts`, a copy of `@dy/react`'s internal hook (RX-12), as `utils/cx.ts` is of its `cx`. It goes with promotion.
- **Structure:** a stack at `--dy-space-xs` of the label and description (`--dy-space-2xs` apart), the control and the error. The label is a `<label>` in body/m strong, `--dy-color-text-strong`. "(optional)" is regular weight and `--dy-color-text-subtle`. The description is `Typography size="s" intent="subtle"`.
- **Error:** `CircleAlertIcon` at `s`, hidden from assistive technology, then the text in body/s, both `--dy-color-text-negative`. Long text wraps beside the icon, as the narrow frames show.
- **Control look,** one shared class: `--dy-color-surface-sunken`, a `--dy-border-width-default` border in `--dy-color-border-default`, `--dy-border-radius-rounded`, inline padding `--dy-space-m`, body/m text in `--dy-color-text-default`, full width. The border is `--dy-color-border-strong` on hover, under `@media (hover: hover)` (CSS-09), and `--dy-color-border-negative` when `[aria-invalid="true"]`, hovered or not. The focus ring is the site's: `--dy-border-width-focus`, `--dy-color-border-focus`, offset `--dy-space-2xs`, radius `--dy-border-radius-rounded-focus`, which the browser draws by itself from the control's radius and the offset. A block-start scroll margin of `3lh` and `--dy-space-xs` brings the label and hint into view with a control that focus moves to, rather than leaving them under the sticky header (2.4.11, A11Y-07).

### TextField

A single-line field on the native `<input>`. New.

- **Props:** Field's, except `children`, plus the `<input>`'s own attributes and `ref`, without `aria-describedby`, `aria-invalid`, `className`, `disabled`, `placeholder`, `required` and `style`, which the rules above own (D4, D5). `type` defaults to `text`.
- **Size:** `min-block-size: var(--dy-size-component-m)`, block padding `--dy-space-xs`.

### Textarea

A multi-line field on the native `<textarea>`. New.

- **Props:** as TextField's, for `<textarea>`.
- **Size:** block padding `--dy-space-s`. Six lines at rest, with `rows={6}` and a `min-block-size` of `6lh` plus the padding, growing with its text through `field-sizing: content` inside `@supports` (CSS-13). It always resizes by hand, on the block axis only.

### Select

A single choice on the native `<select>`. New.

- **Props:** as TextField's, for `<select>`, without `multiple` and `size`, plus `options: { label: string; value: string }[]`.
- **Empty choice:** with no `defaultValue`, a first `<option value="" hidden>` is selected. It has no text, it isn't listed in the picker and `required` rejects it.
- **Closed control:** TextField's size, `appearance: none`, and `ChevronDownIcon` at `m` over its end, hidden from assistive technology and `pointer-events: none`. Its end padding leaves room for the chevron.
- **Picker:** inside `@supports (appearance: base-select)`, the control and `::picker(select)` take it, and `::picker-icon` is removed, since the chevron is already there. The picker is `--dy-color-surface-raised` with the default border, `--dy-border-radius-rounded-container`, `--dy-space-xs` padding and `--dy-elevation-high`, as Popover has. Each option is at least `--dy-size-component-m` tall with `--dy-border-radius-rounded`. The hovered or focused one is `--dy-color-surface-action-subtle-hover`, and the checked one is strong with the browser's own `::checkmark`. An option focused by keyboard also has the site's focus ring, drawn inside it because the picker clips (A11Y-07). Everywhere else the browser or phone draws its picker. There's no JavaScript listbox (A11Y-02).

### Notice

A message about what just happened, with an icon, a title and text. New.

- **Props:** `children: ReactNode`, `intent: 'negative' | 'positive'`, `ref?: Ref<HTMLDivElement>` and `title: string`.
- **Element:** `<div role="group" tabIndex={-1}>` named by its title through `aria-labelledby`, so ContactForm can move focus to it. It has no live role (D14). It shows the focus ring on `:focus-visible`.
- **Look:** padding `--dy-space-m`, `--dy-border-radius-rounded`, and the intent's `surface-*-subtle` fill and border. The icon is `CircleAlertIcon` or `CheckIcon` at `m` in the intent's text color. The title is body/m strong and the text body/m, `--dy-space-2xs` apart, both `--dy-color-text-default`.

### ContactForm

The form and its states. New, a Client Component.

- **Props:** `action`, the Server Action, passed in so the pattern never imports server code; `content`, the form's copy; `initialSubject?: ContactSubject`; and `subjects`. The failed Notice's email address is a link in `content`, so it isn't a prop.
- **Fields,** `--dy-space-l` apart: Email (`type="email"`, `autoComplete="email"`, `name="email"`), Subject (`name="subject"`) and Message (`name="message"`), then the honeypot. Pending dims their wrapper to 60%.
- **Button:** `<Button type="submit" intent="brand" variant="filled" size="m">`. Its wrapper's `display` is PageLayout's `--page-layout-display-action`, so it's its own width at the column's start, and fills the column once the layout stacks, as every page's call to action does (writing D17).
- **Failed Notice:** its email address is an inline brand Anchor to `mailto:`. Both notices' texts render through the existing Prose (about D2).

### ContactCall

The "Rather call?" aside's content: one `Anchor as={Link} variant="outlined" intent="strong" size="m"` to `INTRO_CALL_HREF`, with `linkIcon`'s up-right arrow. Its wrapper takes the same `display` as the form's Button. New. Props: `action: SiteLink`.

### The page

`app/contact/page.tsx` awaits `searchParams`, resolves the subject (D6) and renders D17. It exports `metadata`: the registry's title, the canonical URL and the Markdown alternate.

## Content

Exactly as typed in Figma, with curly apostrophes, and in sentence case, since Heading uppercases titles (A11Y-15).

- **Eyebrow:** "Contact". **Title:** "Let’s talk".
- **Lede:** "Big plans, small questions and half-formed ideas are all welcome. Pick a subject and let’s talk."
- **Body:** "Complete the form and your message lands straight in my inbox. If you’d rather talk it through, [book an intro call](INTRO_CALL_HREF)."
- **Labels:** "Email", "Subject", "Message". **Button:** "Send message", and "Sending…" while pending.
- **Errors:**
  - Email, empty: "Enter your email address so I can write back."
  - Email, not an address: "Enter a full email address, like name@example.com." (C1)
  - Subject: "Choose the subject that fits best."
  - Message, empty: "Write a message before you send it."
  - Message, too long: "Keep your message under 10,000 characters." (C1)
- **Failed:** "Your message didn’t send". "Everything you wrote is still here, so please try again. If it keeps failing, email me at [daniel.yuschick@gmail.com](mailto:)."
- **Sent:** "Your message made it". "Thanks for reaching out. It’s in my inbox, and I’ll write back to the email address you gave me."
- **Rather call?** (`id: 'rather-call'`): "Take 30 minutes to walk me through your team, the system and your timeline." Action: "Book an intro call".
- **`markdownBody`:** "Email me at [daniel.yuschick@gmail.com](mailto:) and your message lands straight in my inbox. If you’d rather talk it through, [book an intro call](INTRO_CALL_HREF)." (C2)
- **Subjects:**

  | Value           | Label              | Hint                                                                   |
  | :-------------- | :----------------- | :--------------------------------------------------------------------- |
  | `speaking`      | Speaking           | Share the event, date, audience and travel details.                    |
  | `writing`       | Writing            | Share the publication, topic and deadline.                             |
  | `press`         | Podcasts and press | Share the show or publication, the topic and when you’d like to talk.  |
  | `work`          | Work               | Tell me about the team, the role or project, and your timeline.        |
  | `accessibility` | Accessibility      | Tell me what happened, which page you were on and what you were using. |
  | `other`         | Something else     | Share as much or as little as you know.                                |

## Content to confirm

Merging the spec approves these stand-ins. Daniel can change any of them in review.

| #   | What                                                                           | Stand-in      |
| :-- | :----------------------------------------------------------------------------- | :------------ |
| C1  | The two errors Figma doesn't draw: a malformed address, a message too long.    | As in Content |
| C2  | The Markdown twin's paragraph, since "Complete the form" makes no sense there. | As in Content |

## Token gaps

1. **The pending dim.** Figma's 60% has no opacity token, so it's a raw `0.6`.
2. **Text without a Typography intent.** Typography has no `negative` intent and renders no `<label>`, so Field sets both from the body font and color tokens itself. Promotion should settle whether Typography gains them.
3. **The Textarea's six lines.** `6lh` is content-driven and has no token.

## Accepted differences

- **The space between the intro and the form** is PageLayout's 2xl, 48px, as between the blocks of every page, where both frames draw about 32px (Daniel, 2026-12-13).
- **The intro call's link in the prose has the up-right arrow,** which Figma's hyperlinked text can't draw (about D4).
- **The asides' titles** are PageAside's own size, larger than drawn, as on About.
- **The picker's check** is the browser's `::checkmark` glyph, not Lucide's `check`: an `<option>` can't hold an Icon everywhere.
- **The sent Notice's title** is body/m strong, where Figma draws it body/l strong. The failed one is body/m, and one pattern has one title size.

## Before launch

Daniel's, outside the code:

1. `RESEND_API_KEY` is set for Production in Vercel (done, 2026-12-13). Previews have no key, so there the form shows its failed state.
2. The Resend account uses `CONTACT_EMAIL`'s address until a domain is verified (D12).
3. A Vercel Firewall rate limit (D15): method equals `POST` and the `content-type` header contains `multipart/form-data`, with no path condition, at 5 requests per 10 minutes per IP address.
4. Later: verify a domain in Resend and set `CONTACT_FROM`.

## Done when

- `pnpm dev` shows Contact on `localhost:3000/contact` at 390 and 1440, matching the frames within the content's natural reflow and the accepted differences. The footer's Contact link is current.
- `/contact?subject=accessibility` arrives with Accessibility selected and its hint under "Message", in the server's HTML. Changing the subject changes the hint. `/contact` and `/contact?subject=unknown` arrive with nothing selected and never show a hint.
- Submitting the empty form shows all three errors, shows no browser bubble and focuses Email. Each error goes once its field is valid.
- While sending, the fields can't be reached or edited and the Button keeps focus, also when Enter in Email submitted. After a failure every value is still there, including when the action itself rejects. After a success the Notice has focus.
- With JavaScript off, the form submits, and a failure comes back with its values.
- Vitest covers: Field's wiring with and without a description, an error and `isOptional`; Select's empty choice; ContactForm's five states, its focus moves, its announcements and the hint (D7); the subject lookup and `contactHref`; that every contact link has D8's destination; and the renderer. For the action, with `fetch` mocked: the request's recipient, reply-to, subject and sender with and without `CONTACT_FROM`; each server error; the honeypot; a missing key; a response that isn't OK; a timeout; and that nothing a visitor typed is logged.
- No secret reaches the browser: the client bundles don't contain `RESEND_API_KEY` or `api.resend.com`.
- `curl localhost:3000/contact.md` returns D20's shape, and `/llms.txt` lists it.
- Every spec that describes a contact link as a `mailto:`, or its missing arrow, is amended to D8: `home-shell.md`, `home-sections.md`, `speaking.md`, `writing.md`, `article.md` and `accessibility.md`.
- Keyboard: every field, the Button and every link are reachable in DOM order with a visible focus ring, and the select opens, moves and chooses by keyboard, with and without the styled picker.
- axe reports no violations in the default, invalid, failed and sent states. In forced colors, the controls' borders, the chevron, the checked option, the error icons and the notices' borders stay visible.
- The gates pass, and a `pattern-reviewer` pass finds no violations of this spec or the standards.
- After the build merges, Daniel sends a real message from production, and Reply in his inbox addresses the visitor.

## Open questions

None.
