export function getTotalRounds(playerCount: number): number {
    const roundsPerPlayerCount: Record<number, number> = {
        1: 10,
        2: 6,
        3: 4,
        4: 3
    };

    return roundsPerPlayerCount[playerCount] ?? 10;
}