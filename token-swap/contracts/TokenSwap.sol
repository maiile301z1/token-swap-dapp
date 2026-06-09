// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract TokenSwap {
    IERC20 public tokenA;
    IERC20 public tokenB;
    uint256 public rate;
    address public owner;

    constructor(address _tokenA, address _tokenB, uint256 _rate) {
        tokenA = IERC20(_tokenA);
        tokenB = IERC20(_tokenB);
        rate = _rate;
        owner = msg.sender;
    }

    function swapAtoB(uint256 amountA) external {
        uint256 amountB = amountA * rate;
        require(tokenB.balanceOf(address(this)) >= amountB, "Not enough TokenB");
        tokenA.transferFrom(msg.sender, address(this), amountA);
        tokenB.transfer(msg.sender, amountB);
    }

    function swapBtoA(uint256 amountB) external {
        uint256 amountA = amountB / rate;
        require(tokenA.balanceOf(address(this)) >= amountA, "Not enough TokenA");
        tokenB.transferFrom(msg.sender, address(this), amountB);
        tokenA.transfer(msg.sender, amountA);
    }

    function fundContract(uint256 amountA, uint256 amountB) external {
        require(msg.sender == owner, "Not owner");
        tokenA.transferFrom(msg.sender, address(this), amountA);
        tokenB.transferFrom(msg.sender, address(this), amountB);
    }
}
