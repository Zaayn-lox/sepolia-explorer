import { ethers } from "ethers";
import { useState } from "react";

function Transaction({ hash, provider }) {
  const [tx, setTx] = useState(null);
  const [status, setStatus] = useState("");

  async function load(event) {
    if (!event.currentTarget.open || tx || status === "Загрузка…") return;
    setStatus("Загрузка…");
    try {
      const result = await provider.getTransaction(hash);
      if (!result) throw new Error("Транзакция недоступна");
      setTx(result);
      setStatus("");
    } catch (error) {
      setStatus(error.shortMessage || error.message);
    }
  }

  return <details onToggle={load}>
    <summary>{hash}</summary>
    <p role="status">{status}</p>
    {tx && <dl>
      <dt>Отправитель</dt><dd>{tx.from}</dd>
      <dt>Получатель</dt><dd>{tx.to || "Создание контракта"}</dd>
      <dt>Сумма ETH (value)</dt><dd>{ethers.formatEther(tx.value)} ETH</dd>
    </dl>}
  </details>;
}

export default function Block({ number, provider }) {
  const [block, setBlock] = useState(null);
  const [status, setStatus] = useState("");

  async function load(event) {
    if (!event.currentTarget.open || block || status === "Загрузка…") return;
    setStatus("Загрузка…");
    try {
      const result = await provider.getBlock(number);
      if (!result) throw new Error("Блок недоступен");
      setBlock(result);
      setStatus("");
    } catch (error) {
      setStatus(error.shortMessage || error.message);
    }
  }

  return <details onToggle={load}>
    <summary>Блок № {number}</summary>
    <p role="status">{status}</p>
    {block && <>
      <dl>
        <dt>Хеш блока</dt><dd>{block.hash}</dd>
        <dt>Хеш предыдущего блока</dt><dd>{block.parentHash}</dd>
        <dt>Транзакций</dt><dd>{block.transactions.length}</dd>
      </dl>
      <div className="transactions">
        {block.transactions.map((hash) => <Transaction key={hash} hash={hash} provider={provider} />)}
      </div>
    </>}
  </details>;
}
