import { LevelConfig } from "../models/board.model";
import { level1Config } from "./level-1.config";
import { level2Config } from "./level-2.config";
import { level3Config } from "./level-3.config";
import { level4Config } from "./level-4.config";
import { level5Config } from "./level-5.config";
import { level6Config } from "./level-6.config";
import { level7Config } from "./level-7.config";

export const LEVEL_CONFIGS: Record<string, LevelConfig> =
{
  '1': level1Config,
  '2': level2Config,
  '3': level3Config,
  '4': level4Config,
  '5': level5Config,
  '6': level6Config,
  '7': level7Config,
};

export function getLevelConfig(gameId: string): LevelConfig {
  if (!Object.hasOwn(LEVEL_CONFIGS, gameId)) {
    throw new Error(`Unknown level ID: ${gameId}`);
  }

  return LEVEL_CONFIGS[gameId];
}
