import Papa from 'papaparse';
import { FACTOR_LABELS } from '@/lib/types';

interface StoreData {
  name: string;
  address: string;
  rating?: number;
  ratings_total?: number;
}

interface AnalysisData {
  scores: Record<string, number>;
  summary: {
    overall_impression: string;
    strengths: string[];
    weaknesses: string[];
  };
  average_rating: number;
  review_count: number;
}

interface ExportData {
  store: StoreData;
  analysis: AnalysisData;
  analyzed_at: string;
}

export const exportToCSV = (data: ExportData) => {
  // CSVデータを作成
  const csvData = [
    // 基本情報
    ['店舗名', data.store.name],
    ['住所', data.store.address],
    ['Google評価', data.store.rating?.toFixed(1) || 'N/A'],
    ['レビュー件数', data.store.ratings_total?.toString() || 'N/A'],
    ['分析日時', new Date(data.analyzed_at).toLocaleString('ja-JP')],
    [''], // 空行

    // 総合スコア
    ['総合スコア', Math.round(Object.values(data.analysis.scores).reduce((sum, val) => sum + val, 0) / 6).toString()],
    [''], // 空行

    // 6評価軸スコア
    ['評価軸', 'スコア'],
    ...Object.entries(data.analysis.scores).map(([key, value]) => {
      const factorKey = key as keyof typeof FACTOR_LABELS;
      return [FACTOR_LABELS[factorKey], value.toString()];
    }),
    [''], // 空行

    // 強み
    ['強み'],
    ...data.analysis.summary.strengths.map((strength, index) => [`${index + 1}`, strength]),
    [''], // 空行

    // 改善点
    ['改善点'],
    ...data.analysis.summary.weaknesses.map((weakness, index) => [`${index + 1}`, weakness]),
    [''], // 空行

    // 総合所感
    ['総合所感'],
    [data.analysis.summary.overall_impression],
  ];

  // CSVに変換
  const csv = Papa.unparse(csvData, {
    quotes: true,
    header: false,
  });

  // BOMを追加（Excelで文字化けしないように）
  const bom = '\uFEFF';
  const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });

  // ダウンロード
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);

  const fileName = `${data.store.name.replace(/[^a-zA-Z0-9\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/g, '_')}_分析データ_${new Date().toISOString().split('T')[0]}.csv`;
  link.setAttribute('download', fileName);

  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// 複数店舗の比較用CSV
export const exportComparisonToCSV = (dataList: ExportData[]) => {
  if (dataList.length === 0) return;

  // ヘッダー行を作成
  const headers = [
    '店舗名',
    '住所',
    'Google評価',
    'レビュー件数',
    '総合スコア',
    ...Object.keys(dataList[0].analysis.scores).map(key => {
      const factorKey = key as keyof typeof FACTOR_LABELS;
      return FACTOR_LABELS[factorKey];
    }),
    '分析日時',
  ];

  // データ行を作成
  const rows = dataList.map(data => {
    const totalScore = Math.round(
      Object.values(data.analysis.scores).reduce((sum, val) => sum + val, 0) / 6
    );

    return [
      data.store.name,
      data.store.address,
      data.store.rating?.toFixed(1) || 'N/A',
      data.store.ratings_total?.toString() || 'N/A',
      totalScore.toString(),
      ...Object.values(data.analysis.scores).map(score => score.toString()),
      new Date(data.analyzed_at).toLocaleString('ja-JP'),
    ];
  });

  // CSVに変換
  const csv = Papa.unparse({
    fields: headers,
    data: rows,
  });

  // BOMを追加
  const bom = '\uFEFF';
  const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });

  // ダウンロード
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `店舗比較データ_${new Date().toISOString().split('T')[0]}.csv`);

  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
