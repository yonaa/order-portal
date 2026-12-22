#!/bin/sh
# Builds single-file index.html from src parts (fonts = embedded Libre Franklin + Tomorrow from TB)
cd "$(dirname "$0")" && { cat src/head.html src/fonts.css; printf '</style>\n</head>\n<body>\n<header id="top"></header>\n<main id="view"></main>\n<dialog id="dlg"></dialog>\n<div id="toast" role="status" hidden></div>\n<script>\n'; cat src/data.js src/i18n.js src/app.js; printf '\n</script>\n</body>\n</html>\n'; } > index.html && wc -c index.html
