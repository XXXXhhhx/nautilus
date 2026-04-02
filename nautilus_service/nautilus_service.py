import asyncio
import json
import websockets
from nautilus_trader.model.data import Bar, BarType
from nautilus_trader.model.objects import Price, Quantity

# 存储前端连接
connected_clients = set()

# WebSocket 连接处理（适配新版 websockets，仅1个参数）
async def handle_client(websocket):
    connected_clients.add(websocket)
    try:
        await websocket.wait_closed()
    finally:
        connected_clients.discard(websocket)

# 广播数据到所有前端
async def broadcast(data: dict) -> None:
    for ws in list(connected_clients):
        try:
            await ws.send(json.dumps(data))
        except Exception:
            connected_clients.discard(ws)

# Nautilus 标准模拟行情生成（符合官方文档规范）
async def nautilus_feed() -> None:
    bar_type = BarType.from_str("BTCUSDT.BINANCE-1-MINUTE-LAST-EXTERNAL")
    base_price = 67000.0
    price_precision = 2
    volume_precision = 4

    while True:
        import random
        # 生成价格波动
        price_change = random.uniform(-30, 30)
        current_price = round(base_price + price_change, price_precision)
        base_price = current_price

        # 构造 Nautilus 标准 Bar 对象
        bar = Bar(
            bar_type=bar_type,
            open=Price(current_price, price_precision),
            high=Price(round(current_price + 20, price_precision), price_precision),
            low=Price(round(current_price - 20, price_precision), price_precision),
            close=Price(round(current_price + random.uniform(-15, 15), price_precision), price_precision),
            volume=Quantity(round(random.uniform(1000, 2000), volume_precision), volume_precision),
            ts_event=int(asyncio.get_event_loop().time() * 10**9),
            ts_init=int(asyncio.get_event_loop().time() * 10**9),
        )

        # 推送给前端
        await broadcast({
            "time": int(bar.ts_event // 1000),
            "open": float(bar.open),
            "high": float(bar.high),
            "low": float(bar.low),
            "close": float(bar.close),
            "volume": float(bar.volume),
            "systemStatus": "RUNNING",
            "venueStatus": "CONNECTED",
        })
        await asyncio.sleep(1)

# 启动服务
async def main() -> None:
    # 启动 WebSocket 服务
    server = await websockets.serve(handle_client, "localhost", 8080)
    print("NautilusTrader 数据服务启动成功，ws://localhost:8080")
    # 运行行情推送
    await nautilus_feed()

if __name__ == "__main__":
    asyncio.run(main())