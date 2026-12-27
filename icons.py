# Builds Android and iOS launcher icons from assets/logo.png into icons/
from PIL import Image, ImageDraw
import os
BG = (122, 15, 15)
src = Image.open('assets/logo.png').convert('RGB')
w, h = src.size
for xy in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:   # paint the black corners
    ImageDraw.floodfill(src, xy, BG, thresh=40)
def save(img, path):
    os.makedirs(os.path.dirname(path), exist_ok=True); img.save(path)
save(src.resize((1024, 1024), Image.LANCZOS), 'icons/ios/AppIcon-512@2x.png')   # no alpha, as Apple requires
for name, k in {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}.items():
    d = f'icons/android/mipmap-{name}'
    legacy = src.resize((round(48 * k),) * 2, Image.LANCZOS)
    save(legacy, d + '/ic_launcher.png'); save(legacy, d + '/ic_launcher_round.png')
    canvas = Image.new('RGB', (round(108 * k),) * 2, BG)      # adaptive icon: keep the art inside the mask
    art = src.resize((round(70 * k),) * 2, Image.LANCZOS)
    canvas.paste(art, ((canvas.width - art.width) // 2,) * 2)
    save(canvas, d + '/ic_launcher_foreground.png')
