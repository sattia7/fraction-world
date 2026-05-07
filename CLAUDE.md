# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview
Fraction World is an educational offline HTML5 application designed for students to learn fractions through interactive mini-games. It uses a single-page-like navigation structure across multiple HTML files and persists student progress (XP, Level, Badges, Stars) using `localStorage`.

## High-Level Architecture
The project follows a decoupled structure where HTML defines the layout, CSS handles the "kid-friendly" modern UI, and a central JavaScript file (`app.js`) manages both state and game logic.

- **State Management**: Centralized in a `state` object in `app.js`, synced to `localStorage` via `APP_STORAGE_KEY`.
- **Navigation**: Standard HTML linking between `index.html` (landing), `dashboard.html` (student hub), `game.html` (dynamic game engine), and `teacher.html` (admin portal).
- **Game Engine**: The `game.html` file acts as a shell. `app.js` reads the `active_game` from `localStorage` and injects the specific game logic and DOM elements into the `#game-area` container.
- **Gamification Loop**: 
    - `addXP()` $\rightarrow$ Updates level and checks for the 'master' badge.
    - `updateStars()` $\rightarrow$ Tracks high scores per game and unlocks specific achievement badges.

## Development Commands
As a static client-side project, there is no build process, compiler, or test suite.

- **Run/Test**: Open any `.html` file in a modern web browser.
- **Verification**: Manually verify UI/UX and game logic by refreshing the browser after changes.
- **Data Reset**: Use the "Reset All Progress" button in `teacher.html` to clear `localStorage` during testing.
