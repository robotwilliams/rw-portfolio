# robotOS

This is my portfolio. It lives at [robotwilliams.com](https://robotwilliams.com) and it pretends to be a computer.

Most portfolios are a white page with a grid on it. I like old operating systems and pixel art so I built a desktop instead. You get a boot screen and icons and a Start menu. My work sits in folders and you open them the same way you opened folders back then.

The joke only works if it behaves like a real desktop. So the windows drag and resize and stack. The clock tells the right time. The sky outside goes dark at night.

Here is how it all works.

## Run it

You need Node 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site and reloads when you save |
| `npm run build` | Makes the real build |
| `npm start` | Runs that build |
| `npm run lint` | Checks the code style |
| `npm test` | Runs the tests |

It is a Next.js app with React and TypeScript. Tailwind handles small layout bits and nearly all of the look is plain CSS. There is no database. The words live in markdown files.

## How a word gets to the screen

```
content/pages/about.md
  -> src/lib/markdown.ts      reads the file and makes HTML
  -> src/app/layout.tsx       passes every page, project and video to the desktop
  -> WindowContent.tsx        puts the HTML in a window
  -> RetroDesktop.tsx         opens that window
```

All of it arrives with the first page, so a window opens without waiting. It also means search engines get the real words without running any code.

## What happens when you visit

Say you go to `/about`.

1. A tiny script in the page head picks the scenery before anything is drawn. Otherwise you would see one background flash into another.
2. The boot screen plays, once per visit. Open a new tab to see it again. Any key or tap skips it. The real desktop is already loaded underneath and it just can't be clicked yet.
3. The desktop looks at the address and sees `/about` so the About window is open when the boot screen goes away.
4. The words came with the page, so the window has them right away.

After that you are on a desktop. Opening another window does not load a new page or change the address. The addresses are there so you can send somebody a link straight to a window. `/work/evron` opens Work with the Evron project on top of it.

## The trick that holds it together

Next.js wants every address to have its own page. I want every address to show the same desktop. `ConditionalLayout.tsx` sorts that out. If the address belongs to the portfolio it ignores the page and shows `RetroDesktop`. Anything else like `/admin` gets its normal page.

It has one catch. What the pages in `src/app/about`, `src/app/work`, `src/app/services`, `src/app/videos` and `src/app/contact` draw never reaches the screen. They are there so the address exists and so search engines get a title. If you want to change what a window says then go to the markdown or `src/components/WindowContent.tsx`.

## Windows

`RetroDesktop.tsx` keeps one list of open windows. Each entry looks like this:

```ts
{
  id: "/about",
  title: "About",
  icon: "about",
  content: <PageLayout>...</PageLayout>,
  isMinimized: false,
  zIndex: 4,
}
```

Nearly everything on screen comes from that list. The windows are drawn from it and so are the taskbar buttons.

- **Opening** adds an entry. If the window is already open it comes to the front instead.
- **Stacking** is just counting. Every time you open or click a window it takes the next number from `nextZIndex()`. The highest number is on top and that one is the active window.
- **Minimizing** hides the window but keeps it in the list. That is why a half written message is still there when you bring it back.
- **Closing** takes it off the list.

`RetroWindow.tsx` is the frame around one window. It does the dragging and resizing. The sums for size and position are in `src/lib/window-layout.ts` away from React so they are easy to test.

Windows can open other windows. A folder in Work opens a project and a photo in the project opens the image viewer. They do it through `DesktopContext` which hands `openWindow` and `closeWindow` to anything on the desktop.

A small robot looks over the taskbar in the bottom corner. That is `DesktopHelper.tsx`. Click it and it holds up a note about what I'm doing lately. Click anywhere else or press Escape and the note goes away.

The 404 page uses the same list. It is a desktop with one window marked `isDialog` so it fits its message and can't be dragged.

## The sky

Two things decide what is behind the windows.

**The scene** is a meadow, a city or a sea. `src/lib/scenes.ts` picks one on each load. It saves the last one in your browser so you never get the same scene twice in a row. The pick goes on the `<html>` tag as `data-scene` and the CSS does the rest. Only the art for that scene gets downloaded.

**The time** comes from your own clock:

| Hours | Sky |
| --- | --- |
| 6am to noon | Morning |
| Noon to 6pm | Afternoon |
| 6pm to 10pm | Evening |
| 10pm to 6am | Night |

Each hill or building is a flat cut out shape. The CSS fills it with a color for the time of day and lays shading on top. One set of art covers all four skies. The city gets lit windows in the evening. The sea gets a lighthouse. If you stay up late enough you might catch a shooting star.

Want to see a certain scene? Add it to the address like `/?scene=sea`.

The clouds are separate pictures at three distances. The close ones are bigger and drift faster.

## The weather

If it is raining where you are then it rains on the desktop.

1. Vercel adds a visitor's rough location to each request.
2. `src/app/api/weather/route.ts` rounds it to about 10 km and asks [Open-Meteo](https://open-meteo.com/) for the weather there. It needs no key and never sees the visitor's internet address.
3. `src/lib/weather.ts` turns the answer into one of these.

| Weather | What you see |
| --- | --- |
| Sunny, cloudy, or clear at night | Nothing new |
| Fog | Low banks that drift over the ground |
| Rain, sleet, hail | Darker clouds over the sun and something falling |
| Snow | The same, with snow on the hills and roofs |
| Cold | Frost on the hills and roofs |

It sits on top of the time of day and never changes the sky colors. A small icon opens a window with the temperature and the place, like Seattle, WA or Bristol, UK. The icon sits in the top corner, and above the taskbar on a phone. It checks again every half hour. If the lookup fails then none of it shows and you get the plain sky.

Want to play with it? Open Controls, which is in the next section.

Falling weather is two see-through tiles in `public/images/weather`, a far one and a near one. The CSS slides each by exactly one tile so it loops without a seam.

With `npm run dev` you get the weather in Seattle.

## The small programs

Three windows are programs and not pages. They have no address and nothing in them is saved.

| Program | What it does |
| --- | --- |
| Calculator | Plain sums, tips and a scientific mode that draws graphs |
| Paint | A 48 by 36 pixel canvas with undo |
| Controls | Changes the weather, the time and the scene |

The little arrow by the clock lists all three. In the Start menu, Calculator and Paint are in the Tools folder and Controls has its own row.

Controls starts on Live, which means your real weather and your own clock. Pick something else and the sky changes behind the window. A refresh goes back to live. The weather icon always shows the real weather, whatever you pick.

To add a setting to Controls:

1. Add it to `Scenery` in `DesktopContext.ts`. Leaving it out means live.
2. Add a `Control` row in `Controls.tsx`.
3. Read it from `DesktopContext` in the part it changes. `DesktopSky.tsx` does this for the weather and the time.

To add a program, put it in `tools` at the top of `RetroDesktop.tsx`. That gives it a place in the Tools folder and by the clock.

## Videos

The Videos window is a small media player. It has chunky buttons, a seek bar and a green clock that shows how far along you are. Tall, wide or square, a video always shows whole.

Nothing downloads until you press play. Until then you only get the cover picture. Pick a row in the playlist and it plays right away. With only one video there is no playlist and no previous or next button. When a video ends the player stops there and does not start the next one.

| Key | What it does |
| --- | --- |
| Space or K | Play and pause |
| Left and right arrows | Back and forward 5 seconds |
| M | Mute |
| F | Full screen |

The keys work while you are in the Videos window. The arrows need a video that has started, and on the volume slider they change the volume.

The picture gives up height first, so it and the buttons fit in the window together. `--around` in the Videos part of `globals.css` is the height of everything that isn't the picture. It is set once for normal windows and again for each short size, so change them all if you change the header or the buttons.

The videos are too big for the repo, so they sit in Vercel Blob. Each one has a small markdown file that points to it. Add them in the browser, which is in [Editing from the browser](#editing-from-the-browser).

## The art direction

The idea is a home computer from the 16 and 32-bit years that somebody kept in good shape. It should feel warm and a little funny but never get in the way of reading. The scenery is playful. The windows are tidy. The words are plain.

Three things keep it from falling apart:

- **One grid.** Art is made small and shown at exactly twice its size. A 16 pixel icon is 32 on screen. Nothing is scaled to an odd size or blurred.
- **One light.** Windows and buttons are bright along the top left and dark along the bottom right, as if they share a lamp.
- **One job per color.** If something is teal then it belongs to the computer. If it is purple then it belongs to the page.

Corners are stepped. There are no rounded corners and no soft shadows.

## The design system

The colors and fonts are variables at the top of `globals.css`. Use those and not new values.

| Color | Variable | Used for |
| --- | --- | --- |
| Dark purple | `--ink` | Text, outlines and labels |
| Cream | `--paper` | The page inside a window |
| Lilac | `--lilac` | Window headers |
| Purple | `--purple` | Headings and the main button |
| Teal | `--teal` | Title bars, links and anything the computer owns |
| Warm gray | `--face` | The taskbar and plain buttons |
| Yellow | `--sun` | Minimize, the featured tab and focus rings on the desktop |
| Red | `--red` | Close |

| Font | Used for |
| --- | --- |
| Wheaton Capitals | The big name and the headings |
| Jersey 10 | Icon labels, buttons and title bars |
| IBM Plex Sans | Anything you sit and read |
| VT323 | The boot screen |
| Digital-7 | The clock |

The shared parts:

- **`PixelIcon`** draws an icon by name at 32 or 64 pixels.
- **`PixelGlyph`** draws the tiny arrows and checks inside buttons.
- **`VintageButton`** is every button. Links that look like buttons borrow its classes.
- **`PageLayout`** and **`ContentSection`** give every window the same header and headings. The icon and the title line up along the top.
- **Frames** are small SVG files in `public/images/frames`. CSS stretches the sides and leaves the corners alone.

`globals.css` holds the desktop and `boot.css` holds the boot screen. Tailwind is for small one-off layout bits.

On very big monitors the whole scene is drawn larger so it does not look like a postage stamp.

### Adding an icon

1. Draw it at 32 by 32 and again at 16 by 16, with the dark outline and the colors above.
2. Save them as `name.png` and `name-16.png` in `public/images/icons`.
3. Add the name to `IconName` in `PixelIcon.tsx`.
4. If a window header uses it and there are empty rows above the art, add them to `BLANK_ROWS` in `PageLayout.tsx`.

## Adding a window

Say you want one at `/notes`.

1. Write `content/pages/notes.md` with a title and a description at the top.
2. Add `notes` to `DesktopContent` in `src/types/index.ts` and to `getDesktopContent` in `src/lib/markdown.ts`.
3. Add it to `getApps` in `WindowContent.tsx`. That gives it a desktop icon and a place in the Start menu.
4. Add `src/app/notes/page.tsx` with the title and description for search engines.
5. Add `/notes` to the list in `ConditionalLayout.tsx`. Skip this and the page comes up blank.
6. Add it to `src/app/sitemap.ts`, and to `AdminDashboard.tsx` if you want to edit it in the browser.

## Phones

Dragging windows around a phone is no fun so I don't make you. On a small screen a window fills the space above the taskbar and the icons sit in a row along the top. Controls stays small so you can watch the sky change above it.

The stuff inside a window looks at the width of its window and not the width of the screen. Make the Work window skinny on a big monitor and the folders rearrange the same way they do on a phone.

If your device asks for less motion then the clouds and the weather stop and the boot screen holds still.

## Keyboards and screen readers

Every icon, menu and window button works from the keyboard and shows a clear focus ring. Escape closes menus, the robot's note and the weather. Windows have names, the desktop can't be reached until the boot screen is done, and decorative art is hidden from screen readers.

## Changing the words

Most of it is in `content`. The top of each page file has the heading and intro for its window.

```
content/
  pages/       about.md, services.md, videos.md, contact.md and privacy.md
  portfolio/   one file for each project
  videos/      one file for each video
```

A project file has its facts at the top and the write up below:

```markdown
---
title: "Project Name"
description: "One line about it."
slug: "project-name"
category: "Web Development"
client: "Client Name"
duration: "3 months"
date: "2024-01-15"
featured: false
live_url: "https://example.com"
github_url: ""
technologies: ["React", "TypeScript"]
gallery:
  - src: "/images/Projects/example.png"
    alt: "Home page"
    width: 1200
    height: 900
---

The write up goes here.
```

Drop a new file in `content/portfolio` and it shows up in Work. Name the file after the slug. Newest projects come first. `featured: true` puts a yellow tab on the folder and the robot's note links to it. So feature one project at a time.

Projects come in four categories so far: Web Development, Design, Print and Product Design. A project can have more than one, separated by commas, like `category: "Print, Design"`. Each one gets counted in Work. Every project that isn't a website also gets Design. A Web Development project with no `live_url` shows a grayed out No Live Link button, which covers older sites that are gone. Other categories just leave the button out.

Project photos go in `public/images/Projects` named `project-<slug>-1.jpg`, `-2.jpg` and so on, in the order they show up. Keep them 1280 pixels or less on the long side with the metadata stripped. Photos are cropped to 4:3 in the grid and shown whole in the viewer, so put the important part near the top.

The email address, social links and the rest of the note are in `src/lib/site.ts`. There is a Resume button too. It stays hidden until you put `resume.pdf` in `public` and set `RESUME_URL` in that same file.

### Editing from the browser

Go to `/admin` and log in. You can edit the About, Services, Videos, Contact and Privacy pages and any project that already exists. New projects start as a file. The Videos page only shows its title and description, so leave its big text box empty.

Videos are the one thing you can add and delete there too:

1. Press Add Video and pick an MP4 (H.264) up to 100 MB. That is the format every browser can play. iPhones save `.mov` files, so export those first.
2. Pause on the frame you want as the cover.
3. Give it a title, a date and a line or two, then save.

The browser sends the file straight to Vercel Blob, because a request to the site can't be bigger than 4.5 MB. Then it saves `content/videos/<title>.md`:

```markdown
---
title: Eggnog
date: '2026-12-25'
src: https://...
poster: https://...
width: 960
height: 720
duration: 34.7
---
A line or two about it.
```

To swap a file or its cover, delete the video and add it again. Deleting on the live site removes the files too. On your computer it only removes the markdown, because the live site still plays the files.

The free Vercel plan holds 1 GB and sends out 10 GB a month. Go over that and the videos stop for 30 days, so keep the files small.

Saving does one of two things:

- **On your computer** with `npm run dev` it writes the markdown file.
- **On the live site** it commits the file to GitHub. That commit starts a deploy and the change is up once it finishes.

The login is checked on the server. It gives you a signed cookie that lasts a day. Change the password and everyone is logged out.

## Settings

Put these in a file called `.env.local` on your computer. On Vercel they go in the project's environment variables. Never commit them.

| Name | What it is for |
| --- | --- |
| `ADMIN_USERNAME` | Login for `/admin` |
| `ADMIN_PASSWORD` | Login for `/admin` |
| `GITHUB_TOKEN` | Lets the live editor save. It needs write access to this repo |
| `GITHUB_REPO` | Where to save. Defaults to this repo |
| `GITHUB_BRANCH` | Which branch. Defaults to `main` |
| `BLOB_READ_WRITE_TOKEN` | Lets the editor upload and delete videos. Vercel adds it when you connect a public Blob store |

You can skip all of them if you never open `/admin`. Vercel only picks up a changed setting on the next deploy.

## Being found

Every address has its own title and description in its `page.tsx`. Project pages build theirs from the project file. The rest is small:

- Search should land people on the main pages: home, About, Work, Services, Videos and Contact. So project pages tell search engines not to list them (`robots` in `src/app/work/[slug]/page.tsx`), they're left out of the sitemap, and their outside links are `nofollow`.
- `src/app/sitemap.ts` lists the main pages and Privacy.
- `src/app/robots.ts` points search engines at the sitemap.
- Old blog addresses under `/posts/` from the site before this one send people to Work for good (`redirects` in `next.config.js`), so links out there still land somewhere.
- Vercel gives every site its own address too. That one sends people to robotwilliams.com, so there is only one copy of the site for search engines to find.
- `JsonLd.tsx` describes the site, each video and me in the format search engines read. Keep it to things the site already says.
- `opengraph-image.png` beside a page is the picture people see when they share the link.
- `favicon.ico`, `icon.png` and `apple-icon.png` in `src/app` are the logo in browser tabs, search results and on iPhones. `src/app/manifest.ts` is what Android and desktop browsers use when somebody saves the site as an app. Its larger logos are `rw-logo.png` and `rw-logo-maskable.png` in `public/images`. If the logo changes, replace all five.
- `public/f9b99413f508a2a78d49eb63fbed5966.txt` is the IndexNow key. It lets the site tell Bing, Yandex and others about changed pages. Keep the file name and its contents the same.

## Counting visits

Vercel Analytics and Google Analytics both count visits on the live site. Google Analytics stays off while you work with `npm run dev`.

`TagManager.tsx` loads Google Tag Manager, which loads Google Analytics. The container id is in `src/lib/site.ts`. If you copy this project then swap it for your own.

Opening a window is not a page view, so the site sends a few events of its own:

| Event | When it is sent |
| --- | --- |
| `window_open` | A window opens. `window_name` says which one and `opened_from` says where it was opened from: another window, the Start menu, the tray menu or the desktop. `open_number` says if it was the first, second or third one they opened since the page loaded. Photo windows are left out |
| `window_time` | A window has been in front for 10 seconds, 30 seconds, 1 minute or 3 minutes while the tab was showing. `window_name` and `seconds` say which |
| `project_interest` | A project window has been in front for 30 seconds. `project` says which one |
| `window_halfway` | Somebody scrolls to the middle of a window. `window_name` says which one. Windows that show the middle right away are left out |
| `window_read` | Somebody scrolls to the end of a window. `window_name` says which one. Windows too short to scroll are left out |
| `button_click` | Somebody presses a button with a `data-track` name. `button_name` is that name and `source_window` says where it was |
| `app_use` | Somebody first uses Paint, the Calculator or Controls after opening it. `app` says which one |
| `boot_skip` | Somebody skips the start-up screen |
| `boot_finish` | The start-up screen plays to the end |
| `rapid_clicks` | Somebody clicks three times fast in one spot. `button_name` and `source_window` say what and where. Paint, the Calculator, photos, the video player and text are left out |
| `dead_click` | Somebody clicks a tag or category card, which look like buttons but do nothing. `button_name` and `source_window` say which and where |
| `text_copy` | Somebody copies text. `source_window` says where. The text is never sent |
| `image_view` | A project photo opens. `project` and `image_number` say which one |
| `video_play` | A video starts. `video` says which one. Carrying on after a pause is not counted again |
| `video_finish` | A video plays to the end. `video` says which one |
| `scenery_change` | Somebody picks a setting in Controls. `setting` and `setting_value` say which |
| `start_menu_open` | The Start menu opens |
| `email_click` | Somebody clicks the email address. `source_window` says which window it was in |
| `email_copy` | Somebody copies the email address. `source_window` says which window it was in |
| `form_blocked` | The contact form stops a send. `form_problem` is the first thing to fix, like `email empty` |
| `generate_lead` | Somebody fills in the contact form and their email app is asked to open |
| `web_vitals` | The browser reports a Core Web Vitals speed score. `metric_name`, `metric_value` and `metric_rating` say which, how much and how good |
| `site_error` | A script on the site breaks. Tag Manager sends this one by itself, with `error_message` |

Send events with `track()` from `src/lib/track.ts`. It clears the details of the last event first, because Tag Manager remembers them. Add any new detail to the list there.

Photo windows go by their project, like `SKIMS photos`, because their titles are only file names.

Google Analytics also counts outbound link clicks, file downloads and starting the contact form by itself.

To count a new button, give it a short, fixed `data-track` name, like `data-track="Paint: Clear"`. Never use text that changes, such as a place name. Buttons that open a window usually don't need one, because `opened_from` already says where they were.

Nothing anyone types is ever sent. A new event needs a tag in Tag Manager, and each new field a custom dimension in Google Analytics, before it shows up there. The Site interactions report in Google Analytics shows all of it in one place. Contact form sends, email link clicks and project interest are marked as key events.

Visitors in the European Economic Area, the UK and Switzerland get no Google cookies, because the site has no cookie banner. The admin pages are never counted by Google.

The Privacy window in the Start menu tells visitors all of this, so keep `content/pages/privacy.md` true if any of it changes.

## Putting it live

Vercel watches this repo. Push to `main` and it goes live. Push any other branch and you get a preview link.

Nothing runs the tests for you before that happens. So before you push:

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```

## Where things are

```
content/               The words
public/fonts/          The display and clock fonts
public/images/         Icons, scenes, clouds, window frames and project photos
src/
  app/
    layout.tsx         Fonts, page info and the scene script
    globals.css        Nearly all of the look
    boot.css           The boot screen
    admin/             The editor
    api/content/       Project list for the editor
    api/admin/         Login, saving and video uploads
    api/weather/       The weather near the visitor
  components/
    RetroDesktop.tsx   Icons, window list, Start menu and taskbar
    RetroWindow.tsx    One window frame
    MenuFolder.tsx     The Tools folder in the Start menu
    WindowContent.tsx  About, Work, Services, Videos and Contact
    ProjectWindow.tsx  One project
    ImageViewer.tsx    The photo window
    VideoPlayer.tsx    The media player and its playlist
    ContactPage.tsx    Email, links, form and the Seattle clock
    PageLayout.tsx     The header and sections inside a window
    DesktopSky.tsx     Sky, clouds, weather and ground
    WeatherReadout.tsx The weather icon and its window
    Calculator.tsx     Sums, tips and graphs
    Paint.tsx          The pixel canvas
    Controls.tsx       Changes the sky from a window
    DesktopHelper.tsx  The robot with the note
    usePopup.ts        Opens and closes the note and the weather
    BootScreen.tsx     The startup screen
    TagManager.tsx     Google Tag Manager and its cookie rules
    JsonLd.tsx         Facts for search engines
  lib/
    window-layout.ts   Window sizes, positions and stacking
    scenes.ts          Picks the scenery
    weather.ts         Names the weather
    markdown.ts        Reads the content folder
    content-files.ts   Saves to the content folder, or to GitHub from the live site
    video-file.ts      Checks a video and takes its cover before the upload
    boot.ts            Remembers that the boot screen has played
    site.ts            Email, links and the robot's note
tests/                 Set out the same way as src
```

If you want to read the code then start with `RetroDesktop.tsx`. Once the window list makes sense the rest falls into place.

## Good to know

- The contact form opens your own email app with the message filled in. There is no mail server behind it.
- Tailwind throws away CSS it can't find a use for. It looks for whole class names so write `ground-back` in full. Building it like `ground-${layer}` loses the styles.
- Markdown headings in a project drop two levels because they sit under headings the window already has.
- `/vintage-buttons` shows every button style on one page.

## Say hello

robwilliamsdeveloper@gmail.com or [@robotwilliams](https://github.com/robotwilliams) on GitHub.
