---
name: face-swap
description: Free local face swap in a video from 1+ reference photos (InsightFace inswapper + GFPGAN, CPU). Builds a FULL/FRONT/SIDE reference sheet, swaps the face, upscales to HD, cleans the original audio and adds a soft background bed. Use when the user sends a video and reference images to replace a face.
---

# Face swap (local, no API key)

Workflow:
1. User sends the video first, then reference images (1, 2, 3 or more). Save them under the scratchpad.
2. Confirm consent: the reference face must be the user's own or someone who agreed. Refuse non-consensual, sexual or defamatory swaps of real people.
3. If models are missing, run `bash tools/faceswap/install.sh`.
4. Reference sheet: `python3 tools/faceswap/swap.py sheet --refs r1.jpg r2.jpg r3.jpg --out sheet.jpg`. Show it to the user.
5. Preview 3 s: `python3 tools/faceswap/swap.py video --video in.mp4 --refs ... --out preview.mp4 --duration 3`.
6. Full render: same command without `--duration`. Options:
   - `--target largest|all|match --target-ref face_in_video.jpg` chooses which face is replaced.
   - `--height 1080` sets the output height (it never downscales).
   - `--bgm music.mp3 --bg-volume 0.12` uses the user's music. Otherwise a soft ambient pad is synthesized; `--no-ambient` turns it off.
7. Send the result with SendUserFile.

CPU speed is roughly 1–3 frames/s, so a 30 s clip at 30 fps takes several minutes. Run long renders in the background.
