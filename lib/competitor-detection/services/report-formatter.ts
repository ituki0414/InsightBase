/**
 * Fixed template report formatter
 * Generates consistent markdown report with exact headings and structure
 */

import type { RankedCompetitor } from './ranking';

interface ReportInput {
  targetStore: {
    name: string;
    formatted_address?: string;
    nearest_station?: string;
  };
  competitors: {
    direct: RankedCompetitor[];
    regional: RankedCompetitor[];
    experiential: RankedCompetitor[];
  };
}

/**
 * Format competitor table row
 */
function formatCompetitorRow(competitor: RankedCompetitor, rank: number): string {
  const distance = Math.round(competitor.distance_m || 0);
  const rating = competitor.rating ? competitor.rating.toFixed(1) : '-';
  const reviews = competitor.user_ratings_total || '-';
  const score = (competitor.total_score * 100).toFixed(0);
  const badges = competitor.reason_badges?.join(' ') || '-';

  return `| ${rank} | ${competitor.name} | ${distance}m | ${rating} | ${reviews} | ${score} | ${badges} |`;
}

/**
 * Generate fixed template report
 */
export function generateFixedTemplateReport(input: ReportInput): string {
  const { targetStore, competitors } = input;

  const sections: string[] = [];

  // Header
  sections.push(`# ${targetStore.name} - 競合分析レポート\n`);
  sections.push(`**対象店舗**: ${targetStore.name}`);
  if (targetStore.formatted_address) {
    sections.push(`**所在地**: ${targetStore.formatted_address}`);
  }
  if (targetStore.nearest_station) {
    sections.push(`**最寄駅**: ${targetStore.nearest_station}`);
  }
  sections.push('');
  sections.push('---\n');

  // Section I: Direct Competitors (超直接競合)
  sections.push('## Ⅰ. 超直接競合（同一駅圏・同業態）\n');
  sections.push('**定義**: 同じ駅圏内にあり、同じ業態で営業している競合店舗。顧客の選択時に最も直接的に比較される。\n');

  if (competitors.direct.length > 0) {
    sections.push('| No | 店舗名 | 距離 | 評価 | レビュー数 | スコア | 競合理由 |');
    sections.push('|:---:|:---|:---:|:---:|:---:|:---:|:---|');

    competitors.direct.forEach((comp, idx) => {
      sections.push(formatCompetitorRow(comp, idx + 1));
    });
  } else {
    sections.push('*該当する競合店舗はありません。*');
  }

  sections.push('');

  // Section II: Regional Competitors (地域競合)
  sections.push('## Ⅱ. 地域競合（隣駅・沿線）\n');
  sections.push('**定義**: 隣駅や同一沿線上にあり、商圏が部分的に重なる競合店舗。駅利用者や地域住民が選択肢として検討する可能性がある。\n');

  if (competitors.regional.length > 0) {
    sections.push('| No | 店舗名 | 距離 | 評価 | レビュー数 | スコア | 競合理由 |');
    sections.push('|:---:|:---|:---:|:---:|:---:|:---:|:---|');

    competitors.regional.forEach((comp, idx) => {
      sections.push(formatCompetitorRow(comp, idx + 1));
    });
  } else {
    sections.push('*該当する競合店舗はありません。*');
  }

  sections.push('');

  // Section III: Experiential Competitors (コンセプト・広域競合)
  sections.push('## Ⅲ. コンセプト・広域競合（目的地型）\n');
  sections.push('**定義**: 距離は離れているが、独自のコンセプトや体験価値で顧客を引きつける競合店舗。旗艦店、醸造所併設タップルーム、観光地型店舗など。\n');

  if (competitors.experiential.length > 0) {
    sections.push('| No | 店舗名 | 距離 | 評価 | レビュー数 | スコア | 競合理由 |');
    sections.push('|:---:|:---|:---:|:---:|:---:|:---:|:---|');

    competitors.experiential.forEach((comp, idx) => {
      sections.push(formatCompetitorRow(comp, idx + 1));
    });
  } else {
    sections.push('*該当する競合店舗はありません。*');
  }

  sections.push('');

  // Footer
  sections.push('---\n');
  sections.push('*Data © Google*');

  return sections.join('\n');
}
