const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with:", deployer.address);

  const MockToken = await hre.ethers.getContractFactory("MockToken");
  const tokenA = await MockToken.deploy("Token A", "TKA");
  await tokenA.waitForDeployment();
  console.log("TokenA:", await tokenA.getAddress());

  const tokenB = await MockToken.deploy("Token B", "TKB");
  await tokenB.waitForDeployment();
  console.log("TokenB:", await tokenB.getAddress());

  const TokenSwap = await hre.ethers.getContractFactory("TokenSwap");
  const swap = await TokenSwap.deploy(
    await tokenA.getAddress(),
    await tokenB.getAddress(),
    2
  );
  await swap.waitForDeployment();
  console.log("TokenSwap:", await swap.getAddress());

  const amount = hre.ethers.parseEther("100000");
  await tokenA.approve(await swap.getAddress(), amount);
  await tokenB.approve(await swap.getAddress(), amount);
  await swap.fundContract(amount, amount);
  console.log("✅ Contract funded!");

  console.log("\n📋 Lưu lại các địa chỉ này:");
  console.log("TOKEN_A =", await tokenA.getAddress());
  console.log("TOKEN_B =", await tokenB.getAddress());
  console.log("SWAP =", await swap.getAddress());
}

main().catch(console.error);
