import { useEffect, useState, useRef } from 'react';
import { createChart } from 'lightweight-charts';

function App() {
  const [systemStatus, setSystemStatus] = useState("STOPPED");
  const [venueStatus, setVenueStatus] = useState("DISCONNECTED");
  const [latestPrice, setLatestPrice] = useState(0);
  const [priceChange, setPriceChange] = useState(0);
  const [latestVolume, setLatestVolume] = useState(0);
  const prevPriceRef = useRef(0); // 记录上一次价格，计算涨跌幅

  useEffect(() => {
    // 图表容器样式优化
    const chart = createChart(document.getElementById("chart"), {
      width: 1200,
      height: 600,
      layout: {
        background: { color: "#121212" }, // 更深的专业交易终端底色
        textColor: "#f0f0f0",
        fontSize: 12,
      },
      grid: {
        vertLines: { color: "#2a2a2a" }, // 更柔和的网格线
        horzLines: { color: "#2a2a2a" },
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
        borderColor: "#444",
      },
      priceScale: {
        borderColor: "#444",
        textColor: "#f0f0f0",
      },
      handleScroll: true,
      handleZoom: true,
    });

    // K线系列样式优化
    const candleSeries = chart.addCandlestickSeries({
      upColor: "#26a69a", // 更专业的上涨绿
      downColor: "#ef5350", // 更柔和的下跌红
      wickUpColor: "#26a69a",
      wickDownColor: "#ef5350",
      borderVisible: false, // 隐藏K线边框，更简洁
    });

    // 成交量系列样式优化
    const volumeSeries = chart.addHistogramSeries({
      priceScaleId: "",
      scaleMargins: { top: 0.8, bottom: 0 },
      color: "#26a69a",
      priceFormat: { type: "volume" },
    });

    // 延迟1.5秒连接，避免初始报错
    const connectTimer = setTimeout(() => {
      const ws = new WebSocket("ws://localhost:8080");

      ws.onopen = () => {
        setSystemStatus("RUNNING");
        setVenueStatus("CONNECTED");
      };

      ws.onclose = () => {
        setSystemStatus("STOPPED");
        setVenueStatus("DISCONNECTED");
        prevPriceRef.current = 0;
      };

      ws.onmessage = (e) => {
        const data = JSON.parse(e.data);
        // 格式化时间戳（解决时间轴错乱问题）
        const formattedTime = new Date(data.time * 1000).toLocaleString();

        // 更新K线
        candleSeries.update({
          time: data.time,
          open: data.open,
          high: data.high,
          low: data.low,
          close: data.close,
        });

        // 更新成交量
        volumeSeries.update({
          time: data.time,
          value: data.volume,
          color: data.close > data.open ? "#26a69a" : "#ef5350",
        });

        // 更新最新价格、涨跌幅、成交量
        setLatestPrice(data.close);
        if (prevPriceRef.current > 0) {
          setPriceChange(((data.close - prevPriceRef.current) / prevPriceRef.current * 100).toFixed(2));
        }
        setLatestVolume((data.volume / 1000).toFixed(2)); // 转成K手，更易读
        prevPriceRef.current = data.close;
      };

      return () => {
        ws.close();
      };
    }, 1500);

    // 组件卸载时清理
    return () => {
      clearTimeout(connectTimer);
      chart.remove();
    };
  }, []);

  // 计算涨跌颜色
  const getChangeColor = () => {
    return priceChange >= 0 ? "#26a69a" : "#ef5350";
  };

  return (
    <div style={{
      background: "#121212",
      minHeight: "100vh",
      padding: "24px",
      boxSizing: "border-box",
      fontFamily: "'Segoe UI', Roboto, sans-serif",
    }}>
      {/* 标题栏 */}
      <h1 style={{
        color: "#ffffff",
        textAlign: "center",
        margin: "0 0 16px 0",
        fontSize: "2.2rem",
        fontWeight: 600,
      }}>
        Nautilus Trader 行情看板
      </h1>

      {/* 状态栏 + 实时数据栏（合并优化，更紧凑） */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: "16px",
        marginBottom: "20px",
        padding: "16px",
        background: "#1a1a1a",
        borderRadius: "8px",
        border: "1px solid #2a2a2a",
      }}>
        {/* 系统状态 */}
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <span style={{ color: "#888", fontSize: "0.9rem" }}>系统状态</span>
          <span style={{
            color: systemStatus === "RUNNING" ? "#26a69a" : "#ef5350",
            fontSize: "1.1rem",
            fontWeight: 600,
          }}>
            {systemStatus}
          </span>
        </div>

        {/* 交易所状态 */}
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <span style={{ color: "#888", fontSize: "0.9rem" }}>交易所状态</span>
          <span style={{
            color: venueStatus === "CONNECTED" ? "#26a69a" : "#ef5350",
            fontSize: "1.1rem",
            fontWeight: 600,
          }}>
            {venueStatus}
          </span>
        </div>

        {/* 最新价格 + 涨跌幅 */}
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <span style={{ color: "#888", fontSize: "0.9rem" }}>BTC-USDT 最新价格</span>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ color: "#fff", fontSize: "1.3rem", fontWeight: 700 }}>
              {latestPrice.toFixed(2)}
            </span>
            <span style={{
              color: getChangeColor(),
              fontSize: "1rem",
              fontWeight: 600,
            }}>
              {priceChange >= 0 ? `+${priceChange}%` : `${priceChange}%`}
            </span>
          </div>
        </div>

        {/* 最新成交量 */}
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <span style={{ color: "#888", fontSize: "0.9rem" }}>24h成交量</span>
          <span style={{ color: "#fff", fontSize: "1.1rem", fontWeight: 600 }}>
            {latestVolume}K
          </span>
        </div>
      </div>

      {/* 交易对/交易所信息栏 */}
      <div style={{
        display: "flex",
        gap: "24px",
        marginBottom: "16px",
        paddingLeft: "8px",
      }}>
        <span style={{ color: "#fff", fontSize: "1rem", fontWeight: 500 }}>交易对: <b>BTC-USDT</b></span>
        <span style={{ color: "#fff", fontSize: "1rem", fontWeight: 500 }}>交易所: <b>BINANCE</b></span>
      </div>

      {/* 图表容器 */}
      <div id="chart" style={{ margin: "0 auto", borderRadius: "8px", overflow: "hidden" }} />
    </div>
  );
}

export default App;