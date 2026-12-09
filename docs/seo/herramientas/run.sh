#!/bin/zsh
export CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
B=https://fiarilorthopedics.com.mx
i=0
for u in / / / /catalogo/ /contacto/ /cotizacion/ /bolsa-de-trabajo/ /catalogo/osteosintesis/ /catalogo/osteosintesis/placas-lcp-titanio/ /catalogo/intramedulares/pfna-femur-titanio/ /catalogo/extraccion-revision/extraccion-clavo-centromedular/; do
  i=$((i+1)); n=$(echo $u | tr '/' '_')
  ./node_modules/.bin/lighthouse "$B$u" --quiet --output=json --output-path="m${i}${n}.json" --chrome-flags="--headless=new --no-sandbox" --locale=es >/dev/null 2>&1; echo "m$i $u $?"
done
./node_modules/.bin/lighthouse "$B/" --preset=desktop --quiet --output=json --output-path="d_home.json" --chrome-flags="--headless=new" >/dev/null 2>&1; echo "desktop $?"
./node_modules/.bin/lighthouse "$B/catalogo/" --preset=desktop --quiet --output=json --output-path="d_catalogo.json" --chrome-flags="--headless=new" >/dev/null 2>&1; echo "desktop cat $?"
