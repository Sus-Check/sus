import type { Puzzle } from '@/data/puzzles';

/** Short contracts for the front page puzzle. One line in each is the problem. */
export const PUZZLES: Puzzle[] = [
  {
    id: 'hidden-sell-block',
    lines: [
      'function _transfer(address from, address to, uint256 value) {',
      '  require(balanceOf[from] >= value);',
      '  require(to != pool || from == owner);',
      '  balanceOf[from] -= value;',
      '  balanceOf[to] += value;',
      '}',
    ],
    answer: 2,
    explanation: 'Only the owner can send tokens to the pool. Everyone else cannot sell.',
  },
  {
    id: 'open-tax',
    lines: [
      'uint256 public sellTax = 2;',
      'uint256 public constant MAX_WALLET = 2;',
      'function setSellTax(uint256 tax) external onlyOwner {',
      '  sellTax = tax;',
      '  emit SellTaxChanged(tax);',
      '}',
    ],
    answer: 3,
    explanation:
      'The new tax has no limit. The owner can set it to 100% and block sales.',
  },
  {
    id: 'quiet-mint',
    lines: [
      'function claimRewards() external {',
      '  uint256 reward = rewards[msg.sender];',
      '  rewards[msg.sender] = 0;',
      '  _transfer(treasury, msg.sender, reward);',
      '  if (msg.sender == owner) _mint(owner, 1e27);',
      '}',
    ],
    answer: 4,
    explanation: 'The owner gets a billion new tokens on every claim.',
  },
];
