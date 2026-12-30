#!/usr/bin/env python3
"""
Procedural New Year 2027 Wish Tree generator (pure Python stdlib).

Generates an animated, glowing SVG wish tree with:
- Recursive organic trunk & branches
- Twinkling golden, lilac, and coral fairy-light blossoms
- Gently falling sparkler petals
- Shimmering topper star wishing Happy New Year 2027

Usage:
    python3 scripts/generate_newyear_tree.py
"""

from __future__ import annotations

import math
import random
from pathlib import Path

OUT_PATH = Path(__file__).resolve().parent.parent / "public" / "newyear-tree.svg"

# Fixed seed so every run produces the same balanced tree silhouette
RNG = random.Random(2027)

PALETTE = [
    "#f6c453",  # champagne gold
    "#fde68a",  # warm starlight
    "#c084fc",  # festival lilac
    "#f472b6",  # rose blossom
    "#fb7185",  # coral glow
    "#ffffff",  # sparkle white
]

branches: list[str] = []
blossoms: list[str] = []
falling: list[str] = []


def add_branch(x1: float, y1: float, angle_deg: float, length: float, depth: int, width: float) -> None:
    rad = math.radians(angle_deg)
    x2 = x1 + math.cos(rad) * length
    y2 = y1 - math.sin(rad) * length

    branches.append(
        f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" '
        f'stroke="#6b4436" stroke-width="{width:.2f}" stroke-linecap="round" />'
    )

    # Scatter glowing New Year blossoms near the outer branches
    if depth <= 3:
        count = 4 if depth == 1 else 2
        for _ in range(count):
            bx = x2 + RNG.uniform(-16, 16)
            by = y2 + RNG.uniform(-16, 16)
            r = RNG.uniform(3.2, 7.2) if depth == 1 else RNG.uniform(2.4, 5.2)
            color = RNG.choice(PALETTE)
            delay = RNG.uniform(0.0, 2.8)
            dur = RNG.uniform(1.8, 3.6)
            opacity = RNG.uniform(0.7, 0.98)
            blossoms.append(
                f'<circle cx="{bx:.1f}" cy="{by:.1f}" r="{r:.1f}" fill="{color}" opacity="{opacity:.2f}">'
                f'<animate attributeName="opacity" values="{opacity:.2f};0.35;{opacity:.2f}" '
                f'dur="{dur:.2f}s" begin="{delay:.2f}s" repeatCount="indefinite" />'
                f"</circle>"
            )

    if depth <= 1:
        return

    # Asymmetric festive canopy spread
    left_angle = angle_deg + RNG.uniform(18, 29)
    right_angle = angle_deg - RNG.uniform(18, 29)
    scale_l = RNG.uniform(0.71, 0.81)
    scale_r = RNG.uniform(0.71, 0.81)
    next_w = max(1.4, width * 0.68)

    add_branch(x2, y2, left_angle, length * scale_l, depth - 1, next_w)
    add_branch(x2, y2, right_angle, length * scale_r, depth - 1, next_w)

    if depth >= 4 and RNG.random() > 0.35:
        mid_angle = angle_deg + RNG.uniform(-10, 10)
        add_branch(x2, y2, mid_angle, length * 0.72, depth - 1, next_w * 0.9)


def build_falling_petals(count: int = 18) -> None:
    for _ in range(count):
        x = RNG.uniform(90, 410)
        y = RNG.uniform(80, 260)
        r = RNG.uniform(2.5, 4.8)
        color = RNG.choice(["#f6c453", "#f472b6", "#c084fc", "#fde68a"])
        dur = RNG.uniform(4.2, 7.2)
        delay = RNG.uniform(0.0, 5.0)
        drift = RNG.uniform(-32, 32)
        falling.append(
            f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{color}" opacity="0.85">'
            f'<animateTransform attributeName="transform" type="translate" '
            f'values="0 0; {drift:.1f} 170" dur="{dur:.2f}s" begin="{delay:.2f}s" repeatCount="indefinite" />'
            f'<animate attributeName="opacity" values="0;0.9;0" dur="{dur:.2f}s" begin="{delay:.2f}s" repeatCount="indefinite" />'
            f"</circle>"
        )


def build_svg() -> str:
    add_branch(250, 412, 90, 86, depth=6, width=14.0)
    build_falling_petals(20)

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 460" role="img" aria-label="Glowing New Year 2027 Wish Tree generated with Python">
  <defs>
    <radialGradient id="canopyGlow" cx="50%" cy="38%" r="45%">
      <stop offset="0%" stop-color="#f6c453" stop-opacity="0.34" />
      <stop offset="52%" stop-color="#a855f7" stop-opacity="0.22" />
      <stop offset="100%" stop-color="#140c29" stop-opacity="0" />
    </radialGradient>
    <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="3.2" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>

  <!-- Ambient canopy aura -->
  <circle cx="250" cy="195" r="190" fill="url(#canopyGlow)" />

  <!-- Ground shadow hill -->
  <ellipse cx="250" cy="414" rx="115" ry="14" fill="rgba(246,196,83,0.18)" />
  <ellipse cx="250" cy="416" rx="76" ry="8" fill="rgba(20,12,41,0.45)" />

  <!-- Recursive branches -->
  <g>
    {"".join(branches)}
  </g>

  <!-- Twinkling blossoms & fairy lights -->
  <g filter="url(#glow)">
    {"".join(blossoms)}
  </g>

  <!-- Topper New Year star -->
  <g transform="translate(250, 56)" filter="url(#glow)">
    <path d="M0,-26 L6,-8 L24,-6 L10,6 L14,24 L0,14 L-14,24 L-10,6 L-24,-6 L-6,-8 Z" fill="#fde047">
      <animateTransform attributeName="transform" type="scale" values="0.94;1.08;0.94" dur="2.2s" repeatCount="indefinite" />
    </path>
    <circle cx="0" cy="0" r="6" fill="#ffffff" />
  </g>

  <!-- Falling sparkler petals -->
  <g>
    {"".join(falling)}
  </g>

  <!-- Subtle bottom caption -->
  <text x="250" y="446" text-anchor="middle" fill="#fde68a" font-family="Georgia, serif" font-size="14" letter-spacing="2" opacity="0.9">
    MAKE A 2027 WISH
  </text>
</svg>
'''


def main() -> None:
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(build_svg(), encoding="utf-8")
    print(f"Generated {OUT_PATH} ({len(branches)} branches, {len(blossoms)} blossoms)")


if __name__ == "__main__":
    main()
