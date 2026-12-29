import { useEffect, useMemo, useRef } from 'react';
import Chart from 'chart.js/auto';
import { skillsData } from '../data/profile';
import { useProjects } from '../context/ProjectsContext';

function getColors(isDark) {
  return {
    text: isDark ? '#e5e7eb' : '#44403c',
    grid: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
    angleLines: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
    backdrop: isDark ? 'rgba(0,0,0,0)' : 'rgba(255,255,255,0.9)',
  };
}

export function SkillsRadarChart({ isDark }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);
  const initialIsDarkRef = useRef(isDark);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return undefined;

    const colors = getColors(initialIsDarkRef.current);
    chartRef.current = new Chart(ctx, {
      type: 'radar',
      data: {
        labels: skillsData.labels,
        datasets: [
          {
            label: 'Tingkat Keahlian',
            data: skillsData.data,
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
            angleLines: { color: colors.angleLines },
            grid: { color: colors.grid },
            pointLabels: {
              font: { size: 12, family: "'Inter', sans-serif" },
              color: colors.text,
            },
            ticks: { display: false, max: 100, backdropColor: colors.backdrop },
          },
        },
        plugins: { legend: { display: false } },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!chartRef.current) return;
    const colors = getColors(isDark);
    chartRef.current.options.scales.r.pointLabels.color = colors.text;
    chartRef.current.options.scales.r.grid.color = colors.grid;
    chartRef.current.options.scales.r.angleLines.color = colors.angleLines;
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

  const toolCounts = useMemo(() => {
    const counts = {};
    projects.forEach((p) => {
      p.tech.forEach((t) => {
        counts[t] = (counts[t] || 0) + 1;
      });
    });
    return counts;
  }, [projects]);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return undefined;

    const colors = getColors(initialIsDarkRef.current);
    chartRef.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: Object.keys(toolCounts),
        datasets: [
          {
            label: 'Jumlah Proyek',
            data: Object.values(toolCounts),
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
            ticks: { stepSize: 1, color: colors.text },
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
  }, [toolCounts]);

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
