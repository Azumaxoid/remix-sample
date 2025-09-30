# Design Document

## Overview

RemixフレームワークとNode.jsを使用したまるばつゲーム（三目並べ）のWebアプリケーションの設計です。Remixのフルスタック機能を活用し、サーバーサイドレンダリング（SSR）とクライアントサイドのインタラクションを組み合わせたモダンなWebアプリケーションとして実装します。

## Architecture

### Technology Stack
- **Frontend**: Remix (React-based)
- **Backend**: Node.js (Remix integrated)
- **Styling**: CSS Modules または Tailwind CSS
- **State Management**: Remix loaders/actions + React state
- **Build Tool**: Vite (Remix default)

### Application Structure
```
app/
├── routes/
│   └── _index.tsx          # メインゲームページ
├── components/
│   ├── GameBoard.tsx       # ゲームボードコンポーネント
│   ├── GameCell.tsx        # 個別のマス目コンポーネント
│   └── GameStatus.tsx      # ゲーム状態表示コンポーネント
├── utils/
│   └── gameLogic.ts        # ゲームロジック（勝敗判定など）
├── types/
│   └── game.ts             # TypeScript型定義
└── styles/
    └── game.css            # ゲーム用スタイル
```

## Components and Interfaces

### GameBoard Component
```typescript
interface GameBoardProps {
  board: (string | null)[]
  currentPlayer: 'X' | 'O'
  gameStatus: 'playing' | 'won' | 'draw'
  winner: string | null
  onCellClick: (index: number) => void
  onResetGame: () => void
}
```

**責任:**
- 3x3のゲームボードを表示
- セルクリックイベントの処理
- ゲーム状態の表示
- リセットボタンの表示

### GameCell Component
```typescript
interface GameCellProps {
  value: string | null
  index: number
  onClick: (index: number) => void
  disabled: boolean
}
```

**責任:**
- 個別のマス目の表示
- クリックイベントの処理
- 無効状態の管理

### GameStatus Component
```typescript
interface GameStatusProps {
  currentPlayer: 'X' | 'O'
  gameStatus: 'playing' | 'won' | 'draw'
  winner: string | null
}
```

**責任:**
- 現在のプレイヤー表示
- ゲーム結果の表示
- ターン情報の表示

## Data Models

### Game State
```typescript
interface GameState {
  board: (string | null)[]     // 9要素の配列（3x3ボード）
  currentPlayer: 'X' | 'O'     // 現在のプレイヤー
  gameStatus: 'playing' | 'won' | 'draw'  // ゲーム状態
  winner: string | null        // 勝者（存在する場合）
  moveCount: number           // 手数カウント
}
```

### Initial State
```typescript
const initialGameState: GameState = {
  board: Array(9).fill(null),
  currentPlayer: 'X',
  gameStatus: 'playing',
  winner: null,
  moveCount: 0
}
```

## Game Logic Functions

### Core Functions
```typescript
// 勝敗判定
function checkWinner(board: (string | null)[]): string | null

// 引き分け判定
function checkDraw(board: (string | null)[]): boolean

// 有効な手かどうかの判定
function isValidMove(board: (string | null)[], index: number): boolean

// ゲーム状態の更新
function updateGameState(
  currentState: GameState, 
  cellIndex: number
): GameState
```

### Winning Combinations
```typescript
const WINNING_COMBINATIONS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // 横
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // 縦
  [0, 4, 8], [2, 4, 6]             // 斜め
]
```

## Remix Integration

### Route Structure
- **/_index.tsx**: メインゲームページ
  - loader: 初期ゲーム状態の提供
  - action: ゲーム状態の更新処理
  - component: ゲームUIの描画

### State Management Strategy

**データ管理の方針:**
- **Primary Storage**: クライアントサイドのReact state（useState）でゲーム状態を管理
- **Persistence**: セッションストレージまたはローカルストレージで状態を永続化（オプション）
- **Server Role**: 初期状態の提供とバリデーション（必要に応じて）

**具体的な実装:**
1. **Client State**: React useStateでゲーム状態を管理（メイン）
2. **Local Storage**: ゲーム進行中の状態を保存（ページリロード対応）
3. **Server State**: 初期状態の提供のみ（複雑なサーバー状態管理は不要）
4. **Form Actions**: 将来的な拡張（スコア保存など）のための準備

**理由:**
- まるばつゲームは単純なローカルゲームのため、複雑なサーバー状態管理は不要
- クライアントサイドでの即座な反応が重要
- 将来的にマルチプレイヤー機能を追加する場合の拡張性を考慮

### Loader Implementation
```typescript
export async function loader() {
  // 初期ゲーム状態を提供
  return json({ 
    initialGameState: {
      board: Array(9).fill(null),
      currentPlayer: 'X',
      gameStatus: 'playing',
      winner: null,
      moveCount: 0
    }
  })
}
```

### Client-Side State Management
```typescript
// メインコンポーネントでの状態管理
const [gameState, setGameState] = useState<GameState>(initialGameState)

// ローカルストレージとの同期
useEffect(() => {
  const savedState = localStorage.getItem('tic-tac-toe-state')
  if (savedState) {
    setGameState(JSON.parse(savedState))
  }
}, [])

useEffect(() => {
  localStorage.setItem('tic-tac-toe-state', JSON.stringify(gameState))
}, [gameState])
```

## Error Handling

### Client-Side Error Handling
- 無効なセルクリックの防止
- ゲーム終了後のクリック無効化
- フォーム送信エラーのハンドリング

### Server-Side Error Handling
- 不正なゲーム状態の検証
- フォームデータの検証
- エラー境界の実装

### Error Boundaries
```typescript
// Remix ErrorBoundary
export function ErrorBoundary() {
  return (
    <div className="error-container">
      <h2>ゲームでエラーが発生しました</h2>
      <p>ページを再読み込みしてください。</p>
    </div>
  )
}
```

## Testing Strategy

### Unit Tests
- ゲームロジック関数のテスト
- 勝敗判定ロジックのテスト
- コンポーネントの単体テスト

### Integration Tests
- ゲームフロー全体のテスト
- Remix action/loaderのテスト
- フォーム送信のテスト

### E2E Tests
- 完全なゲームプレイのテスト
- レスポンシブデザインのテスト
- ブラウザ互換性のテスト

### Test Tools
- **Unit Testing**: Vitest + React Testing Library
- **E2E Testing**: Playwright
- **Component Testing**: Storybook (optional)

## Styling and Responsive Design

### CSS Strategy
- CSS Modules または Tailwind CSS
- モバイルファーストアプローチ
- CSS Grid/Flexboxでレイアウト

### Responsive Breakpoints
- Mobile: < 768px
- Tablet: 768px - 1024px  
- Desktop: > 1024px

### Game Board Sizing
```css
.game-board {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 2px;
  max-width: 300px;
  margin: 0 auto;
}

@media (min-width: 768px) {
  .game-board {
    max-width: 400px;
  }
}
```

## Performance Considerations

### Optimization Strategies
- React.memo for component optimization
- useMemo for expensive calculations
- Remix's built-in code splitting
- CSS-in-JS避けてCSS Modulesを使用

### Bundle Size
- 軽量なライブラリの選択
- 不要なdependencyの排除
- Tree shakingの活用