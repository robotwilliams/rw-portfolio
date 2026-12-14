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

## What happens when you visit

Say you go to `/about`.

1. A tiny script in the page head picks the scenery before anything is drawn. Otherwise you would see one background flash into another.
2. The boot screen plays. Any key or tap skips it. The real desktop is already loaded underneath and it just can't be clicked yet.
3. The desktop looks at the address and sees `/about` so the About window is open when the boot screen goes away.
4. The window shows a little loading bar while it asks the server for its words.

After that you are on a desktop. Opening another window does not load a new page or change the address. The addresses are there so you can send somebody a link straight to a window. `/work/evron` opens Work with the Evron project on top of it.

## The trick that holds it together

Next.js wants every address to have its own page. I want every address to show the same desktop. `ConditionalLayout.tsx` sorts that out. If the address belongs to the portfolio it ignores the page and shows `RetroDesktop`. Anything else like `/admin` gets its normal page.

It has one catch. What the pages in `src/app/about`, `src/app/work`, `src/app/services` and `src/app/contact` draw never reaches the screen. They are there so the address exists and so search engines get a title. If you want to change what a window says then go to the markdown or `src/components/WindowContent.tsx`.

## Windows

`RetroDesktop.tsx` keeps one list of open windows. Each entry looks like this:

```ts
{
  id: "/about",
  title: "About",
  icon: "about",
  content: <WindowContent page="about" />,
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

## How it stays pixel art

Pixel art falls apart fast if you are careless with it. These are the rules.

- Art is made small and shown at exactly twice its size. A 16 pixel icon is 32 on screen.
- Corners are stepped. No rounded corners and no soft shadows.
- Window and button edges are small SVG files in `public/images/frames`. CSS stretches the sides and leaves the corners alone.
- Colors come from the list at the top of `globals.css`. Teal is for the computer itself like title bars and buttons. Purple is for headings inside a window.
- The pixel font is for labels. Anything you have to sit and read is in a normal font.

On very big monitors the whole scene is drawn larger so it does not look like a postage stamp.

## Phones

Dragging windows around a phone is no fun so I don't make you. On a small screen a window fills the space above the taskbar and the icons sit in a row along the top.

The stuff inside a window looks at the width of its window and not the width of the screen. Make the Work window skinny on a big monitor and the folders rearrange the same way they do on a phone.

If your device asks for less motion then the clouds stop and the boot screen holds still.

## Changing the words

Most of it is in `content`. The top of each page file has the heading and intro for its window.

```
content/
  pages/       about.md, services.md, contact.md and privacy.md
  portfolio/   one file for each project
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

The email address, social links and the rest of the note are in `src/lib/site.ts`. There is a Resume button too. It stays hidden until you put `resume.pdf` in `public` and set `RESUME_URL` in that same file.

### Editing from the browser

Go to `/admin` and log in. You can edit the About, Services, Contact and Privacy pages and any project that already exists. New projects start as a file.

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

You can skip all of them if you never open `/admin`. Vercel only picks up a changed setting on the next deploy.

## Counting visits

Vercel Analytics and Google Analytics both count visits on the live site. Google Analytics loads through Google Tag Manager and the container id is in `src/lib/site.ts`. If you copy this project then swap it for your own. `TagManager.tsx` loads it and keeps its cookies off in Europe. The site also sends it `window_open`, `email_click`, `email_copy` and `generate_lead`, and never what anyone typed. The Privacy window in the Start menu tells visitors what gets counted so keep `content/pages/privacy.md` true if this changes.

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
public/images/         Icons, scenes, clouds and project photos
src/
  app/
    layout.tsx         Fonts, page info and the scene script
    globals.css        Nearly all of the look
    boot.css           The boot screen
    admin/             The editor
    api/content/       Project list for the editor
    api/admin/         Login and saving
  components/
    RetroDesktop.tsx   Icons, window list, Start menu and taskbar
    RetroWindow.tsx    One window frame
    WindowContent.tsx  About, Work, Services and Contact
    ProjectWindow.tsx  One project
    ImageViewer.tsx    The photo window
    ContactPage.tsx    Email, links, form and the Seattle clock
    DesktopSky.tsx     Sky, clouds and ground
    DesktopHelper.tsx  The robot with the note
    BootScreen.tsx     The startup screen
  lib/
    window-layout.ts   Window sizes, positions and stacking
    scenes.ts          Picks the scenery
    markdown.ts        Reads the content folder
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
