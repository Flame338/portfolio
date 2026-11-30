---
title: TE-001
line: A Raspberry Pi media player for CD, tape, AirPlay and Bluetooth
language: Python
status: in-progress
updated: 2026-11-16
featured: false
keywords: [raspberry, pi, media, player, cd, tape, airplay, bluetooth, hardware, ansible]
numbers:
  - value: 20 of 20
    caption: simulated power cuts recovered cleanly with the system disk set to read-only.
  - value: "396"
    caption: tests passing in a Linux container.
  - value: "0"
    caption: runs on real hardware so far.
summary: A Raspberry Pi media player for CD, tape, AirPlay and Bluetooth. I don't have the Pi yet, so for now it runs on a virtual device, where it recovered from 20 out of 20 simulated power cuts with the system disk set to read-only.
---

## What it is

TE-001 is a Raspberry Pi media player. It switches between CD, tape, a music library, Spotify, AirPlay and Bluetooth. You control it with buttons, and it has a small OLED screen.

It is written in Python, and an Ansible playbook, a repeatable setup script, configures the Pi.

## Testing without hardware

I don't have the Pi yet, so these test setups stand in for it.

| test setup                           | result           |
| ------------------------------------ | ---------------- |
| unit tests on Windows                | 370 passed       |
| tests in a Linux container           | 396 passed       |
| setup script in an ARM64 container   | 66 checks passed |
| full system run in a virtual machine | 80 passed        |

I also tested cutting power to the virtual machine. It recovered 20 of 20 times with the system disk set to read-only, and 5 of 5 times with it writable. Running the playbook a second time changes nothing.

## What's left

None of it has run on a real Pi. Everything hardware-specific is marked unverified.
