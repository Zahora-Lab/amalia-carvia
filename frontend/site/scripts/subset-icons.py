"""Recorta Material Symbols Outlined a los iconos que usa la web.

Busca los nombres de icono en src/ y genera public/fonts/material-symbols-outlined-subset.woff2
(peso 400, sin eje GRAD/opsz, con eje FILL). Vuelve a ejecutarlo al añadir iconos nuevos:

    pip install fonttools brotli
    python3 frontend/site/scripts/subset-icons.py \\
      node_modules/material-symbols/material-symbols-outlined.woff2 \\
      frontend/site/public/fonts/material-symbols-outlined-subset.woff2 \\
      frontend/site/src

Detecta los iconos de `<Icon name="…">` / `<MaterialIcon name="…">`, las props `icon`, `iconEnd`
e `*Icon` de los componentes, las claves `icon: '…'` / `*Icon: '…'` de los datos y los que
cambian los scripts (`// iconos: a, b`).
"""
import sys, re, pathlib
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset

src, out, srcdir = sys.argv[1], sys.argv[2], sys.argv[3]
text = ""
for p in pathlib.Path(srcdir).rglob("*"):
    if p.suffix in (".tsx", ".ts", ".astro"):
        text += p.read_text()
names = set(re.findall(r"<(?:Icon|MaterialIcon)\b[^>]*?\bname=\"([a-z0-9_]+)\"", text))
names |= set(re.findall(r"\b[a-zA-Z]*[iI]con(?:End)?=\"([a-z0-9_]+)\"", text))
names |= set(re.findall(r"\b[a-zA-Z]*[iI]con:\s*'([a-z0-9_]+)'", text))
for line in re.findall(r"//\s*iconos:\s*([a-z0-9_, ]+)", text):
    names |= {n.strip() for n in line.split(",") if n.strip()}
font = TTFont(src, lazy=False)
cmap = font.getBestCmap()
rev = {g: chr(c) for c, g in cmap.items()}
lig = {}
for lookup in font["GSUB"].table.LookupList.Lookup:
    for st in lookup.SubTable:
        if st.LookupType == 7: st = st.ExtSubTable
        if getattr(st, "LookupType", None) != 4: continue
        for first, ligs in st.ligatures.items():
            for l in ligs:
                word = "".join(rev.get(g, "?") for g in [first] + l.Component)
                lig[word] = l.LigGlyph
missing = sorted(n for n in names if n not in lig)
print("icons:", len(names), "missing:", missing)
font = instancer.instantiateVariableFont(font, {"wght": 400, "GRAD": 0, "opsz": 24})
import io; b = io.BytesIO(); font.flavor=None; font.save(b); b.seek(0); font = TTFont(b, lazy=False)
opts = subset.Options()
opts.layout_features = ["liga", "rlig"]
opts.layout_closure = False
opts.flavor = "woff2"
opts.notdef_outline = True
s = subset.Subsetter(opts)
s.populate(glyphs=[lig[n] for n in names if n in lig], text="abcdefghijklmnopqrstuvwxyz_0123456789")
s.subset(font)
font.flavor = "woff2"
font.save(out)
print(out, pathlib.Path(out).stat().st_size, "bytes")
