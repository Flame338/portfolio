---
title: TE-001
line: Raspberry Pi media player for CD, tape, AirPlay, and Bluetooth
language: Python
status: in-progress
updated: 2026-11-16
featured: false
keywords: [raspberry, pi, media, player, cd, tape, airplay, bluetooth, hardware, ansible]
numbers:
  - value: 20 of 20
    caption: simulated power cuts recovered on a read-only root filesystem
  - value: "396"
    caption: tests passing in a Linux container
  - value: "0"
    caption: runs on real hardware so far
summary: Python- and Ansible-based media player targeting Raspberry Pi, currently verified in containers and VMs while waiting on hardware.
---

## What it is

Switches between CD, tape, local music library, Spotify, AirPlay, and Bluetooth using physical buttons and a small OLED screen. Application logic is written in Python, and an Ansible playbook handles repeatable Pi provisioning.

## Testing without hardware

| test setup                           | result           |
| ------------------------------------ | ---------------- |
| unit tests on Windows                | 370 passed       |
| tests in a Linux container           | 396 passed       |
| setup script in an ARM64 container   | 66 checks passed |
| full system run in a virtual machine | 80 passed        |

In the VM, cutting power recovered cleanly 20 of 20 times with the system disk read-only and 5 of 5 times with it writable. Running the Ansible playbook a second time is idempotent (no changes).

## What's left

Everything hardware-specific remains marked unverified until it runs on a physical Pi.
