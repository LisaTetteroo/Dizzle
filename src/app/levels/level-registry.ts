import { LevelConfig } from "../models/board.model";
import { level1Config } from "./level-1.config";
import { level2Config } from "./level-2.config";
import { level3Config } from "./level-3.config";
import { level4Config } from "./level-4.config";

export const LEVEL_CONFIGS: Record<string, LevelConfig> =
{
  '1': level1Config,
  '2': level2Config,
  '3': level3Config,
  '4': level4Config
};

export function getLevelConfig(gameId: string): LevelConfig {
  if (!Object.hasOwn(LEVEL_CONFIGS, gameId)) {
    throw new Error(`Unknown level ID: ${gameId}`);
  }

  return LEVEL_CONFIGS[gameId];
}
