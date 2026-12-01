"""Contact sheet of stills: python tools/sheet.py out.jpg img1.png img2.png ... [--cols 3 --w 640]"""
import sys
from PIL import Image, ImageDraw
args = sys.argv[1:]
cols, w = 3, 640
if '--cols' in args: i = args.index('--cols'); cols = int(args[i + 1]); del args[i:i + 2]
if '--w' in args: i = args.index('--w'); w = int(args[i + 1]); del args[i:i + 2]
out, files = args[0], args[1:]
ims = [Image.open(f).convert('RGB') for f in files]
h = round(w * ims[0].height / ims[0].width)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w, rows * (h + 18)), (20, 20, 28))
d = ImageDraw.Draw(sheet)
for k, (im, f) in enumerate(zip(ims, files)):
    x, y = (k % cols) * w, (k // cols) * (h + 18)
    sheet.paste(im.resize((w, h), Image.LANCZOS), (x, y + 18))
    d.text((x + 4, y + 3), f.split('/')[-1].split('\\')[-1], fill=(230, 230, 230))
sheet.save(out, quality=90)
print(out, sheet.size)
