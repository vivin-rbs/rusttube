# RustTube

A self-hosted YouTube clone with a **Rust** backend and a 1:1 dark-mode YouTube frontend (`#0f0f0f` theme, same-tab watch view, pill player controls, interactive menus, and upload modal).

## Features

- **Dark-mode YouTube UI**: Responsive home grid, collapsible sidebar drawer, sticky category filter chips, and search bar.
- **Same-tab Watch View**: Clicking any video switches smoothly to the watch player and right-hand "Up Next" sidebar without opening a new tab.
- **Interactive Player Controls**: Play/pause, mute/unmute, seekable progress bar, Autoplay toggle, Subtitles/CC toggle, Theater mode, Fullscreen, and keyboard shortcuts (`Space`/`K`, `M`, `T`, `F`).
- **Channel & Action Bar**: Working Subscribe, Like/Dislike counter, Share (copies link), Hype, Download, and toast notifications.
- **Top Navbar Menus**: Working `+ Create` dropdown with an Upload Video modal, Notifications dropdown (with "Mark all read"), and Account menu.
- **Rust Backend**: Serves static frontend assets and manages routes and local video storage (`routes.rs`, `storage/`).

## Project Structure

```text

rusttube/
├── Cargo.toml
├── Cargo.lock
├── src/
│   ├── main.rs
│   ├── routes.rs
│   └── db.rs
├── static/
│   ├── index.html
│   ├── styles.css
│   └── app.js
└── storage/          # Local media/video storage