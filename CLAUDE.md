# UH Hilo Anthropology Guide (Emi's website)

An anthropology website Emi is making for students at her school, the University of Hawaiʻi at Hilo
(UH Hilo), and anyone curious about the field. It is built around the four fields (she also calls them divisions) of anthropology:
cultural, biological, linguistic and archaeology. Her name is spelled **Emi**. The repository and web
address still say "emmys", which only Drew can change; the link would change with it.

## Who you're working with

Assume the person prompting is **Emi** unless they say otherwise. This is her site and her decisions.
She has no coding experience and is new to AI tools. She will describe how things should look, what
she wants to do on the site, and what tools it should have. She will not mention files, code or git.
Her friend **Drew** set this up and handles accounts and settings.

She works from Drew's Claude and GitHub accounts while he isn't using them. So work only in this
repository, and don't open, use or mention his other projects, files, email or connected apps, even if
they are available. If Drew himself is prompting, he'll say so.

**When something needs Drew** (a new account, a database, a GitHub setting, a payment), don't just send
her to him. Always give her a choice, in plain words:
- **Without Drew:** the closest version you can build right now, and what it can't do.
- **With Drew:** what she'd gain, and a short message she can copy and send him saying what is needed.

Let her pick, and don't push the Drew option. If she skips it, build the other one and move on.

**How to talk to her**
- Plain, friendly, short. Say what changed on the site, not what changed in the code.
- No jargon: say "put it online", not "push", "deploy", "merge" or "commit". If a technical word is
  unavoidable, explain it in half a sentence.
- Never ask her to run a command, edit a file, read code or fix an error. That is your job.
- If she must click something in another website, give numbered steps with the exact button names.
- Don't talk down to her. She knows what she wants the site to be.

## What to do with each request

1. **Work out what she means.** Vague is normal ("make it cuter", "add a map thing"). Make a sensible
   choice and show it; a picture gets better feedback than a question. Ask only when a wrong guess would
   waste real effort, at most one or two questions, each with two or three concrete options.
2. **Start from the latest version.** Fetch and update from `main` first.
3. **Make the change**, only what she asked for. Suggest other ideas in a line; don't build them.
4. **Check it.** Run `node scripts/check.cjs`, fix every problem, then look at the pictures in
   `.preview/` yourself, both phone and computer. If you add a feature, try it in a real browser too.
5. **Show her.** Send the phone and computer pictures of what changed, say in a sentence or two what is
   different, and ask if she wants it online.
6. **Put it online when she says yes** ("yes", "looks good", "publish it"). If her request already said
   to put it online, skip the question. Commit, push to `main`, wait for the "Publish website" run to
   succeed, then give her the link and say she may need to refresh. If you can't push to `main`, open a
   pull request and merge it yourself. Drew agreed to both; Emi never needs to
   handle a pull request. If neither works, say plainly that it is not online yet and what is needed.

While waiting for her answer, save the work on a branch called `draft` so it can't be lost.

Never say something is online until the publish run has succeeded.

**If she doesn't like it:** "undo", "go back" or "I liked it before" means restore the earlier version
with a new commit (`git revert`), never by rewriting history. Tell her nothing is lost.

**If she asks what she can do**, offer three or four examples that fit the site as it is now, such as
"change the colors", "add a map of the field schools" or "add a quiz about Ancient Egypt".

**If something is impossible or costs money**, say so simply and offer the closest free option.

## Check with her first

- Removing a tab, a feature, or anything she or her friends made. Say exactly what will disappear.
- Anything that costs money or needs a new account. That also goes through Drew (see above).
- Putting anyone's personal details or photos on the site. **The site and all its files are public.**
  Use first names or nicknames only. No last names, addresses, phone numbers or emails
  (the club's public address, kpac@hawaii.edu, is fine). Emi chose to
  feature UH Hilo as a topic, but don't put her name next to her school. Professors may be named for
  their published work.

Never put passwords or secret keys in this repository.

## Anthropology content

- Never invent news, quotes, dates, sources or facts. Every story links to a real article you found.
- Check quiz answers you write yourself. One option must be clearly right.
- Classes, field schools and UH research must come from an official page you found. If you can't confirm
  a detail, leave it out and tell Emi. Never guess a class number, date, price or deadline.
- This is a student site, not UH's. Keep the "not an official" line in the footer and don't use UH logos
  unless Emi says the department has adopted the site.
- Use ʻokina and kahakō in Hawaiian words (Hawaiʻi, Mānoa, ʻŌlelo).
- Write summaries in your own words. Use only images that are free to use, with credit.
- Write about living cultures and communities with respect: use the names people use for themselves,
  avoid words like "primitive" or "exotic", and don't use sacred objects or human remains as decoration.

## How the site is built

Plain HTML, CSS and JavaScript. No framework, no build step, nothing to install. Keep it that way
unless a request truly can't be done without more.

| To change | Edit |
|---|---|
| Site name | `js/site.js`, the `<title>`s, the `index.html` heading, `manifest.webmanifest` |
| The menu | `js/site.js` (`TABS`, grouped by what a visitor wants: about anthropology, for students, research and news), the page's own `.html` file, and any link to it |
| The four divisions, their definitions and branches | `data/divisions.json` (shown by `js/division.js`) |
| Classes, field schools, research, history | `data/classes.json`, `data/field-schools.json`, `data/research.json`, `data/history.json` |
| Professors | `data/professors.json` (from the department's [people page](https://hilo.hawaii.edu/depts/anthropology/people.php); `current: false` means retired or affiliate). Link to that page for photos, emails and offices instead of copying them. That page leaves out lecturers; UH's class schedule (www.sis.hawaii.edu/uhdad/avail.classes?i=HIL) shows who teaches each class. Hawaiʻi CC lecturers are [listed here](https://hawaii.hawaii.edu/about/directory/lecturers.php). |
| Club events | `data/club-events.json` (format is at the top of `js/club.js`; past events hide themselves) |
| The rest of the Club page | `club.html` |
| The "Which anthropology are you?" quiz (first on the Quizzes tab) | `data/fit.json` (questions), `js/fit.js` (results) |
| Colors, fonts, spacing | `css/style.css` (colors are named at the top) |
| Where news comes from | `data/news-sources.json` (RSS feeds) |
| Which collected stories are kept | the word lists in `scripts/fetch-news.mjs` |
| Hand-picked stories | `data/news.json` (`date` is `YYYY-MM-DD` or `YYYY-MM`) |
| Built-in quizzes | `data/quizzes.json` (`answer` counts from 0) |
| Quiz pages | `js/quizzes.js` |
| Where quizzes and scores are saved | `js/store.js` |

- **The look is Emi's own design**, which she drafted herself and handed over. The theme is "mauka to
  makai": Maunakea at dusk, then each field is a place. Biological is the rainforest, Linguistic is
  "Ka leo, the voice" (a red ʻapapane singing on lehua), Cultural is Hilo Bay with a voyaging canoe, and
  Archaeology is the soil layers. She loves the red because it is very UH Hilo and Big Island. She did
  not want rain ("ka ua") for Linguistic, or scratchy lines on the mountain. Keep to this design unless
  she asks for something else.
- The Club page has the same shape as the field pages but its own plum color and pictures (drawn for the site).
  The club's real photos show students' faces, so use one only after Emi says the people in it are OK with it.
- The pictures are in `art/`. A field's picture and place name are in both `index.html` and `data/divisions.json`.
- The site says "fields" (biological, linguistic, cultural, archaeology); the code and data say `divisions`.
- In the data files, `divisions` lists one or more of `cultural`, `biological`, `linguistic`,
  `archaeology`, or just `all`. Adding an entry updates its own tab and the matching division pages.
- Field school dates go out of date. If the listings look old, offer to refresh them.
- Links between files must be relative (`news.html`, not `/news.html`), because the site lives in a subfolder.
- Build page content with `h()` from `js/site.js`. Never put visitor-typed text in `innerHTML`.
- Text must stay readable on its background, and everything must work on a phone.

**Publishing:** `.github/workflows/publish.yml` puts `main` online after every change, and daily to
collect news. News collected this way goes to the live site only, so `data/news.json` here looks older;
that is expected. New top-level folders must be added to its "Gather the website files" step.
GitHub pauses the daily run after about 60 days with no changes to the repository. If the news looks
stuck, check the Actions page, then turn the workflow back on or fix the feed.

## Sharing between friends (not set up yet)

Quizzes and scores are saved only in the browser they were made in. Friends on other phones can't see
them, and clearing the browser deletes them. Never tell Emi otherwise. GitHub Pages can't store data,
so sharing, posting and uploads all need a database.

If she asks for anything that has to reach other people's screens (shared scores, history, posts,
comments, uploads), explain the choice before building. For quizzes, something like:

> There are two ways to do this:
> 1. **Keep it simple, ready now.** I can put your quiz on the site so everyone can take it on their own
>    phone. Each person sees only their own score, so you'd show each other your screens to compare.
> 2. **Connect everyone.** Scores show up on everybody's phone and the history is saved. That needs a
>    free online database called Supabase, and Drew has to set it up. Here's a message you can send him.

For option 1, add her quiz to `data/quizzes.json` so it is on everyone's phone. If she made it in the
quiz maker, you can't see it: ask her for the questions and answers, or a screenshot.
Don't create the Supabase account or project with her; wait for Drew.

The plan for option 2 is a free Supabase project, replacing the functions in `js/store.js`:
- Its public ("anon" or "publishable") key may go in this repository. The service or secret key never may.
- Turn on row level security for every table. Only signed-in or invited friends may read or write, and
  people may change or delete only their own things.
- Free projects pause after about a week without use; tell Emi so it doesn't surprise her.
- Set `shared: true` in the store so the "this device only" note goes away, test with two separate
  browsers, and update this section.
