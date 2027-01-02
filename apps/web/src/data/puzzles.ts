export interface Puzzle {
  id: string;
  lines: string[];
  /** Position of the line that harms holders. */
  answer: number;
  explanation: string;
}

const PUZZLES: Puzzle[] = [
  {
    id: 'mint-loop',
    lines: [
      'function claimRewards() external {',
      '  require(msg.sender == owner);',
      '  _mint(owner, 1_000_000e18);',
      '}',
    ],
    answer: 2,
    explanation: 'The owner can mint a million tokens at any time.',
  },
  {
    id: 'sell-fee',
    lines: [
      'function setFee(uint256 newFee) external {',
      '  require(msg.sender == owner);',
      '  sellFee = newFee;',
      '}',
    ],
    answer: 2,
    explanation: 'There is no ceiling on sellFee. Setting it to 100 stops every sale.',
  },
  {
    id: 'pair-drain',
    lines: [
      'function rescue(address token) external {',
      '  require(msg.sender == owner);',
      '  IERC20(token).transfer(owner, balanceOf(this));',
      '}',
    ],
    answer: 2,
    explanation: 'The owner can pass the liquidity pool token and empty the pool.',
  },
];

export async function listPuzzles(): Promise<Puzzle[]> {
  return PUZZLES;
}
