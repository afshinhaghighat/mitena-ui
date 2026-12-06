import type { Chart, ChartConfiguration, ChartType } from "chart.js";
import { prefersReducedMotion, readTheme, watchTheme, withAlpha, type IntegrationTheme } from "./theme.ts";

/** Fills in Mitena UI colors, fonts, grid and tooltip styles; your config wins where it sets a value. */
export function themeChartConfig<T extends ChartType>(config: ChartConfiguration<T>, theme: IntegrationTheme): ChartConfiguration<T> {
  const type = config.type as string;
  const filled = type === "bar" || type === "doughnut" || type === "pie" || type === "polarArea";
  const datasets = config.data.datasets.map((d, i) => {
    const color = theme.series[i % theme.series.length]!;
    const circular = type === "doughnut" || type === "pie" || type === "polarArea";
    return {
      borderColor: circular ? theme.surface : color,
      backgroundColor: circular ? theme.series : filled ? color : withAlpha(color, 0.12),
      pointBackgroundColor: color,
      pointBorderColor: theme.surface,
      pointRadius: 3,
      pointHoverRadius: 5,
      borderWidth: circular ? 2 : 2,
      borderRadius: type === "bar" ? 6 : undefined,
      tension: 0.35,
      fill: type === "line" && i === 0,
      ...d,
    };
  });
  const scale = { grid: { color: theme.border }, border: { color: theme.border }, ticks: { color: theme.muted } };
  const options = (config.options ?? {}) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  const circular = type === "doughnut" || type === "pie" || type === "polarArea";
  return {
    ...config,
    data: { ...config.data, datasets } as ChartConfiguration<T>["data"],
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: prefersReducedMotion() ? false : undefined,
      color: theme.muted,
      font: { family: theme.font },
      ...options,
      plugins: {
        ...options.plugins,
        legend: { position: "bottom", labels: { color: theme.muted, usePointStyle: true, boxWidth: 8, padding: 16, font: { family: theme.font } }, ...options.plugins?.legend },
        tooltip: {
          backgroundColor: theme.text,
          titleColor: theme.surface,
          bodyColor: theme.surface,
          padding: 10,
          cornerRadius: 8,
          titleFont: { family: theme.font, weight: "bold" },
          bodyFont: { family: theme.font },
          ...options.plugins?.tooltip,
        },
      },
      scales: circular ? options.scales : { x: { ...scale, ...options.scales?.x, grid: { display: false, ...options.scales?.x?.grid } }, y: { ...scale, ...options.scales?.y } },
    } as ChartConfiguration<T>["options"],
  };
}

export interface MountedChart {
  chart: Chart;
  destroy(): void;
}

/**
 * Renders a Chart.js chart on `canvas` with the Mitena UI theme of its
 * surroundings and re-themes it when the theme or color scheme changes.
 * Chart.js is loaded on demand.
 */
export async function mountChart<T extends ChartType>(canvas: HTMLCanvasElement, config: ChartConfiguration<T>): Promise<MountedChart> {
  const { default: ChartJS } = await import("chart.js/auto");
  const chart = new ChartJS(canvas, themeChartConfig(config, readTheme(canvas)) as ChartConfiguration);
  const stop = watchTheme(canvas, () => {
    const next = themeChartConfig(config, readTheme(canvas));
    chart.data = next.data as Chart["data"];
    chart.options = next.options as Chart["options"];
    chart.update("none");
  });
  return {
    chart,
    destroy() {
      stop();
      chart.destroy();
    },
  };
}
