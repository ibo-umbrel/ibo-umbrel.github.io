---
title: "The Shift: a voxel climb across floating sky islands"
description: A tour of The Shift, my Unity 6 game where you mine and build your way from the lowest sky island to the summit before the stars come out.
date: 2026-12-04
tags: [game, unity, voxel, gamedev]
cover: ../../assets/images/presentations/the-shift/cover.webp
---

![The Shift title screen: the block-built title over the floating meadow](../../assets/images/presentations/the-shift/01-title.webp)

**Climb from the lowest island to the highest, before the stars come out.**

---

## What is The Shift?

A first-person voxel game about a world of floating islands over a sea of clouds, lit gold by a setting sun.

You start on a small meadow far below. High above, a column of light rises from the ruins on the highest island.

| | |
| --- | --- |
| Version | 1.2.0 |
| Platforms | Web (WebGL 2), Windows 10/11, Linux |
| Play time | About 5 to 10 minutes for a first climb |
| Players | Single player, or up to 5 over LAN |

---

## Mine, build, climb

Mine the islands for blocks, then build your way up: bridges across the gaps, stairs up the cliffs.

![Mining a block on the meadow](../../assets/images/presentations/the-shift/04-mining.webp)

---

## The goal is always in sight

- The column of light on the summit is visible from the very first frame
- A compass ribbon and an altitude gauge point the way without any words
- Island names appear the first time you land on each one
- Watch your step: falling off an island is a long way down

---

## The climb

1. **The meadow** (52 m): teaches mining and building outward
2. **Ochre steps:** one placed block makes a stair
3. **The old bridge:** planks with two broken stretches
4. **The falls:** a two-tier waterfall and seven-block cliffs
5. **Skyglass Hollow:** a lantern-lit cave spiral in the dark
6. **Drift stones:** small floating rocks to hop between
7. **The hanging garden:** a big tree and more tufts
8. **The grand stair and the summit** (146 m)

---

## The meadow

Where every climb starts: flowers, two trees, a spring and three tufts.

![The meadow where every climb starts](../../assets/images/presentations/the-shift/03-the-meadow.webp)

---

## The falls

A two-tier waterfall pouring into the clouds, and cliffs that need stairs or a pillar.

![The two-tier waterfall pouring into the clouds](../../assets/images/presentations/the-shift/05-the-falls.webp)

---

## Skyglass Hollow

A change of pace: no building, just a dark spiral tunnel lit by pale crystals.

![The crystal-lit cave of Skyglass Hollow](../../assets/images/presentations/the-shift/06-skyglass-hollow.webp)

---

## The sky whale

Enormous and harmless, it rises out of the clouds and swims between the islands with a small garden on its back.

![The sky whale passing between the islands](../../assets/images/presentations/the-shift/02-sky-whale.webp)

---

## Tufts

Small moss creatures that watch you, come closer if you keep still, and scatter if you rush them.

![A tuft watching the player](../../assets/images/presentations/the-shift/07-a-tuft.webp)

---

## The long fall

Falling off an island is a long way down.

![Falling from an island toward the sea of clouds](../../assets/images/presentations/the-shift/08-the-long-fall.webp)

---

## Sunset into night

Over seven minutes the light shifts from gold to violet to a starry night with a moon and a faint aurora.

![The summit at night under the stars](../../assets/images/presentations/the-shift/09-night-summit.webp)

---

## The summit is not the end

New in 1.2.0, in single player:

- The sky whale arrives at the summit, crusted with a dark blight
- **Hollowmere, the Tenant**, a parasite rooted in its back, rises out of the crust
- A fight in three phases: its eyes, its brood, and the whale itself
- Free the whale, then fly it up through the column of light for the ending

---

## How it's made

Everything is made in code or in a Blender script. No imported art or audio.

- **World:** a 224 x 192 x 224 voxel volume with light baked into every vertex
- **Textures:** 25 block textures painted pixel by pixel in code
- **Shaders:** hand-written URP HLSL for blocks, water, sky and clouds
- **Models:** the whale, tufts and pickaxe built by a Blender script
- **Audio:** every sound and note synthesised at startup

---

## Controls

| Action | Input |
| --- | --- |
| Walk / jump | W A S D / Space |
| Run | Hold Ctrl, or double-tap W |
| Mine / place a block | Hold left mouse / right mouse |
| Choose a block | 1 to 9, or the mouse wheel |
| Sneak (never walk off an edge) | Shift |
| Torch on or off | F |

---

## Play it

Windows (installer or zip), Linux (AppImage, .deb or zip) and the web.

- Downloads: [github.com/ibo-umbrel/TheShift/releases](https://github.com/ibo-umbrel/TheShift/releases)
- itch.io: [iboumbrel.itch.io](https://iboumbrel.itch.io/)

**Thanks for watching!**
