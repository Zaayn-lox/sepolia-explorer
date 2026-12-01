import { ethers } from "ethers";
import { useState } from "react";
import { sampleAddress } from "./ethereum.js";

export default function BalanceReader({ provider }) {
  const [address, setAddress] = useState(sampleAddress);
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);

  async function read(event) {
    event.preventDefault();
    setBusy(true);
    setResult("");
    try {
      const balance = await provider.getBalance(ethers.getAddress(address.trim()));
      setResult(`Баланс: ${ethers.formatEther(balance)} ETH`);
    } catch (error) {
      setResult(error.shortMessage || error.message);
    } finally {
      setBusy(false);
    }
  }

  return <section>
    <h2>Баланс ETH</h2>
    <form onSubmit={read}>
      <label>Публичный адрес <input value={address} onChange={(e) => setAddress(e.target.value)} required /></label>
      <button disabled={busy}>Прочитать баланс</button>
    </form>
    <p role="status">{result}</p>
  </section>;
}
