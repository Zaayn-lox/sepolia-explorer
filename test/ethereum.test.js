import test from "node:test";
import assert from "node:assert/strict";
import { ethers } from "ethers";
import { assertSepolia, latestBlockNumbers, linkAbi, linkAddress, readLink, sampleAddress } from "../src/ethereum.js";

test("Sepolia accepted and mainnet rejected", async () => {
  assert.equal((await assertSepolia({ getNetwork: async () => ({ chainId: 11155111n }) })).chainId, 11155111n);
  await assert.rejects(assertSepolia({ getNetwork: async () => ({ chainId: 1n }) }), /Sepolia/);
});

test("latest three blocks in descending order", async () => {
  assert.deepEqual(await latestBlockNumbers({ getBlockNumber: async () => 10 }), [10, 9, 8]);
  assert.deepEqual(await latestBlockNumbers({ getBlockNumber: async () => 0 }), [0]);
});

test("LINK calls decode ABI results and format decimals", async () => {
  const abi = new ethers.Interface(linkAbi);
  const values = {
    name: "ChainLink Token", symbol: "LINK", decimals: 18n,
    totalSupply: ethers.parseUnits("1000000000", 18),
    balanceOf: ethers.parseUnits("1.5", 18),
  };
  const calls = new Set();
  const provider = {
    async call(tx) {
      assert.equal(tx.to, linkAddress);
      const decoded = abi.parseTransaction({ data: tx.data });
      calls.add(decoded.name);
      if (decoded.name === "balanceOf") assert.equal(decoded.args[0], ethers.getAddress(sampleAddress));
      return abi.encodeFunctionResult(decoded.name, [values[decoded.name]]);
    },
  };
  const result = await readLink(provider, sampleAddress);
  assert.deepEqual(calls, new Set(Object.keys(values)));
  assert.equal(result.symbol, "LINK");
  assert.equal(result.decimals, "18");
  assert.equal(result.balance, "1.5");
  assert.equal(result.supply, "1000000000.0");
});
