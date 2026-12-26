// node docs.build.mjs: writes docs/ (one page for each language and the sitemap).
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
for (const f of ['check.js', 'gs1.js']) copyFileSync(f, `docs/${f}`);
const { form, list, reason } = await import('./docs/list.js');
const SITE = 'https://disable-0001.github.io/barcode-validator/', REPO = 'https://github.com/disable-0001/barcode-validator', B = 'https://barcodes.gg/', P = 'https://disable-0001.github.io/';
const MS = (l) => `https://support.microsoft.com/${l}/office/keeping-leading-zeros-and-large-numbers-1bf7b935-36e1-4985-842f-5dfa51f85fe7`;
const T = {
  en: { dir: '', name: 'English', ms: 'en-us', title: 'Repair UPC and EAN barcodes that Excel changed', h1: 'Repair the barcodes that Excel changed',
    description: 'Paste a column of UPC, EAN or GTIN codes. The page puts the missing zeros back, checks each check digit and marks the codes that 1.94E+11 destroyed.',
    short: 'Paste your column. The page puts back the zeros that Excel removed, checks the last digit of each code and shows which codes you must take from the source again. The codes stay in your browser.',
    input: 'Barcodes, one on each line', out: 'Write the result as', forms: { '': 'the shortest full form', 12: 'UPC, 12 digits', 13: 'EAN, 13 digits', 14: 'GTIN, 14 digits' }, copy: 'Copy the repaired column', copied: 'Copied',
    hint: 'Before you paste the result into Excel, select the empty column and set its format to Text. Lines without a valid code stay empty, so the rows still match.',
    th: ['Line', 'Your value', 'Result', 'What the page found'], sum: '{v} valid, {f} repaired, {i} not valid',
    r: { ok: 'Valid', zeros: 'Repaired: {n} missing at the front', upce: 'Valid short UPC (UPC-E)', book: 'Valid, a book number (ISBN)', magazine: 'Valid, a magazine number (ISSN)', store: 'Valid, but only for use inside one shop', coupon: 'Valid, but a coupon or refund code', reserved: 'Valid digits, but no brand uses this prefix', lost: 'Digits are lost. Take this code from the source again', letters: 'Not a barcode: it holds other characters than digits', digit: 'Wrong: the last digit must be {digit}, or another digit is wrong', length: 'Wrong length: {n} digits' }, zero: ['1 zero', '{n} zeros'],
    faqT: 'Questions', faq: [
      ['Why does Excel remove the zero of a UPC?', 'Excel reads the code as a number, and a number has no zeros at the front. The UPC 036000291452 becomes 36000291452. The last digit of a UPC is calculated from the other digits, so it proves if the added zero is correct.'],
      ['What does 1.94503E+11 mean?', 'Excel shows a number with more than 11 digits in this short form when the cell has the General format. In the Excel file the full number is often still there: click the cell and look at the formula bar. If the bar shows all digits, set the column to the Number format with 0 decimals and copy it again.'],
      ['Can I get the code back from a CSV file that holds 1.94503E+11?', 'No. The file holds only the first six digits, and many products share them. Export the list from the source again, or scan the products.'],
      ['Which formula adds the zeros in Excel?', '=TEXT(A1,"000000000000") writes a UPC with 12 digits. Use 13 zeros for an EAN. The formula adds zeros to each short number, also to a wrong one, so check the last digit after it.'],
      ['How do I stop Excel from changing the codes?', 'Do not open the CSV file with a double click. Import it with Data, From Text/CSV and set the column to Text. Microsoft 365 and Excel 2024 also have a setting that keeps zeros at the front.'],
      ['Does a valid code mean that the product exists?', 'No. The check proves only that the digits fit together. To see the product, look the code up in a database.']],
    l: ['Help from Microsoft: leading zeros and large numbers', 'Look up a sneaker by its barcode', 'Calculate a missing check digit', 'Convert UPC, EAN and GTIN', 'What does the barcode on a shoe box mean?'], who: 'Made by Barcodes.gg, a barcode database for sneakers and streetwear.' },
  de: { dir: 'de/', name: 'Deutsch', ms: 'de-de', title: 'EAN und UPC reparieren, die Excel verändert hat', h1: 'Barcodes reparieren, die Excel verändert hat',
    description: 'Spalte mit EAN, UPC oder GTIN einfügen: Die Seite ergänzt fehlende Nullen, prüft jede Prüfziffer und zeigt die Codes, die durch 1,94E+11 verloren sind.',
    short: 'Füge deine Spalte ein. Die Seite ergänzt die Nullen, die Excel entfernt hat, prüft die letzte Ziffer jedes Codes und zeigt, welche Codes du neu aus der Quelle holen musst. Die Codes bleiben in deinem Browser.',
    input: 'Barcodes, einer pro Zeile', out: 'Ergebnis schreiben als', forms: { '': 'kürzeste vollständige Form', 12: 'UPC, 12 Ziffern', 13: 'EAN, 13 Ziffern', 14: 'GTIN, 14 Ziffern' }, copy: 'Reparierte Spalte kopieren', copied: 'Kopiert',
    hint: 'Stelle die leere Spalte in Excel zuerst auf das Format Text und füge das Ergebnis dann ein. Zeilen ohne gültigen Code bleiben leer, damit die Zeilen weiter zusammenpassen.',
    th: ['Zeile', 'Dein Wert', 'Ergebnis', 'Befund'], sum: '{v} gültig, {f} repariert, {i} ungültig',
    r: { ok: 'Gültig', zeros: 'Repariert: vorn {n} ergänzt', upce: 'Gültiger kurzer UPC (UPC-E)', book: 'Gültig, eine Buchnummer (ISBN)', magazine: 'Gültig, eine Zeitschriftennummer (ISSN)', store: 'Gültig, aber nur für den Gebrauch in einem Laden', coupon: 'Gültig, aber ein Gutschein- oder Pfandcode', reserved: 'Ziffern gültig, aber diesen Präfix nutzt keine Marke', lost: 'Ziffern sind verloren. Hole den Code neu aus der Quelle', letters: 'Kein Barcode: Der Wert enthält andere Zeichen als Ziffern', digit: 'Falsch: Die letzte Ziffer müsste {digit} sein, oder eine andere Ziffer stimmt nicht', length: 'Falsche Länge: {n} Ziffern' }, zero: ['1 Null', '{n} Nullen'],
    faqT: 'Fragen', faq: [
      ['Warum entfernt Excel die Null am Anfang?', 'Excel liest den Code als Zahl, und eine Zahl hat vorn keine Nullen. Aus dem UPC 036000291452 wird 36000291452. Die letzte Ziffer wird aus den anderen berechnet. Sie zeigt deshalb, ob die ergänzte Null stimmt.'],
      ['Was bedeutet 1,94503E+11?', 'Excel zeigt eine Zahl mit mehr als 11 Ziffern im Format Standard in dieser Kurzform. In der Excel-Datei ist die ganze Zahl oft noch da: Klicke auf die Zelle und schau in die Bearbeitungsleiste. Stehen dort alle Ziffern, stelle die Spalte auf das Format Zahl mit 0 Dezimalstellen und kopiere sie noch einmal.'],
      ['Lässt sich der Code aus einer CSV-Datei mit 1,94503E+11 retten?', 'Nein. In der Datei stehen nur die ersten sechs Ziffern, und viele Produkte haben dieselben. Exportiere die Liste neu aus der Quelle oder scanne die Produkte.'],
      ['Mit welcher Formel ergänzt man die Nullen in Excel?', '=TEXT(A1;"0000000000000") schreibt eine EAN mit 13 Ziffern. Für einen UPC nimmst du 12 Nullen. Die Formel füllt jede kurze Zahl auf, auch eine falsche. Prüfe danach also die letzte Ziffer.'],
      ['Wie verhindere ich, dass Excel die Codes ändert?', 'Öffne die CSV-Datei nicht per Doppelklick. Importiere sie über Daten, Aus Text/CSV und stelle die Spalte auf Text. Microsoft 365 und Excel 2024 haben zusätzlich eine Einstellung, die führende Nullen behält.'],
      ['Heißt gültig, dass es das Produkt gibt?', 'Nein. Die Prüfung zeigt nur, dass die Ziffern zusammenpassen. Das Produkt findest du in einer Datenbank.']],
    l: ['Hilfe von Microsoft: führende Nullen und große Zahlen', 'Sneaker mit dem Barcode suchen (Englisch)', 'Fehlende Prüfziffer berechnen (Englisch)', 'UPC, EAN und GTIN umrechnen (Englisch)', 'Was bedeutet der Barcode auf dem Schuhkarton?'], who: 'Von Barcodes.gg, einer Barcode-Datenbank für Sneaker und Streetwear.' },
  es: { dir: 'es/', name: 'Español', ms: 'es-es', title: 'Recuperar códigos EAN y UPC que Excel ha cambiado', h1: 'Recupera los códigos de barras que Excel ha cambiado',
    description: 'Pega una columna de códigos EAN, UPC o GTIN. La página añade los ceros que faltan, comprueba el dígito de control y marca los códigos perdidos por 1,94E+11.',
    short: 'Pega tu columna. La página añade los ceros que Excel ha quitado, comprueba el último dígito de cada código y muestra qué códigos debes sacar otra vez del origen. Los códigos no salen de tu navegador.',
    input: 'Códigos de barras, uno por línea', out: 'Escribir el resultado como', forms: { '': 'la forma completa más corta', 12: 'UPC, 12 dígitos', 13: 'EAN, 13 dígitos', 14: 'GTIN, 14 dígitos' }, copy: 'Copiar la columna reparada', copied: 'Copiado',
    hint: 'Antes de pegar el resultado en Excel, selecciona la columna vacía y ponle el formato Texto. Las líneas sin código válido quedan vacías, así que las filas siguen coincidiendo.',
    th: ['Línea', 'Tu valor', 'Resultado', 'Qué ha encontrado la página'], sum: '{v} válidos, {f} reparados, {i} no válidos',
    r: { ok: 'Válido', zeros: 'Reparado con {n} al principio', upce: 'UPC corto válido (UPC-E)', book: 'Válido, número de un libro (ISBN)', magazine: 'Válido, número de una revista (ISSN)', store: 'Válido, pero solo para uso dentro de una tienda', coupon: 'Válido, pero es un cupón o un vale', reserved: 'Dígitos válidos, pero ninguna marca usa este prefijo', lost: 'Faltan dígitos. Saca este código otra vez del origen', letters: 'No es un código de barras: contiene otros caracteres', digit: 'Incorrecto: el último dígito debe ser {digit}, o hay otro dígito mal', length: 'Longitud incorrecta: {n} dígitos' }, zero: ['1 cero', '{n} ceros'],
    faqT: 'Preguntas', faq: [
      ['¿Por qué Excel quita el cero del principio?', 'Excel lee el código como un número, y un número no tiene ceros a la izquierda. El UPC 036000291452 se convierte en 36000291452. El último dígito se calcula con los demás, así que demuestra si el cero añadido es correcto.'],
      ['¿Qué significa 1,94503E+11?', 'Con el formato General, Excel muestra así un número de más de 11 dígitos. En el archivo de Excel suele seguir el número completo: haz clic en la celda y mira la barra de fórmulas. Si ves todos los dígitos, pon la columna en formato Número con 0 decimales y cópiala otra vez.'],
      ['¿Puedo recuperar el código de un CSV que contiene 1,94503E+11?', 'No. El archivo solo guarda los seis primeros dígitos, y muchos productos los comparten. Exporta la lista otra vez desde el origen o escanea los productos.'],
      ['¿Qué fórmula añade los ceros en Excel?', '=TEXTO(A1;"0000000000000") escribe un EAN de 13 dígitos. Para un UPC usa 12 ceros. La fórmula rellena cualquier número corto, también uno incorrecto, así que comprueba después el último dígito.'],
      ['¿Cómo evito que Excel cambie los códigos?', 'No abras el CSV con doble clic. Impórtalo con Datos, De texto/CSV y pon la columna como Texto. Microsoft 365 y Excel 2024 tienen además una opción que conserva los ceros a la izquierda.'],
      ['¿Un código válido significa que el producto existe?', 'No. La comprobación solo demuestra que los dígitos encajan. Para ver el producto, busca el código en una base de datos.']],
    l: ['Ayuda de Microsoft: ceros iniciales y números grandes', 'Buscar unas zapatillas por su código de barras (en inglés)', 'Calcular un dígito de control que falta (en inglés)', 'Convertir UPC, EAN y GTIN (en inglés)', '¿Qué significa el código de barras de la caja?'], who: 'Hecho por Barcodes.gg, una base de datos de códigos de barras de zapatillas y streetwear.' },
  fr: { dir: 'fr/', name: 'Français', ms: 'fr-fr', title: 'Réparer les codes EAN et UPC modifiés par Excel', h1: 'Réparez les codes-barres modifiés par Excel',
    description: 'Collez une colonne de codes EAN, UPC ou GTIN. La page remet les zéros manquants, vérifie la clé de contrôle et signale les codes perdus à cause de 1,94E+11.',
    short: 'Collez votre colonne. La page remet les zéros supprimés par Excel, vérifie le dernier chiffre de chaque code et montre les codes à reprendre à la source. Les codes restent dans votre navigateur.',
    input: 'Codes-barres, un par ligne', out: 'Écrire le résultat en', forms: { '': 'forme complète la plus courte', 12: 'UPC, 12 chiffres', 13: 'EAN, 13 chiffres', 14: 'GTIN, 14 chiffres' }, copy: 'Copier la colonne réparée', copied: 'Copié',
    hint: 'Avant de coller le résultat dans Excel, sélectionnez la colonne vide et choisissez le format Texte. Les lignes sans code valide restent vides : les lignes correspondent donc toujours.',
    th: ['Ligne', 'Votre valeur', 'Résultat', 'Constat'], sum: 'Valides : {v}, réparés : {f}, non valides : {i}',
    r: { ok: 'Valide', zeros: 'Réparé : il manquait {n} au début', upce: 'UPC court valide (UPC-E)', book: 'Valide, numéro de livre (ISBN)', magazine: 'Valide, numéro de magazine (ISSN)', store: 'Valide, mais réservé à l’usage interne d’un magasin', coupon: 'Valide, mais c’est un coupon ou un bon', reserved: 'Chiffres valides, mais aucune marque n’utilise ce préfixe', lost: 'Des chiffres sont perdus. Reprenez ce code à la source', letters: 'Pas un code-barres : la valeur contient d’autres caractères', digit: 'Faux : le dernier chiffre doit être {digit}, ou un autre chiffre est faux', length: 'Mauvaise longueur : {n} chiffres' }, zero: ['1 zéro', '{n} zéros'],
    faqT: 'Questions', faq: [
      ['Pourquoi Excel supprime-t-il le zéro au début ?', 'Excel lit le code comme un nombre, et un nombre n’a pas de zéros au début. L’UPC 036000291452 devient 36000291452. Le dernier chiffre est calculé à partir des autres : il prouve donc si le zéro ajouté est correct.'],
      ['Que veut dire 1,94503E+11 ?', 'Avec le format Standard, Excel affiche ainsi un nombre de plus de 11 chiffres. Dans le fichier Excel, le nombre complet est souvent encore là : cliquez sur la cellule et regardez la barre de formule. Si tous les chiffres y sont, mettez la colonne au format Nombre avec 0 décimale et copiez-la de nouveau.'],
      ['Peut-on retrouver le code dans un fichier CSV qui contient 1,94503E+11 ?', 'Non. Le fichier ne garde que les six premiers chiffres, et beaucoup de produits les partagent. Exportez de nouveau la liste depuis la source ou scannez les produits.'],
      ['Quelle formule ajoute les zéros dans Excel ?', '=TEXTE(A1;"0000000000000") écrit un EAN de 13 chiffres. Pour un UPC, mettez 12 zéros. La formule complète tout nombre trop court, même faux : vérifiez donc ensuite le dernier chiffre.'],
      ['Comment empêcher Excel de modifier les codes ?', 'N’ouvrez pas le CSV par un double-clic. Importez-le avec Données, À partir d’un fichier texte/CSV et mettez la colonne en Texte. Microsoft 365 et Excel 2024 ont aussi un réglage qui conserve les zéros au début.'],
      ['Un code valide prouve-t-il que le produit existe ?', 'Non. Le contrôle prouve seulement que les chiffres vont ensemble. Pour voir le produit, cherchez le code dans une base de données.']],
    l: ['Aide de Microsoft : zéros au début et grands nombres', 'Chercher une paire par son code-barres (en anglais)', 'Calculer une clé de contrôle manquante (en anglais)', 'Convertir UPC, EAN et GTIN (en anglais)', 'Que veut dire le code-barres de la boîte ?'], who: 'Créé par Barcodes.gg, une base de codes-barres de sneakers et de streetwear.' },
};
const SAMPLE = ['36000291452', '4006381333931', '1.94503E+11', '036000291453', 'DD1391-100'].join('\n');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const alts = Object.entries(T).map(([l, t]) => `<link rel="alternate" hreflang="${l}" href="${SITE}${t.dir}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${SITE}">`;
const keys = Object.keys(T.en.r).join();
for (const [l, t] of Object.entries(T)) {
  if (Object.keys(t.r).join() !== keys || t.faq.length !== 6 || t.l.length !== 5) throw new Error('text missing: ' + l);
  const up = t.dir ? '../' : '', say = (r) => { const w = reason(r); return t.r[w.key].replace('{n}', w.key === 'zeros' ? t.zero[w.n > 1 ? 1 : 0].replace('{n}', w.n) : w.n).replace('{digit}', w.digit); };
  const rows = list(SAMPLE).map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.input)}</td><td>${form(r, '')}</td><td>${esc(say(r))}</td></tr>`).join('');
  const urls = [MS(t.ms), B, B + 'tools/check-digit-calculator', B + 'tools/gtin-converter', `${P}sneaker-box-label-reader/${t.dir}`];
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: t.title, url: SITE + t.dir, description: t.description, inLanguage: l, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, creator: { '@type': 'Organization', name: 'Barcodes.gg', url: B } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: t.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }];
  mkdirSync('docs/' + t.dir, { recursive: true });
  writeFileSync(`docs/${t.dir}index.html`, `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.description)}">
<link rel="canonical" href="${SITE}${t.dir}">
${alts}
<link rel="stylesheet" href="${up}style.css">
<style>#in{height:12rem;font-variant-numeric:tabular-nums}td{font-variant-numeric:tabular-nums}td:nth-child(3){font-weight:600}</style>
<script type="application/ld+json">${json(ld)}</script>
</head>
<body>
<nav>${Object.entries(T).map(([k, o]) => k === l ? `<b>${o.name}</b>` : `<a href="${up}${o.dir || './'}" lang="${k}" hreflang="${k}">${o.name}</a>`).join(' ')}</nav>
<main>
<h1>${esc(t.h1)}</h1>
<p>${esc(t.short)}</p>
<form id="f" onsubmit="return false">
<label class="wide">${esc(t.input)}<textarea id="in" name="in" spellcheck="false" autocomplete="off">${SAMPLE}</textarea></label>
<label class="wide">${esc(t.out)}<select name="size">${['', 12, 13, 14].map((k) => `<option value="${k}">${esc(t.forms[k])}</option>`).join('')}</select></label>
<button type="button" id="copy">${esc(t.copy)}</button>
</form>
<p class="note">${esc(t.hint)}</p>
<p class="verdict" id="sum" aria-live="polite">${t.sum.replace('{v}', 1).replace('{f}', 1).replace('{i}', 3)}</p>
<div class="scroll"><table><thead><tr>${t.th.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody id="rows">${rows}</tbody></table></div>
<h2>${esc(t.faqT)}</h2>
${t.faq.map(([q, a]) => `<h3>${esc(q)}</h3>\n<p>${esc(a)}</p>`).join('\n')}
<ul>${urls.map((u, i) => `<li><a href="${u}">${esc(t.l[i])}</a></li>`).join('')}</ul>
</main>
<footer><p>${esc(t.who).replace('Barcodes.gg', `<a href="${B}">Barcodes.gg</a>`)} <a href="${REPO}">GitHub</a></p></footer>
<script type="module">
import { form, list, reason } from "${up || './'}list.js";
const t = ${json({ r: t.r, zero: t.zero, sum: t.sum, copy: t.copy, copied: t.copied })}, f = document.getElementById("f"), $ = (id) => document.getElementById(id);
let rows = [];
const say = (r) => { const w = reason(r); return t.r[w.key].replace("{n}", w.key === "zeros" ? t.zero[w.n > 1 ? 1 : 0].replace("{n}", w.n) : w.n).replace("{digit}", w.digit); };
function show() {
  rows = list(f.in.value); const n = (s) => rows.filter((r) => r?.status === s).length;
  $("sum").textContent = t.sum.replace("{v}", n("valid")).replace("{f}", n("fixed")).replace("{i}", n("invalid"));
  $("rows").replaceChildren(...rows.flatMap((r, i) => { if (!r) return []; const tr = document.createElement("tr"); for (const x of [i + 1, r.input, form(r, f.size.value), say(r)]) tr.insertCell().textContent = x; return [tr]; }));
}
f.addEventListener("input", show); show();
$("copy").addEventListener("click", async () => { await navigator.clipboard.writeText(rows.map((r) => (r ? form(r, f.size.value) : "")).join("\\n")); $("copy").textContent = t.copied; setTimeout(() => ($("copy").textContent = t.copy), 1500); });
</script>
</body>
</html>
`);
}
writeFileSync('docs/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.values(T).map((t) => `<url><loc>${SITE}${t.dir}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log('ok', Object.values(T).map((t) => `${t.title.length}/${t.description.length}`).join(' '));
