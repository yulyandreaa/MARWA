"""Monta un producto recortado (PNG con transparencia) sobre un escenario con pedestal, sin modificar el producto:
solo le suma luz de borde azul (izq.) / roja (der.), sombra de contacto, reflejo en el pedestal y resplandor detrás.
Uso: python3 scripts/banner_compose.py escenario.png producto.png salida.jpg [--shift 150] [--width 510] [--base 1235]
Lienzo 1080x1920 (3x del banner de 360x640)."""
import argparse
import numpy as np
from PIL import Image, ImageFilter, ImageChops

ap = argparse.ArgumentParser()
ap.add_argument('bg'); ap.add_argument('product'); ap.add_argument('out')
ap.add_argument('--shift', type=int, default=150, help='px que sube el escenario')
ap.add_argument('--width', type=int, default=510, help='ancho del producto en px')
ap.add_argument('--base', type=int, default=1235, help='y donde se apoya el producto')
ap.add_argument('--cx', type=int, default=540, help='centro horizontal del producto')
ap.add_argument('--rim', type=float, default=0.85, help='fuerza de la luz de borde')
ap.add_argument('--shadowy', type=int, default=0, help='y de la sombra si el producto flota (0 = bajo el producto)')
ap.add_argument('--bglift', type=float, default=1.0, help='aclarar escenario (1 = igual)')
ap.add_argument('--keep', action='store_true', help='no oscurecer el producto (solo luces de borde)')
ap.add_argument('--layers', help='prefijo: guarda además <prefijo>-fondo.jpg (sin producto/sombra/reflejo) y <prefijo>-producto.png (iluminado, con transparencia) para animar en código')
ap.add_argument('--front', type=int, default=0, help='y desde la cual las luces brillantes del escenario pasan POR DELANTE del producto (anillos)')
ap.add_argument('--rotate', type=float, default=0, help='grados (antihorario) para asentar el producto')
ap.add_argument('--light', help='mapa .npy de luz (proporción) en coordenadas del producto, p. ej. sacado de una versión IA')
a = ap.parse_args()
W, H = 1080, 1920
BLUE, RED = np.array([0, 60, 255], float), np.array([229, 35, 50], float)

# escenario: se escala a 1080 de ancho, se sube `shift` px y el faltante abajo se rellena con el piso oscurecido
bg = Image.open(a.bg).convert('RGB')
bg = bg.resize((W, round(bg.height * W / bg.width)), Image.LANCZOS)
canvas = Image.new('RGB', (W, H), (6, 10, 26))
canvas.paste(bg, (0, -a.shift))
gap_top = bg.height - a.shift
cv = np.asarray(canvas).astype(float)
scene0 = cv.copy()
if gap_top < H:  # relleno sin costura: el piso se funde a oscuro desde 220 px antes del borde
    dark = np.array([6, 10, 26], float)
    last = cv[gap_top - 1].copy()
    cv[gap_top:] = last * .35 + dark * .65
    t = np.clip((np.arange(H) - (gap_top - 220)) / 220, 0, 1)[:, None, None]
    cv = cv * (1 - t * .65) + dark * (t * .65)
if a.bglift != 1.0:  # sube sombras y medios tonos sin quemar las luces
    n = cv / 255; cv = 255 * (1 - (1 - n) ** a.bglift)
canvas = Image.fromarray(np.clip(cv, 0, 255).astype(np.uint8))
scene0 = cv.copy()
cv = np.asarray(canvas).astype(float)

p = Image.open(a.product).convert('RGBA')
p = p.resize((a.width, round(p.height * a.width / p.width)), Image.LANCZOS)
lightimg = None
if a.light:  # el mapa se guarda dividido entre 2 para caber en 0..255 y se gira igual que el producto
    lm = np.load(a.light)
    lightimg = Image.fromarray(np.clip(lm / 2 * 255, 0, 255).astype(np.uint8)).resize(p.size, Image.BILINEAR).convert('RGBA')
    lightimg.putalpha(p.getchannel('A'))
if a.rotate:
    p = p.rotate(a.rotate, Image.BICUBIC, expand=True)
    if lightimg is not None: lightimg = lightimg.rotate(a.rotate, Image.BICUBIC, expand=True)
bb = p.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
p = p.crop(bb)
if lightimg is not None: lightimg = lightimg.crop(bb)
pw, ph = p.size
x0, y0 = a.cx - pw // 2, a.base - ph

def layer(img, x, y):
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); L.paste(img, (x, y), img); return L

def screen(base, col, m):  # m: 0..1 por píxel
    c = col / 255.0; return 255 - (255 - base) * (1 - c * m[..., None])

# 1 · resplandor detrás del producto (azul arriba-izq., rojo der.)
yy, xx = np.mgrid[0:H, 0:W]
cy = y0 + ph * .5
g1 = np.exp(-(((xx - a.cx + pw * .25) / (pw * .65)) ** 2 + ((yy - cy) / (ph * .75)) ** 2)) * .45
g2 = np.exp(-(((xx - a.cx - pw * .35) / (pw * .55)) ** 2 + ((yy - cy - ph * .1) / (ph * .6)) ** 2)) * .32
cv = screen(cv, BLUE, g1); cv = screen(cv, RED, g2)
if a.layers: Image.fromarray(np.clip(cv, 0, 255).astype(np.uint8)).save(a.layers + '-fondo.jpg', quality=90)

# 2 · sombra de contacto sobre el pedestal
sh = Image.new('L', (W, H), 0)
from PIL import ImageDraw
d = ImageDraw.Draw(sh)
sy = a.shadowy or a.base
float_k = 1.0 if not a.shadowy else .8
d.ellipse((a.cx - pw * .5, sy - 38, a.cx + pw * .5, sy + 26), fill=int(200 * float_k))
d.ellipse((a.cx - pw * .32, sy - 20, a.cx + pw * .34, sy + 12), fill=int(255 * float_k))
sh = np.asarray(sh.filter(ImageFilter.GaussianBlur(16))).astype(float) / 255
cv = cv * (1 - .9 * sh[..., None])

# 3 · reflejo en la superficie brillante del pedestal (volteado, aplastado y desvanecido)
refl = p.transpose(Image.FLIP_TOP_BOTTOM).resize((pw, int(ph * .55)))
refl_y = (a.shadowy - 30) if a.shadowy else a.base - 4
ra = np.asarray(refl).astype(float)
fade = np.linspace(.22, 0, ra.shape[0])[:, None]
ra[..., 3] *= fade
refl = Image.fromarray(ra.astype(np.uint8), ).filter(ImageFilter.GaussianBlur(3))
R = np.asarray(layer(refl, x0, refl_y)).astype(float)
cv = cv * (1 - R[..., 3:] / 255) + R[..., :3] * (R[..., 3:] / 255)

# 4 · producto con luz de escena (sin tocar su forma ni sus colores de base)
P = np.asarray(layer(p, x0, y0)).astype(float)
al = P[..., 3] / 255
rgb = P[..., :3].copy()
# exposición y oclusión: un poco más oscuro abajo para asentarlo, aire frío en las sombras
v = np.clip((yy - y0) / ph, 0, 1)
if not a.keep:
    rgb *= (1.0 - .22 * v ** 1.6)[..., None]
    lum = rgb.mean(-1, keepdims=True) / 255
    rgb = rgb * (0.94) + (1 - lum) * np.array([-6, -2, 14])
else:
    rgb *= (1.0 - .07 * v ** 2)[..., None]  # apenas para asentarlo
# luz de borde: borde interior del alfa, azul a la izquierda y rojo a la derecha
A = Image.fromarray((al * 255).astype(np.uint8))
inner = np.asarray(ImageChops.subtract(A, A.filter(ImageFilter.MinFilter(9))).filter(ImageFilter.GaussianBlur(5))).astype(float) / 255
wide = np.asarray(ImageChops.subtract(A, A.filter(ImageFilter.MinFilter(41))).filter(ImageFilter.GaussianBlur(18))).astype(float) / 255
side = np.clip((xx - a.cx) / (pw * .5), -1, 1)
mb = (inner * .9 + wide * .35) * np.clip(-side + .25, 0, 1) * a.rim
mr = (inner * .9 + wide * .35) * np.clip(side + .25, 0, 1) * a.rim
if lightimg is not None:
    LM = np.asarray(layer(lightimg, x0, y0)).astype(float)
    rgb *= np.where(LM[..., 3:] > 0, LM[..., :3] / 255 * 2, 1)
rgb = screen(rgb, BLUE * 1.0 + 60, mb); rgb = screen(rgb, RED * 1.0 + 30, mr)
cv = cv * (1 - al[..., None]) + np.clip(rgb, 0, 255) * al[..., None]
if a.layers:
    lay = np.dstack([np.clip(rgb, 0, 255), al * 255]).astype(np.uint8)[y0:y0 + ph, x0:x0 + pw]
    Image.fromarray(lay).save(a.layers + '-producto.png', optimize=True)

# 5 · halo exterior muy suave (bloom) del borde
halo = np.asarray(A.filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(26))).astype(float) / 255 * (1 - al)
cv = screen(cv, BLUE, halo * np.clip(-side + .2, 0, 1) * .55)
cv = screen(cv, RED, halo * np.clip(side + .2, 0, 1) * .45)

if a.front:  # las luces del escenario (anillos) por delante del producto en la mitad de abajo
    lumS = scene0.max(-1)
    m = np.clip((lumS - 120) / 110, 0, 1) * (yy > a.front)
    m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))).astype(float) / 255
    cv = cv * (1 - m[..., None]) + np.maximum(cv, scene0) * m[..., None]
Image.fromarray(np.clip(cv, 0, 255).astype(np.uint8)).save(a.out, quality=92)
print('ok', a.out, 'producto', (x0, y0, pw, ph))
