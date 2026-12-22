# IEM Hub // REV 01

![IEM Hub Screenshot](assets/screenshot.png)
![IEM Hub App View](assets/screenshot2.png)

Hey, this is my interactive web dashboard for pairing IEMs with DACs and comparing frequency response curves, wrapped in a Teenage Engineering TP-7 inspired UI :)

## Why I made this

I built this so I could quickly check how much power (mW / Vrms) different IEMs need to hit a target SPL, see if a standard dongle can drive them, and visually compare their tuning curves in one clean workspace.

## What's in here

- **TP-7 Intro Sequence** — custom SVG field recorder with a spinning tape wheel, live OLED clock, and tactile Play button transition
- **DAC Pairing Calculator** — select up to 3 IEMs, slide your target SPL (85–125 dB), and get live mW, Vrms, and dongle compatibility readouts
- **Frequency Response Comparison** — interactive Chart.js log-scale graph (20Hz–20kHz) with 1kHz normalization toggle and color-coded legend chips
- **Light / Dark Themes** — CSS variable theming with a live dot-grid canvas background

## How to run it locally

1. Clone the repo to your machine:
   ```bash
   git clone [https://github.com/Ghost8911/iem-hub.git](https://github.com/Ghost8911/iem-hub.git)
## AI Usage
I used Gemini to help design the SVG TP-7 recorder layout, troubleshoot CSS/JS styling and animations, and wire up the DAC power math and Chart.js frequency response graph.   