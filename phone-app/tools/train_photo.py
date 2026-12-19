"""Reproduce the local classifier. Supply public thumbnails by Commons ID, never user photos."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys

import numpy as np
from PIL import Image, ImageOps

HERE = Path(__file__).resolve().parent
cache = Path(sys.argv[1]).resolve()
rows = json.loads((HERE / 'photos.json').read_text('utf8'))
train = [row for row in rows if row['split'] == 'train']
labels = ['meat', 'fish', 'egg', 'cheese', 'other']
features = []
for row in rows:
    photo = cache / f"{row['id']}.jpg"
    if hashlib.sha256(photo.read_bytes()).hexdigest() != row['sha256']:
        raise ValueError(f'Unexpected file {photo}')
    with Image.open(photo) as img:
        img = ImageOps.exif_transpose(img).convert('RGBA')
        pixels = ImageOps.fit(img, (224, 224), method=Image.Resampling.BILINEAR)
        photo.with_suffix('.rgba').write_bytes(pixels.tobytes())

subprocess.run(['node', HERE/'photo_features.cjs', cache, 'extract'], check=True)
for row in train:
    base = cache / f"{row['id']}.rgba"
    x = np.fromfile(str(base)+'.f32', dtype='<f4')[:1280].astype(float)
    rgb = np.fromfile(base, dtype='uint8').reshape(-1, 4)[:, :3].astype(int)
    hist = np.bincount((rgb//32) @ [64, 8, 1], minlength=512)
    features.append(np.r_[x / np.linalg.norm(x), np.sqrt(hist / (2 * len(rgb)))])

X = np.array(features)
Y = np.eye(5)[[labels.index(row['label']) for row in train]]
W = X.T @ np.linalg.solve(X @ X.T + .35 * np.eye(len(X)), Y)
spec = HERE.parent/'vision.json'
model = json.loads(spec.read_text('utf8'))
model.setdefault('userDefinedMetadata', {})['animalHead'] = np.rint(W * 100000).astype(int).flatten().tolist()
spec.write_text(json.dumps(model, separators=(',', ':')) + '\n', encoding='utf8')
subprocess.run(['node', HERE/'photo_features.cjs', cache, 'evaluate'], check=True)
