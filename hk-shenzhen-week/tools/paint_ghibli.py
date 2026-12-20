#!/usr/bin/env python3
"""Paint 28-selfie.jpg as a Ghibli still, then animate it with Veo.

Two Vertex AI calls, both from the same source photo:

    still  gemini-3-pro-image (Nano Banana Pro, "global")  -> assets/images/full/28-ghibli.jpg
    film   veo-3.1-generate-001 (us-central1, 8s, i2v)     -> assets/video/28-ghibli.mp4

Requirements: an application-default Google login with Vertex access
(`gcloud auth application-default login`), ffmpeg, and - on a network where
Google is not directly reachable - a local HTTP proxy.  Override with env:
GOOGLE_CLOUD_PROJECT, PROXY.

    python3 tools/paint_ghibli.py            # still only, in /tmp
    python3 tools/paint_ghibli.py --video    # still + 8s film, then install assets
"""
import base64, json, os, subprocess, sys, time, urllib.request, urllib.error
from pathlib import Path

PROJECT = os.environ.get("GOOGLE_CLOUD_PROJECT", "graphite-ally-445108-k3")
PROXY = os.environ.get("PROXY", "http://127.0.0.1:7890")
ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets/images/full/28-selfie.jpg"
TMP = Path("/tmp/ghibli")
IMG_OUT = ROOT / "assets/images/full/28-ghibli.jpg"
VID_OUT = ROOT / "assets/video/28-ghibli.mp4"
POSTER_OUT = ROOT / "assets/video/28-ghibli-poster.jpg"

STYLE = (
    "Reimagine this photograph as a finished key frame from a Studio Ghibli hand-painted animated film "
    "(Hayao Miyazaki / Kazuo Oga art direction). Traditional cel animation: gouache and watercolour background "
    "painted on paper, flat matte colour on the characters with soft cel shading, thin hand-inked contour lines "
    "that vary in weight, and gentle film grain. Faces should be stylised and simplified the way Ghibli draws "
    "adults - warm, friendly, big smiles - while staying recognisable as these four men, left to right: "
    "(1) very short buzzcut, thin metal glasses, laughing wide, plain black t-shirt; "
    "(2) round face, glasses, gentle smile, very short dark thinning hair with a high bare forehead, "
    "cream fleece zip jacket with blue trim, navy cross-body bag; "
    "(3) taller, short light-brown hair, glasses, warm smile, black zip-collared polo shirt, arm around friend two; "
    "(4) long flowing dark hair, dark beard and moustache, big smile, black t-shirt. "
    "Setting: the empty corridor of a conference centre late in the evening - folding partition panels, "
    "a ceiling vent and one warm downlight above their heads, painted with loving detail, dust motes drifting "
    "in the lamplight, a window at the far left showing blue night. "
    "Palette: amber lamplight against teal and indigo shadows. Mood: cosy, nostalgic, the end of a long good day. "
    "Wide 16:9 composition with room on both sides; all four men fully in frame. "
    "Full-bleed artwork, no text, no logo, no watermark, no border, no black frame."
)

MOTION = (
    "Bring this painted still gently to life as a very subtle 2D animated hold from a Ghibli film. "
    "Locked-off camera - no zoom, no pan, no push-in, framing unchanged from start to end. "
    "Only quiet, small life: the four friends blink at different moments, breathe, and their smiles soften "
    "and widen slightly; a few strands of the long-haired man's hair drift; the fleece jacket shifts a little. "
    "The ceiling downlight flickers softly and dust motes float through the warm beam; the night window stays blue. "
    "Motion is 5 percent of the frame at most - it must still look like the same painting at the end. "
    "Keep every face, hairstyle, expression and pose exactly as drawn."
)

NEGATIVE = (
    "zoom, camera movement, camera shake, dolly, pan, new people, extra limbs, distorted faces, melted faces, "
    "photorealism, 3D render, text, watermark, scene change, colour shift, extreme motion"
)


def token() -> str:
    env = dict(os.environ, HTTPS_PROXY=PROXY, HTTP_PROXY=PROXY)
    return subprocess.check_output(
        ["gcloud", "auth", "application-default", "print-access-token"], text=True, env=env).strip()


def post(url: str, body: dict) -> dict:
    opener = urllib.request.build_opener(
        urllib.request.ProxyHandler({"http": PROXY, "https": PROXY}))
    req = urllib.request.Request(
        url, data=json.dumps(body).encode(),
        headers={"Authorization": f"Bearer {token()}", "Content-Type": "application/json"})
    try:
        return json.load(opener.open(req, timeout=300))
    except urllib.error.HTTPError as e:
        sys.exit(f"HTTP {e.code}: {e.read().decode()[:1200]}")


def model_url(location: str, model: str) -> str:
    return (f"https://aiplatform.googleapis.com/v1/projects/{PROJECT}"
            f"/locations/{location}/publishers/google/models/{model}")


def still(dst: Path) -> Path:
    resp = post(f"{model_url('global', 'gemini-3-pro-image')}:generateContent", {
        "contents": [{"role": "user", "parts": [
            {"text": STYLE},
            {"inline_data": {"mime_type": "image/jpeg",
                             "data": base64.b64encode(SRC.read_bytes()).decode()}},
        ]}],
        "generationConfig": {
            "responseModalities": ["IMAGE"],
            "imageConfig": {"aspectRatio": "16:9", "imageSize": "2K"},
        },
    })
    for part in resp["candidates"][0]["content"]["parts"]:
        if "inlineData" in part:
            dst.write_bytes(base64.b64decode(part["inlineData"]["data"]))
            return dst
    sys.exit("no image in response")


def film(still_png: Path, dst: Path) -> Path:
    base = model_url("us-central1", "veo-3.1-generate-001")
    job = post(f"{base}:predictLongRunning", {
        "instances": [{
            "prompt": MOTION,
            "image": {"bytesBase64Encoded": base64.b64encode(still_png.read_bytes()).decode(),
                      "mimeType": "image/png"},
        }],
        "parameters": {"aspectRatio": "16:9", "durationSeconds": 8, "resolution": "720p",
                       "personGeneration": "allow_adult", "negativePrompt": NEGATIVE},
    })
    name = job["name"]
    print("veo:", name)
    while True:
        time.sleep(15)
        job = post(f"{base}:fetchPredictOperation", {"operationName": name})
        if job.get("done"):
            break
    if "error" in job:
        sys.exit(json.dumps(job["error"])[:1200])
    video = job["response"]["videos"][0]
    dst.write_bytes(base64.b64decode(video["bytesBase64Encoded"]))
    return dst


def ffmpeg(*args: str) -> None:
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


def install(raw: Path, src: Path) -> None:
    """Poster jpg + a ping-pong loop so the plate breathes without a hard cut."""
    TMP.mkdir(exist_ok=True)
    fwd, rev, loop = TMP / "fwd.mp4", TMP / "rev.mp4", TMP / "loop.mp4"
    ffmpeg("-i", str(raw), "-an", "-c:v", "libx264", "-profile:v", "high",
           "-pix_fmt", "yuv420p", "-crf", "25", "-movflags", "+faststart", str(fwd))
    ffmpeg("-i", str(fwd), "-vf", "reverse", "-an", "-c:v", "libx264",
           "-profile:v", "high", "-pix_fmt", "yuv420p", "-crf", "25", str(rev))
    listing = TMP / "list.txt"
    listing.write_text(f"file '{fwd}'\nfile '{rev}'\n")
    ffmpeg("-f", "concat", "-safe", "0", "-i", str(listing), "-c", "copy",
           "-movflags", "+faststart", str(loop))
    VID_OUT.parent.mkdir(parents=True, exist_ok=True)
    VID_OUT.write_bytes(loop.read_bytes())
    ffmpeg("-i", str(VID_OUT), "-frames:v", "1", "-vf", "scale=1280:-2", "-q:v", "4", str(POSTER_OUT))
    for variant, side, quality in (("full", 1600, 80), ("mid", 900, 72)):
        subprocess.run(["magick", str(src), "-resize", f"{side}x{side}>", "-strip",
                        "-interlace", "JPEG", "-quality", str(quality),
                        str(ROOT / "assets/images" / variant / "28-ghibli.jpg")], check=True)


def main() -> None:
    TMP.mkdir(exist_ok=True)
    png = TMP / "still.png"
    still(png)
    # the model leaves a black band top and bottom - crop back to 16:9
    subprocess.run(["magick", str(png), "-crop", "2651x1489+50+24", "+repage",
                    "-resize", "2560x1440", str(png)], check=True)
    print("still:", png)
    if "--video" in sys.argv:
        raw = TMP / "veo.mp4"
        film(png, raw)
        print("film:", raw)
        install(raw, png)
        print("wrote", VID_OUT, POSTER_OUT, IMG_OUT)


if __name__ == "__main__":
    main()
