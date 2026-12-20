/**
 * Narong Online Academy V7.1 — Deterministic Fixed-Form Certificate Renderer
 * Preserves the exact 16:9 official form (assets/NOA_Certificate_Form.webp).
 * Replaces ONLY the 5 approved editable fields (plus optional Duration text if enabled).
 */
window.NOA_CERT = (function () {
  const TEMPLATE_PATH = 'assets/NOA_Certificate_Form.webp';

  function getTemplateSource() {
    return window.NOA_TEMPLATE_DATA_URI || TEMPLATE_PATH;
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('ไม่สามารถโหลดไฟล์แบบฟอร์มเกียรติบัตรได้: ' + src));
      img.src = src;
    });
  }

  function hasProhibitedText(values) {
    const joined = values.join(' ').toUpperCase();
    for (const word of window.NOA_DATA.PROHIBITED_CERT_WORDS) {
      if (joined.includes(word.toUpperCase())) {
        return word;
      }
    }
    return null;
  }

  function fitText(ctx, text, maxWidth, fontFamily, maxPx, minPx, weight = '700') {
    let size = maxPx;
    while (size >= minPx) {
      ctx.font = `${weight} ${size}px ${fontFamily}`;
      if (ctx.measureText(text).width <= maxWidth) {
        return size;
      }
      size -= 1;
    }
    return minPx;
  }

  function hasThai(text) {
    return /[\u0E00-\u0E7F]/.test(String(text || ''));
  }

  /**
   * Samples clean background color directly beside a placeholder region
   * so erasing sample text blends seamlessly with the form.
   */
  function sampleColor(ctx, x, y) {
    try {
      const p = ctx.getImageData(Math.max(0, Math.round(x)), Math.max(0, Math.round(y)), 1, 1).data;
      return `rgb(${p[0]}, ${p[1]}, ${p[2]})`;
    } catch (_) {
      return '#fefefe';
    }
  }

  /**
   * Renders the certificate on the hidden canvas and returns a PNG data URL.
   */
  async function render(data, options = {}) {
    const {
      learnerFullName,
      courseTitle,
      completionDateFormatted,
      certificateId,
      scoreText,
      duration
    } = data;

    const badWord = hasProhibitedText([learnerFullName, courseTitle, completionDateFormatted, certificateId, scoreText]);
    if (badWord) {
      throw new Error(`พบคำต้องห้ามบนเกียรติบัตรตามกฎ V7.1: "${badWord}"`);
    }

    const canvas = document.getElementById('cert-canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    const img = await loadImage(getTemplateSource());
    const W = img.naturalWidth || 1600;
    const H = img.naturalHeight || 900;
    canvas.width = W;
    canvas.height = H;

    // 1. Draw the exact untouched official form
    ctx.drawImage(img, 0, 0, W, H);

    // Coordinate ratios precisely calibrated to NOA_Certificate_Form.webp (16:9)
    // Preserves "This certificate is proudly presented to" and "for successfully completing the course"
    // while completely clearing [Learner Full Name] and [Course Title] including brackets.
    const regions = {
      name: { x: 0.22, y: 0.392, w: 0.56, h: 0.080, cy: 0.432 },
      title: { x: 0.24, y: 0.522, w: 0.52, h: 0.064, cy: 0.554 },
      durationLine: { x: 0.30, y: 0.590, w: 0.40, h: 0.032, cy: 0.606 },
      date: { x: 0.245, y: 0.720, w: 0.145, h: 0.048, cy: 0.745, cx: 0.317 },
      certId: { x: 0.405, y: 0.720, w: 0.190, h: 0.048, cy: 0.745, cx: 0.500 },
      score: { x: 0.610, y: 0.720, w: 0.145, h: 0.048, cy: 0.745, cx: 0.682 }
    };

    const clearBox = (r, sampleYOffset = 0.004) => {
      const bg = sampleColor(ctx, (r.x - 0.01) * W, (r.y + r.h * 0.5 + sampleYOffset) * H);
      ctx.fillStyle = bg;
      ctx.fillRect(r.x * W, r.y * H, r.w * W, r.h * H);
    };

    // Erase sample placeholders ONLY inside editable regions
    clearBox(regions.name, 0);
    clearBox(regions.title, 0);
    clearBox(regions.date, 0);
    clearBox(regions.certId, 0);
    clearBox(regions.score, 0);

    if (options.replaceDuration && duration) {
      clearBox(regions.durationLine, 0);
    }

    // Wait briefly for web fonts if available
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (_) {}
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const navy = '#0b1f3a';

    // Field 1: Learner Full Name (adaptive font for Latin vs Thai)
    const nameFont = hasThai(learnerFullName) ? "'Sarabun', sans-serif" : "'Playfair Display', Georgia, serif";
    const nameMaxPx = Math.round(H * (hasThai(learnerFullName) ? 0.052 : 0.058));
    const nameSize = fitText(ctx, learnerFullName, W * 0.54, nameFont, nameMaxPx, Math.round(H * 0.028), '600');
    ctx.font = `600 ${nameSize}px ${nameFont}`;
    ctx.fillStyle = navy;
    ctx.fillText(learnerFullName, W * 0.50, H * regions.name.cy);

    // Field 2: Course Title — Certificate ALWAYS displays high-level academic English only
    const academicCourseTitle = hasThai(courseTitle)
      ? window.NOA_DATA.toAcademicEnglishTitle(courseTitle, options.category)
      : courseTitle;
    const titleFont = "'Playfair Display', Georgia, serif";
    const titleMaxPx = Math.round(H * 0.042);
    const titleSize = fitText(ctx, academicCourseTitle, W * 0.50, titleFont, titleMaxPx, Math.round(H * 0.022), '600');
    ctx.font = `600 ${titleSize}px ${titleFont}`;
    ctx.fillStyle = navy;
    ctx.fillText(academicCourseTitle, W * 0.50, H * regions.title.cy);

    // Optional Duration override if user opted in via Settings
    if (options.replaceDuration && duration) {
      const durText = `Online Learning  |  Self-Paced  |  ${duration}`;
      const durSize = fitText(ctx, durText, W * 0.39, "'Sarabun', sans-serif", Math.round(H * 0.020), Math.round(H * 0.013), '500');
      ctx.font = `500 ${durSize}px 'Sarabun', sans-serif`;
      ctx.fillStyle = '#253852';
      ctx.fillText(durText, W * 0.50, H * regions.durationLine.cy);
    }

    // Field 3: Date of Completion
    const dateSize = fitText(ctx, completionDateFormatted, W * 0.135, "'Sarabun', sans-serif", Math.round(H * 0.023), Math.round(H * 0.014), '600');
    ctx.font = `600 ${dateSize}px 'Sarabun', sans-serif`;
    ctx.fillStyle = navy;
    ctx.fillText(completionDateFormatted, W * regions.date.cx, H * regions.date.cy);

    // Field 4: Certificate ID
    const idSize = fitText(ctx, certificateId, W * 0.180, "'Sarabun', sans-serif", Math.round(H * 0.021), Math.round(H * 0.013), '600');
    ctx.font = `600 ${idSize}px 'Sarabun', sans-serif`;
    ctx.fillStyle = navy;
    ctx.fillText(certificateId, W * regions.certId.cx, H * regions.certId.cy);

    // Field 5: Result / Score
    const scoreSize = fitText(ctx, scoreText, W * 0.135, "'Sarabun', sans-serif", Math.round(H * 0.023), Math.round(H * 0.014), '600');
    ctx.font = `600 ${scoreSize}px 'Sarabun', sans-serif`;
    ctx.fillStyle = navy;
    ctx.fillText(scoreText, W * regions.score.cx, H * regions.score.cy);

    return {
      dataUrl: canvas.toDataURL('image/png'),
      width: W,
      height: H
    };
  }

  function downloadPng(dataUrl, fileName) {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = fileName.endsWith('.png') ? fileName : `${fileName}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function printAsPdf(dataUrl, title) {
    const win = window.open('', '_blank', 'width=1100,height=700');
    if (!win) {
      throw new Error('เบราว์เซอร์บล็อกหน้าต่างใหม่ กรุณาอนุญาต Pop-up เพื่อพิมพ์เป็น PDF');
    }
    win.document.write(`<!DOCTYPE html>
      <html><head><title>${title}</title>
      <style>
        @page { size: landscape; margin: 0; }
        html, body { margin: 0; padding: 0; background: #fff; display: flex; align-items: center; justify-content: center; height: 100vh; }
        img { width: 100%; height: auto; max-height: 100vh; object-fit: contain; }
      </style></head>
      <body><img src="${dataUrl}" onload="setTimeout(function(){ window.print(); }, 250);" /></body></html>`);
    win.document.close();
  }

  return { render, downloadPng, printAsPdf };
})();
