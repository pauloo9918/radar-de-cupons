#!/bin/sh
# Gera assets/cupons-dados.js a partir de data/coupons.json (dados embutidos p/ APK offline).
set -e
cd "$(dirname "$0")/.."
python3 -c "import json; d=json.load(open('data/coupons.json')); open('assets/cupons-dados.js','w').write('/* Gerado de data/coupons.json — dados embutidos p/ funcionar offline no APK (file://). */\nwindow.RADAR_CUPONS = '+json.dumps(d,ensure_ascii=False,indent=2)+';\n')"
echo "assets/cupons-dados.js pronto"
