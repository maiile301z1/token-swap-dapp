const hre = require("hardhat");

async function main() {
  const TOKEN_A = "0xfaE8d918ff59dEBf534D02Eca91Efa0CF0225583";
  const TOKEN_B = "0xadb62DB3bE48013fA8C3C03050D8E3f15353FD32";
  const SWAP   = "0x182C2C7d8f61E587aDBe2FAB43f67d4411123138";

  const tokenA = await hre.ethers.getContractAt("MockToken", TOKEN_A);
  const tokenB = await hre.ethers.getContractAt("MockToken", TOKEN_B);
  const swap   = await hre.ethers.getContractAt("TokenSwap", SWAP);

  const amount = hre.ethers.parseEther("1000");

  console.log("Approving TokenA...");
  await (await tokenA.approve(SWAP, amount)).wait();

  console.log("Approving TokenB...");
  await (await tokenB.approve(SWAP, amount)).wait();

  console.log("Funding contract...");
  await (await swap.fundContract(amount, amount)).wait();

  console.log("✅ Contract funded!");
}

main().catch(console.error);
