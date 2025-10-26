// app/automation/page.tsx - User-Friendly Automation Setup Page

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Zap, Calendar, Bell, Mail, Clock, CheckCircle2, Settings } from 'lucide-react';
import { motion } from 'framer-motion';

interface AutomationConfig {
  daily_analysis: {
    enabled: boolean;
    time: string;
    place_ids: string[];
    notify_email: string;
  };
  rating_alert: {
    enabled: boolean;
    threshold: number;
    place_ids: string[];
    notify_email: string;
  };
  weekly_report: {
    enabled: boolean;
    day: string;
    time: string;
    place_ids: string[];
    notify_email: string;
  };
}

export default function AutomationPage() {
  const [config, setConfig] = useState<AutomationConfig>({
    daily_analysis: {
      enabled: false,
      time: '09:00',
      place_ids: [],
      notify_email: '',
    },
    rating_alert: {
      enabled: false,
      threshold: 4.0,
      place_ids: [],
      notify_email: '',
    },
    weekly_report: {
      enabled: false,
      day: 'monday',
      time: '09:00',
      place_ids: [],
      notify_email: '',
    },
  });

  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load existing configuration on mount
  useEffect(() => {
    const loadConfig = async () => {
      try {
        const response = await fetch('/api/automation/config');
        const data = await response.json();

        if (data.success && data.config) {
          setConfig(data.config);
        }
      } catch (err) {
        console.error('Failed to load config:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadConfig();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);

    try {
      // Parse place_ids from textarea strings
      const configToSave = {
        daily_analysis: {
          ...config.daily_analysis,
          place_ids: config.daily_analysis.place_ids.length > 0
            ? config.daily_analysis.place_ids
            : (document.getElementById('daily_place_ids') as HTMLTextAreaElement)?.value.split(',').map(id => id.trim()).filter(Boolean) || []
        },
        rating_alert: {
          ...config.rating_alert,
          place_ids: config.rating_alert.place_ids.length > 0
            ? config.rating_alert.place_ids
            : (document.getElementById('alert_place_ids') as HTMLTextAreaElement)?.value.split(',').map(id => id.trim()).filter(Boolean) || []
        },
        weekly_report: {
          ...config.weekly_report,
          place_ids: config.weekly_report.place_ids.length > 0
            ? config.weekly_report.place_ids
            : (document.getElementById('weekly_place_ids') as HTMLTextAreaElement)?.value.split(',').map(id => id.trim()).filter(Boolean) || []
        }
      };

      const response = await fetch('/api/automation/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(configToSave),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save configuration');
      }

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Header */}
      <div className="bg-white border-b border-zinc-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link
            href="/search"
            className="inline-flex items-center gap-2 text-sm text-zinc-600 hover:text-zinc-900 mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            戻る
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
              <Zap className="w-6 h-6 text-yellow-500" />
              自動化設定
            </h1>
            <p className="text-sm text-zinc-600 mt-1">定期的な分析とレポート配信を自動化</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Info Banner */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <Settings className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-900 mb-1">自動化機能について</h3>
              <p className="text-sm text-zinc-700">
                登録した店舗を定期的に自動分析し、メールでレポートを配信します。
                評価の変動があった場合はアラート通知も受け取れます。
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Daily Analysis */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-zinc-200 rounded-xl p-6"
          >
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900 mb-1">毎日の自動分析</h3>
                  <p className="text-sm text-zinc-600">
                    毎日指定した時刻に店舗を自動分析し、レポートをメールで送信
                  </p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.daily_analysis.enabled}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      daily_analysis: { ...config.daily_analysis, enabled: e.target.checked },
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {config.daily_analysis.enabled && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-2">実行時刻</label>
                  <input
                    type="time"
                    value={config.daily_analysis.time}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        daily_analysis: { ...config.daily_analysis, time: e.target.value },
                      })
                    }
                    className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-2">
                    通知先メールアドレス
                  </label>
                  <input
                    type="email"
                    value={config.daily_analysis.notify_email}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        daily_analysis: { ...config.daily_analysis, notify_email: e.target.value },
                      })
                    }
                    placeholder="your-email@example.com"
                    className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-2">
                    対象店舗（Place IDをカンマ区切りで入力）
                  </label>
                  <textarea
                    id="daily_place_ids"
                    value={config.daily_analysis.place_ids.join(', ')}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        daily_analysis: {
                          ...config.daily_analysis,
                          place_ids: e.target.value.split(',').map((id) => id.trim()),
                        },
                      })
                    }
                    placeholder="ChIJ..., ChIJ..."
                    rows={3}
                    className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </motion.div>
            )}
          </motion.div>

          {/* Rating Alert */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white border border-zinc-200 rounded-xl p-6"
          >
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <Bell className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900 mb-1">評価アラート</h3>
                  <p className="text-sm text-zinc-600">
                    評価が設定した基準を下回った場合に即座に通知
                  </p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.rating_alert.enabled}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      rating_alert: { ...config.rating_alert, enabled: e.target.checked },
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {config.rating_alert.enabled && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-2">
                    評価の閾値（この値を下回ったら通知）
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    step="0.1"
                    value={config.rating_alert.threshold}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        rating_alert: { ...config.rating_alert, threshold: parseFloat(e.target.value) },
                      })
                    }
                    className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-2">
                    通知先メールアドレス
                  </label>
                  <input
                    type="email"
                    value={config.rating_alert.notify_email}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        rating_alert: { ...config.rating_alert, notify_email: e.target.value },
                      })
                    }
                    placeholder="your-email@example.com"
                    className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-2">
                    監視対象店舗（Place IDをカンマ区切りで入力）
                  </label>
                  <textarea
                    id="alert_place_ids"
                    value={config.rating_alert.place_ids.join(', ')}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        rating_alert: {
                          ...config.rating_alert,
                          place_ids: e.target.value.split(',').map((id) => id.trim()),
                        },
                      })
                    }
                    placeholder="ChIJ..., ChIJ..."
                    rows={3}
                    className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </motion.div>
            )}
          </motion.div>

          {/* Weekly Report */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white border border-zinc-200 rounded-xl p-6"
          >
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Mail className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900 mb-1">週次レポート</h3>
                  <p className="text-sm text-zinc-600">毎週決まった曜日に詳細なレポートを配信</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.weekly_report.enabled}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      weekly_report: { ...config.weekly_report, enabled: e.target.checked },
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {config.weekly_report.enabled && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-2">曜日</label>
                    <select
                      value={config.weekly_report.day}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          weekly_report: { ...config.weekly_report, day: e.target.value },
                        })
                      }
                      className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="monday">月曜日</option>
                      <option value="tuesday">火曜日</option>
                      <option value="wednesday">水曜日</option>
                      <option value="thursday">木曜日</option>
                      <option value="friday">金曜日</option>
                      <option value="saturday">土曜日</option>
                      <option value="sunday">日曜日</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-2">時刻</label>
                    <input
                      type="time"
                      value={config.weekly_report.time}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          weekly_report: { ...config.weekly_report, time: e.target.value },
                        })
                      }
                      className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-2">
                    通知先メールアドレス
                  </label>
                  <input
                    type="email"
                    value={config.weekly_report.notify_email}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        weekly_report: { ...config.weekly_report, notify_email: e.target.value },
                      })
                    }
                    placeholder="your-email@example.com"
                    className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-2">
                    対象店舗（Place IDをカンマ区切りで入力）
                  </label>
                  <textarea
                    id="weekly_place_ids"
                    value={config.weekly_report.place_ids.join(', ')}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        weekly_report: {
                          ...config.weekly_report,
                          place_ids: e.target.value.split(',').map((id) => id.trim()),
                        },
                      })
                    }
                    placeholder="ChIJ..., ChIJ..."
                    rows={3}
                    className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mt-6 bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Save Button */}
        <div className="mt-8 flex items-center justify-end gap-4">
          {savedSuccess && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 text-sm text-green-700"
            >
              <CheckCircle2 className="w-5 h-5" />
              設定を保存しました
            </motion.div>
          )}
          <button
            onClick={handleSave}
            disabled={isSaving || isLoading}
            className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSaving ? '保存中...' : isLoading ? '読込中...' : '設定を保存'}
          </button>
        </div>
      </div>
    </div>
  );
}
