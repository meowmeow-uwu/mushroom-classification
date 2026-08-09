export interface SampleImage {
  id: string;
  name: string;
  species: string;
  edibility: string;
  dataUrl: string;
}

/**
 * Generates high-quality procedural mushroom sample images on HTML Canvas
 */
export function generateSampleImages(): SampleImage[] {
  const samples: { id: string; name: string; species: string; edibility: string; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void }[] = [
    {
      id: 'amanita',
      name: 'Fly Agaric (Sample 1)',
      species: 'Amanita muscaria',
      edibility: 'Toxic',
      draw: (ctx, w, h) => {
        // Forest Background
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#1e293b');
        bg.addColorStop(1, '#0f172a');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Moss Ground
        ctx.fillStyle = '#14532d';
        ctx.beginPath();
        ctx.ellipse(w / 2, h * 0.85, w * 0.45, h * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();

        // Stipe (Stem)
        const stem = ctx.createLinearGradient(w * 0.4, 0, w * 0.6, 0);
        stem.addColorStop(0, '#f8fafc');
        stem.addColorStop(1, '#e2e8f0');
        ctx.fillStyle = stem;
        ctx.beginPath();
        ctx.moveTo(w * 0.44, h * 0.85);
        ctx.lineTo(w * 0.47, h * 0.45);
        ctx.lineTo(w * 0.53, h * 0.45);
        ctx.lineTo(w * 0.56, h * 0.85);
        ctx.closePath();
        ctx.fill();

        // Cap (Red Dome)
        const cap = ctx.createRadialGradient(w * 0.45, h * 0.35, w * 0.05, w * 0.5, h * 0.45, w * 0.35);
        cap.addColorStop(0, '#ef4444');
        cap.addColorStop(0.7, '#dc2626');
        cap.addColorStop(1, '#991b1b');
        ctx.fillStyle = cap;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.48, w * 0.32, Math.PI, 0, false);
        ctx.fill();

        // White Warts / Spots
        ctx.fillStyle = '#ffffff';
        const spots = [
          [w * 0.5, h * 0.28, 12],
          [w * 0.38, h * 0.35, 10],
          [w * 0.62, h * 0.36, 11],
          [w * 0.28, h * 0.42, 9],
          [w * 0.72, h * 0.43, 9],
          [w * 0.48, h * 0.38, 14],
          [w * 0.58, h * 0.26, 8]
        ];
        spots.forEach(([x, y, r]) => {
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    },
    {
      id: 'boletus',
      name: 'Porcini (Sample 2)',
      species: 'Boletus edulis',
      edibility: 'Choice Edible',
      draw: (ctx, w, h) => {
        // Soil Background
        ctx.fillStyle = '#1c1917';
        ctx.fillRect(0, 0, w, h);

        // Thick Bulbous Stem
        const stem = ctx.createLinearGradient(w * 0.35, 0, w * 0.65, 0);
        stem.addColorStop(0, '#f5f5f4');
        stem.addColorStop(0.5, '#e7e5e4');
        stem.addColorStop(1, '#d6d3d1');
        ctx.fillStyle = stem;
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.65, w * 0.16, h * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();

        // Brown Convex Cap
        const cap = ctx.createRadialGradient(w * 0.45, h * 0.3, w * 0.05, w * 0.5, h * 0.4, w * 0.35);
        cap.addColorStop(0, '#a16207');
        cap.addColorStop(0.7, '#854d0e');
        cap.addColorStop(1, '#713f12');
        ctx.fillStyle = cap;
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.4, w * 0.34, h * 0.18, 0, Math.PI, 0, false);
        ctx.fill();

        // Spongy Pore Rim underneath
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.41, w * 0.32, h * 0.04, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    {
      id: 'chanterelle',
      name: 'Golden Chanterelle (Sample 3)',
      species: 'Cantharellus cibarius',
      edibility: 'Choice Edible',
      draw: (ctx, w, h) => {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, w, h);

        // Golden Funnel Mushroom
        const gold = ctx.createLinearGradient(0, 0, w, h);
        gold.addColorStop(0, '#facc15');
        gold.addColorStop(0.5, '#eab308');
        gold.addColorStop(1, '#ca8a04');
        ctx.fillStyle = gold;

        // Wavy Funnel Cap
        ctx.beginPath();
        ctx.moveTo(w * 0.2, h * 0.35);
        ctx.bezierCurveTo(w * 0.35, h * 0.45, w * 0.65, h * 0.45, w * 0.8, h * 0.35);
        ctx.bezierCurveTo(w * 0.7, h * 0.25, w * 0.3, h * 0.25, w * 0.2, h * 0.35);
        ctx.fill();

        // Downward Tapering Stem with False Gills
        ctx.beginPath();
        ctx.moveTo(w * 0.25, h * 0.36);
        ctx.lineTo(w * 0.45, h * 0.8);
        ctx.lineTo(w * 0.55, h * 0.8);
        ctx.lineTo(w * 0.75, h * 0.36);
        ctx.closePath();
        ctx.fill();
      }
    },
    {
      id: 'oyster',
      name: 'Pearl Oyster (Sample 4)',
      species: 'Pleurotus ostreatus',
      edibility: 'Choice Edible',
      draw: (ctx, w, h) => {
        ctx.fillStyle = '#18181b';
        ctx.fillRect(0, 0, w, h);

        // Oyster Shell Clusters
        const cluster = [
          [w * 0.4, h * 0.45, w * 0.22, h * 0.15, '#e4e4e7'],
          [w * 0.6, h * 0.38, w * 0.25, h * 0.18, '#d4d4d8'],
          [w * 0.35, h * 0.62, w * 0.26, h * 0.16, '#a1a1aa']
        ];

        cluster.forEach(([x, y, rx, ry, color]) => {
          ctx.fillStyle = color as string;
          ctx.beginPath();
          ctx.ellipse(x as number, y as number, rx as number, ry as number, -0.2, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    },
    {
      id: 'gyromitra',
      name: 'False Morel (Sample 5)',
      species: 'Gyromitra esculenta',
      edibility: 'Deadly',
      draw: (ctx, w, h) => {
        ctx.fillStyle = '#0c0a09';
        ctx.fillRect(0, 0, w, h);

        // Stipe
        ctx.fillStyle = '#e7e5e4';
        ctx.fillRect(w * 0.42, h * 0.55, w * 0.16, h * 0.3);

        // Brain-like convoluted cap
        const capGradient = ctx.createRadialGradient(w * 0.5, h * 0.35, w * 0.05, w * 0.5, h * 0.35, w * 0.3);
        capGradient.addColorStop(0, '#7f1d1d');
        capGradient.addColorStop(0.6, '#450a0a');
        capGradient.addColorStop(1, '#292524');
        ctx.fillStyle = capGradient;

        // Folds
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.38, w * 0.28, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#991b1b';
        ctx.lineWidth = 6;
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.arc(w * 0.35 + i * 20, h * 0.3 + (i % 2) * 20, 25, 0, Math.PI);
          ctx.stroke();
        }
      }
    }
  ];

  return samples.map((s) => {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      s.draw(ctx, 400, 400);
    }
    return {
      id: s.id,
      name: s.name,
      species: s.species,
      edibility: s.edibility,
      dataUrl: canvas.toDataURL('image/png')
    };
  });
}
