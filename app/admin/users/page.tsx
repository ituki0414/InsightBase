'use client';

/**
 * 運営側の会員管理画面
 * /admin/users
 */

import { useState, useEffect } from 'react';
import { Users, Search, Filter, Download, TrendingUp, CreditCard, Calendar, Mail } from 'lucide-react';

interface User {
  id: string;
  email: string;
  created_at: string;
  subscription: {
    plan_id: 'free' | 'light' | 'pro' | 'enterprise';
    status: 'active' | 'trialing' | 'past_due' | 'canceled';
    trial_end: string | null;
    current_period_end: string | null;
    stripe_customer_id: string | null;
  };
  usage: {
    stores_count: number;
    competitor_analysis_count: number;
    review_analysis_count: number;
  };
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPlan, setFilterPlan] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // ユーザーデータを取得（本番環境ではAPIから取得）
  useEffect(() => {
    // モックデータ
    const mockUsers: User[] = [
      {
        id: '1',
        email: 'user1@example.com',
        created_at: '2025-01-15T10:00:00Z',
        subscription: {
          plan_id: 'pro',
          status: 'active',
          trial_end: null,
          current_period_end: '2025-02-15T10:00:00Z',
          stripe_customer_id: 'cus_xxxxx1',
        },
        usage: {
          stores_count: 12,
          competitor_analysis_count: 85,
          review_analysis_count: 120,
        },
      },
      {
        id: '2',
        email: 'user2@example.com',
        created_at: '2025-01-20T14:30:00Z',
        subscription: {
          plan_id: 'light',
          status: 'trialing',
          trial_end: '2025-02-03T14:30:00Z',
          current_period_end: null,
          stripe_customer_id: 'cus_xxxxx2',
        },
        usage: {
          stores_count: 3,
          competitor_analysis_count: 15,
          review_analysis_count: 22,
        },
      },
      {
        id: '3',
        email: 'user3@example.com',
        created_at: '2025-01-10T09:00:00Z',
        subscription: {
          plan_id: 'free',
          status: 'active',
          trial_end: null,
          current_period_end: null,
          stripe_customer_id: null,
        },
        usage: {
          stores_count: 1,
          competitor_analysis_count: 2,
          review_analysis_count: 3,
        },
      },
    ];

    setTimeout(() => {
      setUsers(mockUsers);
      setLoading(false);
    }, 500);
  }, []);

  // フィルタリング
  const filteredUsers = users.filter((user) => {
    const matchesSearch = user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPlan = filterPlan === 'all' || user.subscription.plan_id === filterPlan;
    const matchesStatus = filterStatus === 'all' || user.subscription.status === filterStatus;
    return matchesSearch && matchesPlan && matchesStatus;
  });

  // 統計情報
  const stats = {
    total: users.length,
    active: users.filter((u) => u.subscription.status === 'active').length,
    trialing: users.filter((u) => u.subscription.status === 'trialing').length,
    revenue: users
      .filter((u) => u.subscription.plan_id === 'light')
      .length * 4980 +
      users.filter((u) => u.subscription.plan_id === 'pro').length * 19800,
  };

  const getPlanBadge = (planId: string) => {
    const colors = {
      free: 'bg-gray-100 text-gray-800',
      light: 'bg-blue-100 text-blue-800',
      pro: 'bg-purple-100 text-purple-800',
      enterprise: 'bg-amber-100 text-amber-800',
    };
    return colors[planId as keyof typeof colors] || colors.free;
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      active: 'bg-green-100 text-green-800',
      trialing: 'bg-yellow-100 text-yellow-800',
      past_due: 'bg-red-100 text-red-800',
      canceled: 'bg-gray-100 text-gray-800',
    };
    const labels = {
      active: 'アクティブ',
      trialing: 'トライアル中',
      past_due: '支払い遅延',
      canceled: 'キャンセル',
    };
    return {
      color: colors[status as keyof typeof colors] || colors.canceled,
      label: labels[status as keyof typeof labels] || status,
    };
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">InsightBase 会員管理</h1>
                <p className="text-sm text-slate-600">ユーザーとサブスクリプションの管理</p>
              </div>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors">
              <Download className="w-4 h-4" />
              CSVエクスポート
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-slate-600">総ユーザー数</p>
              <Users className="w-5 h-5 text-slate-400" />
            </div>
            <p className="text-3xl font-bold text-slate-900">{stats.total}</p>
            <p className="text-xs text-slate-500 mt-1">登録ユーザー</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-slate-600">アクティブ</p>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-3xl font-bold text-slate-900">{stats.active}</p>
            <p className="text-xs text-slate-500 mt-1">有料プラン</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-slate-600">トライアル中</p>
              <Calendar className="w-5 h-5 text-yellow-500" />
            </div>
            <p className="text-3xl font-bold text-slate-900">{stats.trialing}</p>
            <p className="text-xs text-slate-500 mt-1">14日間無料</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-slate-600">月間収益</p>
              <CreditCard className="w-5 h-5 text-blue-500" />
            </div>
            <p className="text-3xl font-bold text-slate-900">¥{stats.revenue.toLocaleString()}</p>
            <p className="text-xs text-slate-500 mt-1">MRR</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="メールアドレスで検索..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={filterPlan}
              onChange={(e) => setFilterPlan(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">すべてのプラン</option>
              <option value="free">Free</option>
              <option value="light">Light</option>
              <option value="pro">Pro</option>
              <option value="enterprise">Enterprise</option>
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">すべてのステータス</option>
              <option value="active">アクティブ</option>
              <option value="trialing">トライアル中</option>
              <option value="past_due">支払い遅延</option>
              <option value="canceled">キャンセル</option>
            </select>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase">
                    ユーザー
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase">
                    プラン
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase">
                    ステータス
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase">
                    利用状況
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase">
                    登録日
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase">
                    アクション
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                      読み込み中...
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                      ユーザーが見つかりませんでした
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                            {user.email.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-900">{user.email}</p>
                            {user.subscription.stripe_customer_id && (
                              <p className="text-xs text-slate-500">
                                {user.subscription.stripe_customer_id}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${getPlanBadge(
                            user.subscription.plan_id
                          )}`}
                        >
                          {user.subscription.plan_id.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${
                            getStatusBadge(user.subscription.status).color
                          }`}
                        >
                          {getStatusBadge(user.subscription.status).label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-900">
                          <p>{user.usage.stores_count}店舗</p>
                          <p className="text-xs text-slate-500">
                            競合: {user.usage.competitor_analysis_count} / レビュー:{' '}
                            {user.usage.review_analysis_count}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-slate-900">
                          {new Date(user.created_at).toLocaleDateString('ja-JP')}
                        </p>
                        {user.subscription.trial_end && (
                          <p className="text-xs text-yellow-600">
                            トライアル終了:{' '}
                            {new Date(user.subscription.trial_end).toLocaleDateString('ja-JP')}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                          詳細
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
