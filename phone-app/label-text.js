// Le résultat est du texte brut à relire. Aucune hypothèse sur le produit.
(() => {
  'use strict';
  const heading = /(?:\b(?:liste des\s+)?ingr[ée]dients?\b|\bcomposition\b(?!\s+nutritionnelle)|\b(?:ingredientes|ingredienti|zutaten|ingredi[eë]nten|składniki)\b)[ \t]*[:：-]?[ \t]*/gi;
  const language = /(?:^|[\s|/.])[\[(]?(fr|en|gb|de|it|es|nl|pt|pl)[\])]?[ \t]*[.:-]?[ \t]*$/i;
  const end = /\b(?:valeurs? (?:nutritives?|[ée]nerg[ée]tiques?|nutritionnelles?)|(?:informations?|d[ée]clarations?|composition) nutritionnelles?|nutrition facts|nutrition information|poids net|conseils? (?:de conservation|de pr[ée]paration|d[’']utilisation)|mode d[’']emploi|apr[èe]s ouverture)\b|(?:^|[\s.|])(?:[àa] (?:conserver|consommer|garder)\b|conservation\s*[:：])|(?:^|[\n.|])\s*(?:pour 100\s*(?:g|ml)\b|[ée]nergie\b|glucides\b|mati[èe]res grasses\s+\d)/i;
  const traces = /\b(?:peut (?:[ée]galement |aussi )?contenir|traces?|allerg[èe]nes?|may (?:also )?contain)\b/i;

  function extract(raw) {
    const source = typeof raw==='string' ? raw.normalize('NFC').replace(/\r\n?/g,'\n').replace(/[^\S\n]+/g,' ').trim() : '';
    const sections=[];
    for (const match of source.matchAll(heading)) {
      const before=source.slice(Math.max(0,match.index-18),match.index);
      const locale=before.match(language);
      // Écarter les mentions en milieu de phrase, notamment « *ingrédients issus de… ».
      if (!locale && !/[:：]/.test(match[0]) && before && !/[\n.|] *$/.test(before)) continue;
      const french=/ingrédient|liste des|composition/i.test(match[0]);
      const other=/^(?:ingredientes|ingredienti|zutaten|ingredi[eë]nten|składniki)/i.test(match[0]);
      const priority=locale ? (locale[1].toLowerCase()==='fr'?3:0) : other?0:french?2:1;
      sections.push({start:match.index-(locale?.[0].length||0),body:match.index+match[0].length,priority});
    }
    const chosen=sections.reduce((best,s)=>!best || s.priority>best.priority?s:best,null);
    const start=chosen?.body||0;
    const next=sections.find(s=>s.start>=start);
    const block=source.slice(start,next?.start);
    const cut=block.search(end);
    const stop=cut<0?block.length:cut+(block[cut]==='.'?1:0);
    const text=block.slice(0,stop).trim()
      .replace(/\s+/g,' ')
      .replace(/\b(\d{1,2}|100)\s*([.,])\s*(\d{1,3})(?= *%)/g,'$1$2$3')
      .replace(/ +([,;.])/g,'$1');
    let warning='';
    if (!text || !/[a-zÀ-ÿ]/i.test(text)) warning='Liste illisible. Reprends une photo plus proche.';
    else if (text.length>5000) warning='Texte trop long. Conserve uniquement la liste et les traces.';
    else if (traces.test(source.slice(0,start)) || traces.test(source.slice(start+stop)))
      warning='Une mention de traces ou d’allergènes apparaît hors du bloc. Vérifie le texte complet.';
    else if (!chosen) warning='Début de liste non repéré. Vérifie les limites du texte.';
    else if (chosen.priority<2) warning='Langue incertaine. Vérifie que la liste est en français.';
    else if (sections.some(s=>s!==chosen && s.priority>=2))
      warning='Plusieurs listes détectées. Vérifie celle du produit.';
    else if (/[,;:–-]$|�|(?:\d[OoIl]+|[OoIl]+\d+)\s*%/.test(text) ||
      (text.match(/[([{]/g)||[]).length!==(text.match(/[)\]}]/g)||[]).length)
      warning='Lecture incertaine. Vérifie la fin de la liste et les quantités.';
    return {text,hasHeading:!!chosen,warning};
  }
  globalThis.LabelText={extract};
  if(typeof module!=='undefined')module.exports=globalThis.LabelText;
})();
