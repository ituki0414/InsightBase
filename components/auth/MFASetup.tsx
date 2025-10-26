'use client';

import { useState } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import QRCode from 'qrcode';

export function MFASetup() {
  const [qrCode, setQrCode] = useState<string>('');
  const [secret, setSecret] = useState<string>('');
  const [verifyCode, setVerifyCode] = useState<string>('');
  const [isVerified, setIsVerified] = useState(false);
  const supabase = createClientComponentClient();

  const enrollMFA = async () => {
    try {
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
      });

      if (error) throw error;

      // QRコードを生成
      const qrCodeUrl = await QRCode.toDataURL(data.totp.uri);
      setQrCode(qrCodeUrl);
      setSecret(data.totp.secret);
    } catch (error) {
      console.error('MFA enrollment error:', error);
    }
  };

  const verifyMFA = async () => {
    try {
      const factors = await supabase.auth.mfa.listFactors();
      if (factors.data?.all[0]) {
        const factorId = factors.data.all[0].id;

        const { data, error } = await supabase.auth.mfa.challengeAndVerify({
          factorId,
          code: verifyCode,
        });

        if (error) throw error;

        setIsVerified(true);
        alert('MFAが正常に設定されました！');
      }
    } catch (error) {
      console.error('MFA verification error:', error);
      alert('認証コードが正しくありません');
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-4">二要素認証の設定</h2>

      {!qrCode ? (
        <button
          onClick={enrollMFA}
          className="w-full px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          二要素認証を有効化
        </button>
      ) : (
        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-600 mb-2">
              認証アプリ（Google Authenticator、Authyなど）でこのQRコードをスキャンしてください
            </p>
            <img src={qrCode} alt="QR Code" className="mx-auto" />
          </div>

          <div>
            <p className="text-xs text-gray-500 mb-1">
              または、このシークレットキーを手動で入力：
            </p>
            <code className="block p-2 bg-gray-100 rounded text-xs break-all">
              {secret}
            </code>
          </div>

          {!isVerified && (
            <div>
              <label className="block text-sm font-semibold mb-2">
                認証コード（6桁）
              </label>
              <input
                type="text"
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value)}
                placeholder="123456"
                maxLength={6}
                className="w-full px-4 py-2 border rounded-lg"
              />
              <button
                onClick={verifyMFA}
                className="w-full mt-3 px-4 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600"
              >
                認証コードを確認
              </button>
            </div>
          )}

          {isVerified && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-700 font-semibold">
                ✅ 二要素認証が有効化されました
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
