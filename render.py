#!/usr/bin/env python3
"""
Deterministic slice-glitch reveal renderer for the Weave mark.
Re-runnable with identical output for a given SEED.
"""

import os
import math
import subprocess
import numpy as np
from PIL import Image, ImageDraw
import imageio_ffmpeg

# ==============================================================================
# TUNABLE PARAMETERS
# ==============================================================================
SEED = 20261206
FPS = 30
TOTAL_FRAMES = 39            # 1.30s at 30fps
SETTLED_TAIL_FRAMES = 3      # Final 3 frames (F37-F39) are 100% static/settled
STRIP_COUNT = 18             # Varied horizontal strips across the mark
MAX_OFFSET_RATIO = 0.28      # Peak horizontal offset relative to mark width
STAGGER_WINDOW = 0.26        # Staggered start/settle window across strips
SETTLE_START = 0.40          # Normalized time when ease-out settle begins
SUPERSAMPLE = 4              # 4x supersampling for crisp anti-aliased edges
MARK_WIDTH_FRAC = 0.50       # Mark width = 50% of canvas width

# Strict Palette (Cream, Green, Charcoal only)
CREAM = (245, 242, 235)      # #F5F2EB
GREEN = (72, 89, 75)         # #48594B
CHARCOAL = (44, 48, 46)      # #2C302E

# Mark SVG geometry (viewBox 0 0 345 190)
VB_W, VB_H = 345.0, 190.0
PATH_PTS = [(16.0, 158.0), (172.0, 32.0), (329.0, 158.0), (172.0, 107.0)]
STROKE_W = 14.0
APEX_PT = (172.0, 32.0)
APEX_R = 14.0

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")
FRAMES_DIR = os.path.join(OUT_DIR, "frames")
WEBM_FRAMES_DIR = os.path.join(OUT_DIR, "_webm_frames")
FIVE_EIGHT_FRAMES_DIR = os.path.join(OUT_DIR, "_5x8_frames")


def draw_capsule(draw, p1, p2, width, color_rgba):
    draw.line([p1, p2], fill=color_rgba, width=int(round(width)))
    r = width / 2.0
    for px, py in (p1, p2):
        draw.ellipse([px - r, py - r, px + r, py + r], fill=color_rgba)


def rasterize_mark(target_w, color_rgb, supersample=1):
    """Rasterize the Weave mark (path + apex circle) at high resolution with transparent background."""
    w = int(round(target_w * supersample))
    h = int(round(w * (VB_H / VB_W)))
    scale = w / VB_W
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    col = (*color_rgb, 255)

    pts = [(x * scale, y * scale) for x, y in PATH_PTS]
    sw = STROKE_W * scale
    for i in range(len(pts)):
        draw_capsule(draw, pts[i], pts[(i + 1) % len(pts)], sw, col)

    ax, ay = APEX_PT[0] * scale, APEX_PT[1] * scale
    ar = APEX_R * scale
    draw.ellipse([ax - ar, ay - ar, ax + ar, ay + ar], fill=col)
    return img


def ease_out_cubic(u):
    u = min(1.0, max(0.0, u))
    return 1.0 - (1.0 - u) ** 3


def compute_strip_layout(mark_h, rng):
    """Split mark_h into STRIP_COUNT varied-height horizontal strips."""
    weights = rng.uniform(0.65, 1.55, size=STRIP_COUNT)
    # Slightly finer strips in the upper/middle section like the reference
    weights[: STRIP_COUNT // 2] *= 0.85
    heights = np.maximum(1, np.round(weights / weights.sum() * mark_h).astype(int))
    diff = mark_h - int(heights.sum())
    heights[-1] += diff
    strips = []
    y = 0
    for idx, sh in enumerate(heights):
        strips.append((idx, y, y + int(sh)))
        y += int(sh)
    return strips


def build_strip_profiles(strips, rng):
    """Assign deterministic stagger, direction, and jitter frequencies per strip."""
    profiles = []
    n = len(strips)
    for idx, y0, y1 in strips:
        # Upper strips activate slightly earlier, matching 4-3.mp4
        norm_y = idx / max(1, n - 1)
        start_t = norm_y * (STAGGER_WINDOW * 0.55)
        settle_start_t = SETTLE_START + norm_y * (STAGGER_WINDOW * 0.65)
        direction = 1.0 if (idx % 2 == 0) else -1.0
        if rng.random() < 0.25:
            direction *= -1.0
        amp_scale = rng.uniform(0.45, 1.0)
        freq = rng.uniform(2.2, 4.2)
        phase = rng.uniform(0.0, math.tau)
        profiles.append({
            "idx": idx,
            "y0": y0,
            "y1": y1,
            "start_t": start_t,
            "settle_start_t": settle_start_t,
            "direction": direction,
            "amp_scale": amp_scale,
            "freq": freq,
            "phase": phase,
        })
    return profiles


def strip_offset_px(frame_idx, prof, max_offset_px):
    """Compute exact horizontal pixel offset for one strip at frame_idx (0-based)."""
    active_limit = TOTAL_FRAMES - SETTLED_TAIL_FRAMES
    if frame_idx >= active_limit:
        return 0

    t = frame_idx / float(active_limit - 1)  # 0.0 -> 1.0 across active frames
    if t < prof["start_t"]:
        return 0

    # Ramp-up envelope from start_t to peak
    if t < prof["settle_start_t"]:
        u = (t - prof["start_t"]) / max(1e-6, prof["settle_start_t"] - prof["start_t"])
        env = ease_out_cubic(u)
    else:
        # Monotonic ease-out settle to 0 (no overshoot)
        u = (t - prof["settle_start_t"]) / max(1e-6, 1.0 - prof["settle_start_t"])
        env = 1.0 - ease_out_cubic(u)

    # Staggered glitch oscillation (stepped sideways shifts)
    jitter = math.sin(t * math.tau * prof["freq"] + prof["phase"])
    raw = prof["direction"] * prof["amp_scale"] * (0.55 + 0.45 * jitter) * env * max_offset_px
    return int(round(raw))


def render_sequence(canvas_w, canvas_h, out_dir, transparent=False):
    os.makedirs(out_dir, exist_ok=True)
    rng = np.random.default_rng(SEED)

    mark_w = int(round(canvas_w * MARK_WIDTH_FRAC))
    hi_mark = rasterize_mark(mark_w, GREEN, supersample=SUPERSAMPLE)
    hi_mw, hi_mh = hi_mark.size

    hi_cw = canvas_w * SUPERSAMPLE
    hi_ch = canvas_h * SUPERSAMPLE
    # Optical center (mark slightly above geometric center by 1% of height)
    base_x = (hi_cw - hi_mw) // 2
    base_y = (hi_ch - hi_mh) // 2 - int(round(hi_ch * 0.01))

    strips = compute_strip_layout(hi_mh, rng)
    profiles = build_strip_profiles(strips, rng)
    max_offset_hi = int(round(hi_mw * MAX_OFFSET_RATIO))

    bg_rgba = (0, 0, 0, 0) if transparent else (*CREAM, 255)

    for f in range(TOTAL_FRAMES):
        canvas = Image.new("RGBA", (hi_cw, hi_ch), bg_rgba)
        active_limit = TOTAL_FRAMES - SETTLED_TAIL_FRAMES

        if f >= active_limit:
            # Settled tail: composite the un-sliced mark cleanly (zero seams)
            canvas.alpha_composite(hi_mark, (base_x, base_y))
        else:
            for prof in profiles:
                y0, y1 = prof["y0"], prof["y1"]
                dx = strip_offset_px(f, prof, max_offset_hi)
                strip_img = hi_mark.crop((0, y0, hi_mw, y1))
                dest_x = max(0, min(hi_cw - hi_mw, base_x + dx))
                canvas.alpha_composite(strip_img, (dest_x, base_y + y0))

        final = canvas.resize((canvas_w, canvas_h), Image.Resampling.LANCZOS)
        if not transparent:
            final = final.convert("RGB")
        final.save(os.path.join(out_dir, f"frame_{f + 1:03d}.png"), "PNG")


def encode_videos():
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()

    # 1. 4:3 MP4 (800x600, H.264, yuv420p, crf 16, 30fps)
    subprocess.run([
        ffmpeg, "-y", "-framerate", str(FPS),
        "-i", os.path.join(FRAMES_DIR, "frame_%03d.png"),
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16",
        "-movflags", "+faststart",
        os.path.join(OUT_DIR, "weave-reveal-4x3.mp4")
    ], check=True, capture_output=True)

    # 2. 5:8 MP4 (750x1200, H.264, yuv420p, crf 16, 30fps)
    subprocess.run([
        ffmpeg, "-y", "-framerate", str(FPS),
        "-i", os.path.join(FIVE_EIGHT_FRAMES_DIR, "frame_%03d.png"),
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16",
        "-movflags", "+faststart",
        os.path.join(OUT_DIR, "weave-reveal-5x8.mp4")
    ], check=True, capture_output=True)

    # 3. Transparent WebM (VP9 with alpha yuva420p, 4:3, no background)
    subprocess.run([
        ffmpeg, "-y", "-framerate", str(FPS),
        "-i", os.path.join(WEBM_FRAMES_DIR, "frame_%03d.png"),
        "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-crf", "16", "-b:v", "0",
        os.path.join(OUT_DIR, "weave-reveal-transparent.webm")
    ], check=True, capture_output=True)


def export_static_marks():
    # 2048px wide transparent PNGs (green + charcoal)
    hi_green = rasterize_mark(2048, GREEN, supersample=2)
    hi_green.resize((2048, round(2048 * VB_H / VB_W)), Image.Resampling.LANCZOS).save(
        os.path.join(OUT_DIR, "weave-mark.png"), "PNG"
    )
    hi_charcoal = rasterize_mark(2048, CHARCOAL, supersample=2)
    hi_charcoal.resize((2048, round(2048 * VB_H / VB_W)), Image.Resampling.LANCZOS).save(
        os.path.join(OUT_DIR, "weave-mark-charcoal.png"), "PNG"
    )


def build_contact_sheet():
    indices = [1, 5, 10, 14, 19, 25, 32, 39]
    sheet = Image.new("RGB", (800 * 4, 600 * 2), CREAM)
    for i, idx in enumerate(indices):
        im = Image.open(os.path.join(FRAMES_DIR, f"frame_{idx:03d}.png"))
        sheet.paste(im, ((i % 4) * 800, (i // 4) * 600))
    sheet.resize((1600, 600), Image.Resampling.LANCZOS).save(
        os.path.join(OUT_DIR, "contact_sheet_8.png"), "PNG"
    )


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    export_static_marks()
    render_sequence(800, 600, FRAMES_DIR, transparent=False)
    render_sequence(750, 1200, FIVE_EIGHT_FRAMES_DIR, transparent=False)
    render_sequence(800, 600, WEBM_FRAMES_DIR, transparent=True)
    encode_videos()
    build_contact_sheet()
    print("Done! All outputs generated in:", OUT_DIR)


if __name__ == "__main__":
    main()
