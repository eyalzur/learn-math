import re, os, sys
d = os.path.dirname(os.path.abspath(__file__))
h = open(f"{d}/dist/index.html").read()
h = re.sub(r'<link rel="stylesheet"[^>]*href="(\./assets/[^"]+)"[^>]*>', lambda m: "<style>" + open(f"{d}/dist/" + m.group(1)[2:]).read() + "</style>", h)
h = re.sub(r'<script type="module" crossorigin src="(\./assets/[^"]+)"></script>', lambda m: '<script type="module">' + open(f"{d}/dist/" + m.group(1)[2:]).read().replace("</script", "<\\/script") + "</script>", h)
open(f"{d}/preview.html", "w").write(h)
