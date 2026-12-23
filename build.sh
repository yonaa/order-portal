#!/bin/sh
# Builds single-file demo/index.html from src parts (fonts = embedded Libre Franklin from TB)
cd "$(dirname "$0")" && { cat src/head.html src/fonts.css src/density.css; printf '</style>\n</head>\n<body>\n<header id="top"></header>\n<main id="view"></main>\n<dialog id="dlg"></dialog>\n<div id="toast" role="status" hidden></div>\n<script>\n'; cat src/data.js src/i18n.js src/density.js src/app.js; printf '\n</script>\n</body>\n</html>\n'; } > demo/index.html && wc -c demo/index.html
