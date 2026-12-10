# Builds the portrait cut-outs from the owner's original photo, at its NATIVE resolution
# (no downscale, no upscale; the original is never modified).
#   public/me-cutout.png   lossless PNG with alpha (desktop)
#   public/me-cutout.webp  high-quality WebP with alpha (mobile, smaller download)
# Setup: python -m venv .venv && .venv/Scripts/pip install "rembg[cpu]" pillow scipy numpy
# Run:   .venv/Scripts/python scripts/make-cutout.py [source] [model]
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
from rembg import remove, new_session

src = sys.argv[1] if len(sys.argv) > 1 else "assets-src/me-original.png"
model = sys.argv[2] if len(sys.argv) > 2 else "isnet-general-use"

im = Image.open(src).convert("RGB")
a0 = np.array(im)
# strip solid-black letterbox rows (a screenshot artefact); pure crop, no resampling
rows = np.where(a0.max(axis=(1, 2)) > 14)[0]
im = im.crop((0, rows[0], im.width, rows[-1] + 1))
print("source", im.size)

session = new_session(model)
cut = remove(
    im, session=session, alpha_matting=True,
    alpha_matting_foreground_threshold=240,
    alpha_matting_background_threshold=12,
    alpha_matting_erode_size=6,
).convert("RGBA")

r, g, b, a = cut.split()
arr = np.array(a)

# keep only the main subject (drops stray caption text and specks)
labels, n = ndimage.label(arr > 40)
if n > 1:
    sizes = ndimage.sum(np.ones_like(arr), labels, range(1, n + 1))
    keep = 1 + int(np.argmax(sizes))
    arr[(labels != keep) & (arr > 0)] = 0

# solid body: fill enclosed holes, force the interior to full opacity (soft edge band stays)
solid = ndimage.binary_fill_holes(arr > 60)
arr[ndimage.binary_erosion(solid, iterations=3)] = 255

# colour decontamination: replace RGB in the edge band with the nearest colour from inside,
# so no grey background bleeds into hair/blazer edges
rgb = np.array(im)
inner = ndimage.binary_erosion(solid, iterations=5)
idx = ndimage.distance_transform_edt(~inner, return_distances=False, return_indices=True)
fixed = rgb[idx[0], idx[1]]
fixed[inner] = rgb[inner]

# 1px feather on the alpha only
alpha = Image.fromarray(arr).filter(ImageFilter.GaussianBlur(0.8))
out = Image.merge("RGBA", (*[Image.fromarray(fixed[:, :, i]) for i in range(3)], alpha))

bbox = alpha.point(lambda v: 255 if v > 8 else 0).getbbox()
pad = 2
x0, y0, x1, y1 = bbox
out = out.crop((max(0, x0 - pad), max(0, y0 - pad), min(out.width, x1 + pad), min(out.height, y1 + pad)))
out.save("public/me-cutout.png", optimize=True)
out.save("public/me-cutout.webp", quality=92, alpha_quality=100, method=6)
print("saved", out.size)

bg = Image.new("RGBA", out.size, (14, 14, 16, 255))
bg.alpha_composite(out)
bg.convert("RGB").save("assets-src/preview.jpg", quality=95)
