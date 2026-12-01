"""Print an ASS file that sets ONE candidate subtitle font pair on a 1920x1080 frame exactly as the film will: English over
Chinese at the fixed subtitle position and size, with the option's letter in the corner. The sample lines are our own
words, not the song's lyrics.

    python tools/font_preview.py E > e.ass
"""
import sys

OPTIONS = {   # letter: (English font, bold, Chinese font)
    'E': ('Pacifico', 0, 'ZCOOL QingKe HuangYou'),
    'F': ('Courgette', 0, 'Ma Shan Zheng'),
    'G': ('Caveat Brush', 0, 'Zhi Mang Xing'),
    'H': ('Kalam', 1, 'Long Cang'),
}
# the film's subtitle layout (tools/lyrics.py uses the same numbers)
EN_Y, CN_Y, EN_SIZE, CN_SIZE = 860, 936, 72, 66
EN, CN = 'A paper town beneath the silver moon', '纸做的小镇，回到月光下的我们'
sys.stdout.reconfigure(encoding="utf-8")
L = sys.argv[1]
en, bold, cn = OPTIONS[L]
print(f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: L,Quicksand,110,&H0000D7FF,&H0000D7FF,&H00302020,&H64301818,-1,0,0,0,100,100,0,0,1,4,2,7,0,0,0,1
Style: EN,{en},{EN_SIZE},&H00F2F7FC,&H00F2F7FC,&H00542A2C,&H64301818,{-1 if bold else 0},0,0,0,100,100,1,0,1,3,1.8,5,0,0,0,1
Style: CN,{cn},{CN_SIZE},&H00F2F7FC,&H00F2F7FC,&H00542A2C,&H64301818,0,0,0,0,100,100,3,0,1,2.8,1.6,5,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:00.00,0:00:10.00,L,,0,0,0,,{{\\pos(40,30)}}{L}
Dialogue: 0,0:00:00.00,0:00:10.00,EN,,0,0,0,,{{\\pos(960,{EN_Y})}}{EN}
Dialogue: 0,0:00:00.00,0:00:10.00,CN,,0,0,0,,{{\\pos(960,{CN_Y})}}{CN}""")
