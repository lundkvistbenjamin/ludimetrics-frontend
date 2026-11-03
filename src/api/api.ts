
import type {
    ApiHistoryResponse,
    ApiResponse,
    Game,
    HistoryPoint,
} from '../types/types';

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

export async function fetchGames(): Promise<ApiResponse> {
    const response = await fetch(`${API_BASE_URL}/api/player-stats`);

    if (!response.ok) {
        throw new Error(`Unable to load games (${response.status})`);
    }

    return response.json() as Promise<ApiResponse>;
}

export async function fetchGameHistory(
    appId: number,
): Promise<HistoryPoint[]> {
    const response = await fetch(
        `${API_BASE_URL}/api/player-stats/history?app_id=${appId}&limit=100`,
    );

    if (!response.ok) {
        throw new Error(`Unable to load game history (${response.status})`);
    }

    const data = await response.json() as ApiHistoryResponse;

    return data.history.map((point) => ({
        playerCount: point.player_count,
        recordedAt: point.recorded_at,
    }));
}

export function mapApiGame(game: ApiResponse['games'][number]): Game {
    return {
        appId: game.app_id,
        gameName: game.game_name,
        playerCount: game.player_count,
        rank: game.rank,
        peakPlayerCount: game.peak_player_count,
        recordedAt: game.recorded_at,
    };
}
