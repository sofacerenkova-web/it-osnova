# Ограничивает старые стили «Основы» (кабинет службы, шторки, статьи, карточки врача)
# так, чтобы они не действовали внутри нового интерфейса координатора (.dr).
# К последнему составному селектору каждого правила добавляется :where(:not(.dr *)) —
# специфичность не меняется, порядок каскада старых стилей сохраняется.
# Использование: python3 tools/scope_css.py вход.css выход.css   (или import scope)
import re, sys

GUARD = ':where(:not(.dr *))'
PSEUDO_EL = re.compile(r'((?:::?(?:before|after|placeholder|selection|backdrop|marker|first-line|first-letter|-webkit-[a-z-]+|-moz-[a-z-]+)(?:\([^)]*\))?)+)$')


def split_top(s, sep=','):
    out, depth, cur, q = [], 0, '', None
    for ch in s:
        if q:
            cur += ch
            if ch == q: q = None
            continue
        if ch in '"\'':
            q = ch; cur += ch; continue
        if ch in '([': depth += 1
        elif ch in ')]': depth -= 1
        if ch == sep and depth == 0:
            out.append(cur); cur = ''
        else:
            cur += ch
    out.append(cur)
    return out


def scope_selector(sel):
    s = sel.strip()
    if not s or GUARD in s: return s
    if re.fullmatch(r'(from|to|\d+(\.\d+)?%)', s): return s
    m = PSEUDO_EL.search(s)
    if m: return s[:m.start()] + GUARD + m.group(1)
    return s + GUARD


def scope(css):
    out, i, n = [], 0, len(css)
    while i < n:
        if css.startswith('/*', i):
            j = css.find('*/', i + 2); j = n if j < 0 else j + 2
            out.append(css[i:j]); i = j; continue
        j = css.find('{', i)
        if j < 0: out.append(css[i:]); break
        head = css[i:j]
        # найти парную закрывающую скобку
        depth, k = 1, j + 1
        while k < n and depth:
            if css.startswith('/*', k):
                e = css.find('*/', k + 2); k = n if e < 0 else e + 2; continue
            c = css[k]
            if c == '{': depth += 1
            elif c == '}': depth -= 1
            k += 1
        body = css[j + 1:k - 1]
        h = head.strip()
        lead = head[:len(head) - len(head.lstrip())]
        if h.startswith('@'):
            if re.match(r'@(media|supports|layer|container)', h):
                out.append(lead + h + '{' + scope(body) + '}')
            else:  # @keyframes, @font-face, @page — без изменений
                out.append(lead + h + '{' + body + '}')
        else:
            out.append(lead + ','.join(scope_selector(x) for x in split_top(h)) + '{' + body + '}')
        i = k
    return ''.join(out)


if __name__ == '__main__':
    src = open(sys.argv[1], encoding='utf-8').read()
    open(sys.argv[2], 'w', encoding='utf-8').write(scope(src))
