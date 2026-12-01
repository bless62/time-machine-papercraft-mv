"""Print an ASS file that sets four candidate subtitle font pairs (English over Chinese) on one 1920x1080 frame, each in
its own quarter with a letter A-D. The sample lines are our own words, not the song's lyrics."""
OPTIONS = [
    ('A', 'Quicksand', 1, 'ZCOOL KuaiLe'),
    ('B', 'Patrick Hand', 0, 'Ma Shan Zheng'),
    ('C', 'Playfair Display', 0, 'ZCOOL QingKe HuangYou'),
    ('D', 'Nunito', 1, 'Long Cang'),
]
EN, CN = 'A paper town beneath the silver moon', '纸做的小镇，回到月光下的我们'
print("""[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: L,Nunito,64,&H0000D7FF,&H0000D7FF,&H00302020,&H64301818,-1,0,0,0,100,100,0,0,1,3,1.5,7,0,0,0,1""")
for letter, en, bold, cn in OPTIONS:
    italic = -1 if letter == 'C' else 0
    print(f"Style: E{letter},{en},54,&H00F2F7FC,&H00F2F7FC,&H00542A2C,&H64301818,{-1 if bold else 0},{italic},0,0,100,100,0.5,0,1,2.6,1.6,2,0,0,0,1")
    print(f"Style: C{letter},{cn},48,&H00F2F7FC,&H00F2F7FC,&H00542A2C,&H64301818,0,0,0,0,100,100,2,0,1,2.4,1.4,2,0,0,0,1")
print("""
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text""")
cells = {'A': (480, 300), 'B': (1440, 300), 'C': (480, 840), 'D': (1440, 840)}
for letter, en, bold, cn in OPTIONS:
    x, y = cells[letter]
    print(f"Dialogue: 0,0:00:00.00,0:00:10.00,L,,0,0,0,,{{\\pos({x - 440},{y - 230})}}{letter}")
    print(f"Dialogue: 0,0:00:00.00,0:00:10.00,E{letter},,0,0,0,,{{\\pos({x},{y})}}{EN}\\N{{\\rC{letter}}}{CN}")
