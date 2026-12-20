const http = require('http');

const PORT = 3000;

const html = `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <title>受注登録システム（Node.jsモック）</title>
  <style>
    body { font-family: sans-serif; margin: 2em; max-width: 500px; }
    .field { margin-bottom: 1em; }
    label { display: block; font-weight: bold; margin-bottom: 0.3em; }
    input[type="text"] { width: 100%; padding: 6px; box-sizing: border-box; }
    button { padding: 8px 16px; font-size: 1em; cursor: pointer; }
    #result_area { margin-top: 1.5em; padding: 1em; border: 1px solid #ccc; background: #f9f9f9; display: none; }
    #receipt_no { font-weight: bold; color: #0056b3; font-size: 1.2em; }
    #error_area { margin-top: 1.5em; padding: 1em; border: 1px solid #d9534f; background: #fdf7f7; color: #d9534f; display: none; }
  </style>
</head>
<body>
  <h2>受注データ登録フォーム</h2>
  <form id="order_form">
    <div class="field">
      <label for="customer_name">顧客名</label>
      <input type="text" id="customer_name" name="customer_name" />
    </div>
    <div class="field">
      <label for="amount">金額（円）</label>
      <input type="text" id="amount" name="amount" />
    </div>
    <div class="field">
      <label for="delivery_date">納期</label>
      <input type="text" id="delivery_date" name="delivery_date" />
    </div>
    <div class="field">
      <label for="csv_file">注文明細CSV</label>
      <input type="file" id="csv_file" name="csv_file" />
    </div>
    <button type="button" id="register_btn">登録実行</button>
  </form>

  <div id="result_area">
    <div>ステータス: <span id="status_msg">登録完了</span></div>
    <div>受付番号: <span id="receipt_no"></span></div>
  </div>

  <div id="error_area">
    <div>エラー: <span id="error_msg"></span></div>
  </div>

  <script>
    document.getElementById('register_btn').addEventListener('click', async () => {
      document.getElementById('result_area').style.display = 'none';
      document.getElementById('error_area').style.display = 'none';

      const cust = document.getElementById('customer_name').value.trim();
      const amount = document.getElementById('amount').value.trim();
      const deliveryDate = document.getElementById('delivery_date').value.trim();

      if (!cust) {
        document.getElementById('error_msg').textContent = '顧客名が未入力です';
        document.getElementById('error_area').style.display = 'block';
        return;
      }

      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cust, amount, deliveryDate })
      });

      const data = await res.json();
      if (!res.ok) {
        document.getElementById('error_msg').textContent = data.message;
        document.getElementById('error_area').style.display = 'block';
        return;
      }

      document.getElementById('receipt_no').textContent = data.receiptNo;
      document.getElementById('result_area').style.display = 'block';
    });
  </script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  } else if (req.method === 'POST' && req.url === '/api/register') {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      console.log('受信データ:', body);
      const parsed = JSON.parse(body || '{}');

      if (parsed.cust === 'エラーテスト') {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ status: 'error', message: 'サーバー内部エラーが発生しました' }));
        return;
      }

      const rand = Math.floor(100 + Math.random() * 900);
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const receiptNo = `ORD-${dateStr}-${rand}`;

      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ status: 'ok', receiptNo }));
    });
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

server.listen(PORT, () => {
  console.log(`モックサーバー起動中: http://localhost:${PORT}`);
});
