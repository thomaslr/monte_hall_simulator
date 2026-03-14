# Monty Hall Paradox Simulator

## Overview
An educational and highly visual web application designed to demonstrate the Monty Hall paradox. The application features a playful theme and scales smoothly from step-by-step interactive manual gameplay all the way up to "warp speed" simulations utilizing multi-core processing via Web Workers.

## Target Audience
Students, educators, and anyone interested in probability and statistics.

## Core Features
1. **Classic 3-Door Paradigm**: Adheres to the standard setup (1 winning car, 2 losing goats).
2. **Playful Theme**: Engaging visual design, animations, and potentially sound effects to make learning fun.
3. **Modes of Operation**:
   - **Interactive Manual Mode**: The user actively plays the game. They click a door, the host opens a goat door, and the user is prompted to "Switch" or "Stick" to experience the mechanics firsthand.
   - **Visual Demo (Auto-Run)**: The system plays automatically for demonstration. The visual speed and animations accelerate as the number of simulations increases.
   - **Turbo Warp Speed Mode**: Triggers after a threshold (e.g., 100 runs). Visual animations decouple from the simulation engine, displaying a "hyperspace" or "warp" animation while background Web Workers use maximum CPU resources (multi-threading) to churn through massive numbers of simulations.
4. **Real-time Statistics Dashboard**:
   - Total number of runs.
   - Outcomes (Win / Loss).
   - Comparative Win Rate: "Always Switch" vs. "Always Stick" strategies clearly visualized.
5. **Multi-core Architecture**: The underlying simulation engine uses Web Workers to spread the computational load across multiple CPU cores, calculating thousands to millions of runs per second without locking up the visual UI thread.

## Technology Stack
- **Frontend Framework**: React
- **Language**: TypeScript
- **Styling**: Modern CSS / CSS Modules / tailwind (depending on preference) for animations and playful UI
- **Concurrency / Simulation Engine**: Native Browser Web Workers for multi-threaded processing.
