# Restyles the realistic cut-out into a soft, retouched "digital portrait" look (smooth skin,
# gentle painterly pass, warm cinematic grade, gold rim light). Face geometry is untouched.
# Source: assets-src/me-cutout-original.png  ->  public/me-cutout.png / .webp
import cv2, numpy as np
from PIL import Image

src = cv2.imread("assets-src/me-cutout-original.png", cv2.IMREAD_UNCHANGED)
bgr, alpha = src[:, :, :3], src[:, :, 3]
SC = 2
bgr = cv2.resize(bgr, None, fx=SC, fy=SC, interpolation=cv2.INTER_CUBIC)
alpha = cv2.resize(alpha, None, fx=SC, fy=SC, interpolation=cv2.INTER_CUBIC)
f = bgr.astype(np.float32) / 255
a = alpha.astype(np.float32) / 255

# 1) frequency-separated smoothing: keep structure + a little detail, drop pores and noise
low = f.copy()
for _ in range(2):
    low = cv2.bilateralFilter(low, 13, 0.11, 10)
high = f - low
smooth = low + 0.28 * high

# 2) soft painterly pass
sty = cv2.edgePreservingFilter((np.clip(smooth, 0, 1) * 255).astype(np.uint8), flags=1, sigma_s=30, sigma_r=0.18).astype(np.float32) / 255
img = 0.55 * smooth + 0.45 * sty

# 3) warm cinematic grade: lifted warm shadows, gentle contrast, a touch more colour
lum = img.mean(axis=2, keepdims=True)
img = img * 1.0 + (1 - lum) * np.array([0.020, 0.030, 0.045], np.float32)  # BGR: warm shadow lift
img = np.clip(img, 0, 1) ** 0.92
hsv = cv2.cvtColor((img * 255).astype(np.uint8), cv2.COLOR_BGR2HSV).astype(np.float32)
hsv[:, :, 1] *= 1.08
img = cv2.cvtColor(np.clip(hsv, 0, 255).astype(np.uint8), cv2.COLOR_HSV2BGR).astype(np.float32) / 255
warm = np.array([0.94, 1.0, 1.05], np.float32)  # BGR gain -> slightly warm
img = np.clip(img * warm, 0, 1)

# 4) glow: highlights bloom softly
hl = np.clip(img - 0.55, 0, 1)
glow = cv2.GaussianBlur(hl, (0, 0), 14)
img = 1 - (1 - img) * (1 - 0.35 * glow)

# 5) gold rim light from the upper left, along the silhouette
shift = np.roll(np.roll(a, 4, axis=0), 5, axis=1)
rim = np.clip(a - shift, 0, 1)
rim = cv2.GaussianBlur(rim, (0, 0), 1.3)[:, :, None]
gold = np.array([168, 217, 232], np.float32) / 255  # BGR of #E8D9A8
img = np.clip(img + rim * gold * 0.55, 0, 1)

# keep the original colours outside the silhouette so edge filtering never bleeds odd colours
img = np.where(a[:, :, None] < 0.03, f, img)
out = np.dstack([(img * 255).astype(np.uint8), (a * 255).astype(np.uint8)])
rgba = Image.fromarray(cv2.cvtColor(out, cv2.COLOR_BGRA2RGBA))
rgba.save("public/me-cutout.png", optimize=True)
rgba.save("public/me-cutout.webp", quality=90, method=6)
print("ok", rgba.size)
