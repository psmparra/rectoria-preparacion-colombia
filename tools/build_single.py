from pathlib import Path
import base64

root = Path(__file__).resolve().parents[1]
def read(name):
    return (root / name).read_text(encoding='utf-8')

html = read('index.html')
css = read('styles.css') + read('experience.css')
logo_uri='data:image/svg+xml;base64,'+base64.b64encode((root/'assets/logo.svg').read_bytes()).decode()
font_uri='data:font/woff2;base64,'+base64.b64encode((root/'assets/inter-latin.woff2').read_bytes()).decode()
css=css.replace('assets/logo.svg',logo_uri).replace('assets/inter-latin.woff2',font_uri)
icons = read('icons.js')
bank = read('bank.js')
core = read('core.js')
app = read('app.js')
enhancements = read('enhancements.js') + '\n' + read('experience.js')

body = '''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark">''' + html[html.index('<title>'):html.index('<link rel="icon"')] + '''
<style>''' + css + '''</style>
</head>
<body>
''' + html.split('<body>', 1)[1].split('<script src="bank.js">', 1)[0] + '''
<script>''' + icons + '''</script><script>''' + bank + '''</script><script>''' + core + '''</script><script>''' + app + '''</script><script>''' + enhancements + '''</script>
</body></html>'''
body=body.replace('</head>',f'<link rel="icon" href="{logo_uri}"></head>')
(root / 'rectoria-vscode.html').write_text(body, encoding='utf-8')
print(f'Generado rectoria-vscode.html ({len(body.encode())} bytes)')
