
"use client";
import React, { useEffect, useState } from "react";
import { useAddress } from "@chopinframework/react";

interface CoinPrice {
  symbol: string;
  price: string;
}

const COINS = [
  { symbol: "BTCUSDT", name: "Bitcoin (BTC)" },
  { symbol: "ETHUSDT", name: "Ethereum (ETH)" },
  { symbol: "BNBUSDT", name: "Binance Coin (BNB)" },
  { symbol: "SOLUSDT", name: "Solana (SOL)" },
  { symbol: "ADAUSDT", name: "Cardano (ADA)" },
];


export default function CryptoPage() {
  const { address, isLoginError, isLoading, login, logout } = useAddress();
  const [prices, setPrices] = useState<CoinPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchPrices() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/crypto-prices");
        if (!res.ok) throw new Error("Failed to fetch prices");
        const data = await res.json();
        setPrices(data);
      } catch (e: any) {
        setError(e.message || "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetchPrices();
    const interval = setInterval(fetchPrices, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white p-4">
      <div className="mb-6 flex flex-col items-center">
        <h1 className="text-3xl font-bold mb-2">Crypto Prices</h1>
        {address ? (
          <div className="flex flex-col items-center mb-2">
            <span className="text-green-400 text-sm mb-1">Đã đăng nhập: <span className="font-mono">{address}</span></span>
            <button
              className="px-3 py-1 rounded bg-gray-700 hover:bg-gray-600 text-xs"
              onClick={() => logout()}
              disabled={isLoading}
            >Đăng xuất</button>
          </div>
        ) : (
          <button
            className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-500 text-xs"
            onClick={() => login()}
            disabled={isLoading}
          >Đăng nhập bằng Chopin</button>
        )}
        {isLoginError && (
          <span className="text-red-400 text-xs mt-1">Lỗi đăng nhập. Vui lòng thử lại.</span>
        )}
      </div>
      <div className="w-full max-w-md">
        <table className="w-full text-left border-separate border-spacing-y-2">
          <thead>
            <tr>
              <th className="py-2">Coin</th>
              <th className="py-2">Price (USDT)</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={2} className="text-center py-4">Loading...</td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={2} className="text-center text-red-400 py-4">{error}</td>
              </tr>
            ) : (
              COINS.map((coin) => {
                const priceObj = prices.find((p) => p.symbol === coin.symbol);
                return (
                  <tr key={coin.symbol} className="bg-gray-800 rounded">
                    <td className="py-2 px-4 font-semibold">{coin.name}</td>
                    <td className="py-2 px-4">{priceObj ? parseFloat(priceObj.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 8 }) : "-"}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-6 text-gray-400 text-xs">Prices update every 10 seconds. Powered by MEXC API. Đăng nhập bằng Chopin để sử dụng đầy đủ chức năng.</p>
    </main>
  );
}
