export function downloadCanvasAsPng(canvas: HTMLCanvasElement, filename: string) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function renderCardToPngAndDownload(opts: {
  filename: string;
  title: string;
  recipient: string;
  sender: string;
  body: string;
  accentHex: string;
  bgHex: string;
  textHex: string;
  fontFamily?: string;
  footerLabel?: string;
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1500;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const fontStack = opts.fontFamily || 'Georgia, serif';

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 1200, 1500);
  grad.addColorStop(0, opts.bgHex);
  grad.addColorStop(1, opts.bgHex === '#231032' ? '#311342' : '#FFF5F8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 1500);

  // Decorative double border
  ctx.strokeStyle = opts.accentHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(56, 56, 1088, 1388);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(244, 114, 182, 0.45)';
  ctx.strokeRect(74, 74, 1052, 1352);

  // Top mark
  ctx.fillStyle = opts.accentHex;
  ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('V3LOVECRAFT KEEPSAKE', 600, 160);

  // Recipient
  ctx.fillStyle = opts.textHex;
  ctx.font = `italic 42px ${fontStack}`;
  ctx.fillText(`For ${opts.recipient || 'Someone Special'}`, 600, 260);

  // Title
  ctx.font = `bold 58px ${fontStack}`;
  wrapText(ctx, opts.title || 'With All My Love', 600, 360, 920, 72);

  // Body
  ctx.fillStyle = opts.textHex;
  ctx.font = `34px ${fontStack}`;
  ctx.textAlign = 'left';
  wrapTextLeft(ctx, opts.body || '', 150, 520, 900, 54);

  // Sender signature
  ctx.textAlign = 'center';
  ctx.fillStyle = opts.accentHex;
  ctx.font = `italic 44px ${fontStack}`;
  ctx.fillText(`Forever yours, ${opts.sender || 'Always'}`, 600, 1290);

  ctx.fillStyle = '#71717A';
  ctx.font = '22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(opts.footerLabel || 'V3LOVECRAFT — Crafted with Love, Made for Memories', 600, 1375);

  downloadCanvasAsPng(canvas, opts.filename);
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(' ');
  let line = '';
  let curY = y;
  for (let i = 0; i < words.length; i += 1) {
    const test = line + words[i] + ' ';
    if (ctx.measureText(test).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, curY);
      line = words[i] + ' ';
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line.trim(), x, curY);
}

function wrapTextLeft(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const paragraphs = text.split('\n');
  let curY = y;
  for (const para of paragraphs) {
    if (!para.trim()) {
      curY += lineHeight * 0.6;
      continue;
    }
    const words = para.split(' ');
    let line = '';
    for (let i = 0; i < words.length; i += 1) {
      const test = line + words[i] + ' ';
      if (ctx.measureText(test).width > maxWidth && i > 0) {
        ctx.fillText(line.trim(), x, curY);
        line = words[i] + ' ';
        curY += lineHeight;
      } else {
        line = test;
      }
      if (curY > 1180) return;
    }
    ctx.fillText(line.trim(), x, curY);
    curY += lineHeight * 1.15;
    if (curY > 1180) return;
  }
}

export async function compressImageFile(file: File, maxDim = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  });
}
