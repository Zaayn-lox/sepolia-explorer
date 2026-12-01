import { useState } from "react";
import { linkAddress, readLink, sampleAddress } from "./ethereum.js";

export default function LinkToken({ provider }) {
  const [address, setAddress] = useState(sampleAddress);
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function read(event) {
    event.preventDefault();
    setBusy(true);
    setStatus("");
    setResult(null);
    try {
      setResult(await readLink(provider, address));
    } catch (error) {
      setStatus(error.shortMessage || error.message);
    } finally {
      setBusy(false);
    }
  }

  return <section>
    <h2>Домашнее задание · Контракт LINK</h2>
    <p><a href={`https://sepolia.etherscan.io/address/${linkAddress}#code`}>Контракт {linkAddress}</a></p>
    <form onSubmit={read}>
      <label>Адрес владельца <input value={address} onChange={(e) => setAddress(e.target.value)} required /></label>
      <button disabled={busy}>Вызвать публичные методы</button>
    </form>
    <p role="status">{busy ? "Загрузка…" : status}</p>
    {result && <dl>
      <dt>name()</dt><dd>{result.name}</dd>
      <dt>symbol()</dt><dd>{result.symbol}</dd>
      <dt>decimals()</dt><dd>{result.decimals}</dd>
      <dt>totalSupply()</dt><dd>{result.supply} {result.symbol}</dd>
      <dt>balanceOf({result.holder})</dt><dd>{result.balance} {result.symbol}</dd>
    </dl>}
  </section>;
}
