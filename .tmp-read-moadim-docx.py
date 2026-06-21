from docx import Document
from pathlib import Path
import json, re, sys
sys.stdout.reconfigure(encoding='utf-8')
path = Path(r"C:\\Users\Acer\Documents\Codex\2026-05-25\files-mentioned-by-the-user-2\קטעים למועדים וחגים - להעלאה לאתר.docx")
doc = Document(path)
items=[]
for i,p in enumerate(doc.paragraphs):
    text=''.join(run.text for run in p.runs).strip()
    if not text:
        continue
    runs=[]
    for r in p.runs:
        if r.text:
            runs.append({'text':r.text,'bold':bool(r.bold),'italic':bool(r.italic),'underline':bool(r.underline)})
    items.append({
      'index':i,
      'style':p.style.name if p.style else '',
      'text':text,
      'runs':runs,
      'alignment':str(p.alignment),
    })
print(json.dumps({'count':len(items),'sample':items[:120]}, ensure_ascii=False, indent=2))