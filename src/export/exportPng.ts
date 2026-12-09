import { Score } from '../model/types';
import { tokenToAngkaText, tokenToKridhamardawaRaw } from '../notasi/conversion';
import { KRIDHAMARDAWA_CREDIT } from '../notasi/kridhamardawa';

export function downloadScorePngPages(score: Score): number {
  const width = 1240;
  const height = 1754; // A4 @ 150 DPI
  const margin = 88;
  const perBaris = Math.max(1, score.gatraPerBaris || 4);

  const lines: Array<{ kind: 'section' | 'inst' | 'row'; text: string }> = [];
  score.bagian.forEach((bag) => {
    lines.push({
      kind: 'section',
      text: `${bag.label}${bag.irama ? `  (Irama ${bag.irama})` : ''}`,
    });
    bag.instrumen.forEach((ins) => {
      lines.push({ kind: 'inst', text: ins.label });
      for (let i = 0; i < ins.gatra.length; i += perBaris) {
        const chunk = ins.gatra.slice(i, i + perBaris);
        const rowStr = chunk
          .map((g) =>
            g.sel
              .map((c) => {
                const tok = c.lapisan?.[1];
                if (score.notasi === 'angka') return tokenToAngkaText(tok) || '0';
                return tokenToKridhamardawaRaw(tok) || '.';
              })
              .join(' ')
          )
          .join('   |   ');
        lines.push({ kind: 'row', text: rowStr });
      }
    });
  });

  const rowsPerPage = 24;
  const totalPages = Math.max(1, Math.ceil(lines.length / rowsPerPage));
  const slug =
    (score.judul || 'partitur').toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'partitur';

  for (let p = 0; p < totalPages; p += 1) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#1F1B16';
    ctx.textBaseline = 'top';

    let y = margin;
    if (p === 0) {
      ctx.font = 'bold 36px Georgia, serif';
      ctx.fillText(score.judul || 'Partitur Tanpa Judul', margin, y);
      y += 48;

      ctx.font = '18px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#4B443B';
      const sub = `${score.pengarang ? `${score.pengarang} • ` : ''}Laras ${score.laras} Pathet ${score.pathet} • 1=${score.nadaDasar} • ${score.tempo} BPM`;
      ctx.fillText(sub, margin, y);
      y += 38;

      ctx.strokeStyle = '#DDD5C8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(margin, y);
      ctx.lineTo(width - margin, y);
      ctx.stroke();
      y += 28;
    }

    const pageSlice = lines.slice(p * rowsPerPage, (p + 1) * rowsPerPage);
    for (const line of pageSlice) {
      if (line.kind === 'section') {
        y += 12;
        ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = '#7A4A2B';
        ctx.fillText(line.text, margin, y);
        y += 34;
      } else if (line.kind === 'inst') {
        ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = '#6B6257';
        ctx.fillText(line.text, margin, y);
        y += 26;
      } else {
        ctx.font =
          score.notasi === 'angka'
            ? '24px "Plus Jakarta Sans", sans-serif'
            : '28px Kridhamardawa, "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = '#1F1B16';
        ctx.fillText(line.text, margin + 12, y);
        y += 44;
      }
    }

    // Footer wajib
    ctx.strokeStyle = '#D4CFC7';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(margin, height - margin - 26);
    ctx.lineTo(width - margin, height - margin - 26);
    ctx.stroke();

    ctx.font = '13px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#524B43';
    ctx.fillText(KRIDHAMARDAWA_CREDIT.slice(0, 125), margin, height - margin - 16);
    ctx.fillText(`Halaman ${p + 1} / ${totalPages}`, width - margin - 120, height - margin - 16);

    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${slug}-hal-${p + 1}.png`;
    a.click();
  }

  return totalPages;
}
