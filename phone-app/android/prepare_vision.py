"""Rebuild local inference assets from the pinned files in android/build."""
import hashlib
import json
import math
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
BUILD = ROOT / "android" / "build"


def verified(name, digest):
    data = (BUILD / name).read_bytes()
    if hashlib.sha256(data).hexdigest().upper() != digest:
        raise ValueError(f"Unexpected SHA-256 for {name}")
    return data


spec = json.loads(verified("model.json", "62C47D7F217D49A68528EA88D4BBBF1B09D0A13892EEFF14B3E41FF6878DE099"))
group, = spec["weightsManifest"]
digests = [
    "A37058241CA33E2427683001D5CC00A2164A41C07D7373B435594C0E7319DD68",
    "8DA74E0230284F5028A979D2BD652EC569943BCB19E45FF027A923E718E75D11",
    "B7C206E89FB85FEC5FE18A1BF5E0B4AA5D9C502636B60930BF1F1DAE58CA9BD1",
    "109DEB891CB50DB7DEA8C70BFD2E37E0DB38DE9891F63A8D5F40633645F4017D",
]
raw = b"".join(verified(name, digest) for name, digest in zip(group["paths"], digests, strict=True))
output = bytearray()
offset = 0
for tensor in group["weights"]:
    assert tensor["dtype"] == "float32"
    a = np.frombuffer(raw, "<f4", math.prod(tensor["shape"]), offset)
    offset += a.nbytes
    if a.size >= 2048:
        low = float(a.min())
        scale = (float(a.max()) - low) / 255 or 1.0
        tensor["quantization"] = dict(min=low, scale=scale, dtype="uint8")
        a = np.rint((a - low) / scale).clip(0, 255).astype("uint8")
    output.extend(a.tobytes())
assert offset == len(raw)
group["paths"] = ["vision.bin"]
tf = verified("tf.js", "300DFAE273D20B4046F46A06D735688F03675A807561E9BCB5F664EB2F3D2831")
# Retain the offline classifier trained with this pinned backbone.
if (ROOT / "vision.json").exists():
    previous = json.loads((ROOT / "vision.json").read_text(encoding="utf-8"))
    if "userDefinedMetadata" in previous:
        spec["userDefinedMetadata"] = previous["userDefinedMetadata"]
(ROOT / "vision.json").write_text(json.dumps(spec, separators=(",", ":")) + "\n", encoding="utf-8")
(ROOT / "vision.bin").write_bytes(output)
(ROOT / "tf.js").write_bytes(tf)
(ROOT / "LICENSE-TF").write_bytes((BUILD / "tf-license").read_bytes())
print(f"MobileNet V2: {len(output):,} bytes")
