#!/usr/bin/env python3
"""Поднять версию приложения перед публикацией: update.js, version.json и кэш sw.js."""
import re, datetime, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
upd = (root / 'update.js').read_text(encoding='utf-8')
old = re.search(r"var V = '([^']+)'", upd).group(1)
today = datetime.date.today().isoformat()
n = int(old.split('.')[-1]) + 1 if old.startswith(today) else 1
new = f'{today}.{n}'
(root / 'update.js').write_text(upd.replace(f"var V = '{old}'", f"var V = '{new}'"), encoding='utf-8')
(root / 'version.json').write_text('{"v":"%s"}\n' % new, encoding='utf-8')
sw = (root / 'sw.js').read_text(encoding='utf-8')
sw = re.sub(r"osnova-shell-v(\d+)", lambda m: f"osnova-shell-v{int(m.group(1)) + 1}", sw, count=1)
(root / 'sw.js').write_text(sw, encoding='utf-8')
print(old, '->', new)
