import { useEffect, useState } from "react";
import { latestBlockNumbers } from "./ethereum.js";
import Block from "./Block.jsx";

export default function BlockExplorer({ provider }) {
  const [numbers, setNumbers] = useState([]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    setBusy(true);
    setStatus("");
    try {
      setNumbers(await latestBlockNumbers(provider));
    } catch (error) {
      setStatus(error.shortMessage || error.message);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => { refresh(); }, [provider]);

  return <section>
    <h2>Последние три блока</h2>
    <button onClick={refresh} disabled={busy}>Обновить блоки</button>
    <p role="status">{busy ? "Загрузка…" : status}</p>
    {numbers.map((number) => <Block key={number} number={number} provider={provider} />)}
  </section>;
}
