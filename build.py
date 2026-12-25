"""Folds the css and js into one page for hosts that want a single file: python3 build.py -> dist/index.html"""
import pathlib, re

root = pathlib.Path(__file__).parent
html = (root / 'index.html').read_text()
html = re.sub(r'<link rel="stylesheet" href="([\w.]+)"\s*/?>', lambda m: f'<style>\n{(root / m[1]).read_text()}</style>', html)
code = '\n'.join((root / src).read_text() for src in re.findall(r'<script src="(js/[\w-]+\.js)"></script>', html))
html = re.sub(r'<script src="js/[\w-]+\.js"></script>\s*', '', html)
assert '</script' not in code
html = html.replace('</body>', f'<script>\n{code}\n</script>\n</body>', 1)
(root / 'dist').mkdir(exist_ok=True)
(root / 'dist/index.html').write_text(html)
print(len(html) // 1024, 'KB')
