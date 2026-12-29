import { useEffect, useMemo, useRef } from 'react';
import Chart from 'chart.js/auto';
import { useProjects } from '../context/ProjectsContext';

function getColors(isDark) {
  return {
    text: isDark ? '#e5e7eb' : '#44403c',
    grid: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.07)',
    angleLines: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.1)',
    backdrop: isDark ? 'rgba(15,17,21,0.8)' : 'rgba(255,255,255,0.85)',
  };
}

const COMPETENCY_RULES = [
  {
    label: 'Video & Editing',
    match: (p, tools) =>
      p.category === 'video' || tools.some((t) => /capcut|premiere|davinci|video/.test(t)),
  },
  {
    label: 'Kamera & Foto',
    match: (p, tools) =>
      p.category === 'foto' ||
      tools.some((t) => /nikon|canon|sony|lightroom|camera|foto|photo/.test(t)),
  },
  {
    label: 'Desain & UI',
    match: (p, tools) =>
      p.category === 'desain' || tools.some((t) => /canva|figma|tailwind|photoshop/.test(t)),
  },
  {
    label: 'Web & Cloud',
    match: (p, tools) =>
      p.category === 'web' ||
      tools.some((t) => /react|next\.js|vite|typescript|supabase|vercel/.test(t)),
  },
  {
    label: 'AI & Otomasi',
    match: (_, tools) =>
      tools.some((t) => /chatgpt|groq|gemini|tesseract|telegram|\ba\.?i\b/.test(t)),
  },
  {
    label: 'Multi-Platform',
    match: (_, tools) =>
      tools.some((t) => /capacitor|electron|leaflet|phaser|android/.test(t)),
  },
];

export function computeCompetencyStats(projects) {
  return COMPETENCY_RULES.map((rule) => {
    const count = projects.filter((p) => {
      const tools = (p.tech || []).map((t) => t.toLowerCase());
      return rule.match(p, tools);
    }).length;
    return { label: rule.label, count };
  });
}

export function SkillsRadarChart({ isDark }) {
  const { projects } = useProjects();
  const canvasRef = useRef(null);
  const chartRef = useRef(null);
  const initialIsDarkRef = useRef(isDark);

  const competencyStats = useMemo(() => computeCompetencyStats(projects), [projects]);
  const suggestedMax = Math.max(3, ...competencyStats.map((item) => item.count));

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return undefined;

    const colors = getColors(initialIsDarkRef.current);
    chartRef.current = new Chart(ctx, {
      type: 'radar',
      data: {
        labels: competencyStats.map((c) => c.label),
        datasets: [
          {
            label: 'Jumlah Proyek',
            data: competencyStats.map((c) => c.count),
            backgroundColor: 'rgba(79, 70, 229, 0.2)',
            borderColor: 'rgba(79, 70, 229, 1)',
            borderWidth: 2,
            pointBackgroundColor: 'rgba(79, 70, 229, 1)',
            pointBorderColor: '#fff',
            pointHoverBackgroundColor: '#fff',
            pointHoverBorderColor: 'rgba(79, 70, 229, 1)',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            beginAtZero: true,
            suggestedMax,
            angleLines: { color: colors.angleLines },
            grid: { color: colors.grid },
            pointLabels: {
              font: { size: 12, family: "'Inter', sans-serif" },
              color: colors.text,
            },
            ticks: {
              stepSize: 1,
              precision: 0,
              color: colors.text,
              backdropColor: colors.backdrop,
            },
          },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context) => `${context.raw} dari ${projects.length} proyek`,
            },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [competencyStats, projects.length, suggestedMax]);

  useEffect(() => {
    if (!chartRef.current) return;
    const colors = getColors(isDark);
    chartRef.current.options.scales.r.pointLabels.color = colors.text;
    chartRef.current.options.scales.r.grid.color = colors.grid;
    chartRef.current.options.scales.r.angleLines.color = colors.angleLines;
    chartRef.current.options.scales.r.ticks.color = colors.text;
    chartRef.current.options.scales.r.ticks.backdropColor = colors.backdrop;
    chartRef.current.update();
  }, [isDark]);

  return (
    <div className="chart-container">
      <canvas ref={canvasRef} />
    </div>
  );
}

export function ToolsBarChart({ isDark }) {
  const { projects } = useProjects();
  const canvasRef = useRef(null);
  const chartRef = useRef(null);
  const initialIsDarkRef = useRef(isDark);

  const sortedTools = useMemo(() => {
    const counts = {};
    projects.forEach((p) => {
      (p.tech || []).forEach((t) => {
        counts[t] = (counts[t] || 0) + 1;
      });
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [projects]);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return undefined;

    const colors = getColors(initialIsDarkRef.current);
    chartRef.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: sortedTools.map(([name]) => name),
        datasets: [
          {
            label: 'Jumlah Proyek',
            data: sortedTools.map(([, count]) => count),
            backgroundColor: 'rgba(99, 102, 241, 0.8)',
            borderRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: 'y',
        scales: {
          x: {
            beginAtZero: true,
            grid: { display: false },
            ticks: { stepSize: 1, precision: 0, color: colors.text },
          },
          y: {
            grid: { display: false },
            ticks: { color: colors.text },
          },
        },
        plugins: { legend: { display: false } },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [sortedTools]);

  useEffect(() => {
    if (!chartRef.current) return;
    const colors = getColors(isDark);
    chartRef.current.options.scales.x.ticks.color = colors.text;
    chartRef.current.options.scales.y.ticks.color = colors.text;
    chartRef.current.update();
  }, [isDark]);

  return (
    <div className="chart-container max-w-3xl">
      <canvas ref={canvasRef} />
    </div>
  );
}
