
export interface Game {
    appId: number;
    gameName: string;
    playerCount: number;
    rank: number;
    peakPlayerCount: number;
    recordedAt: string;
}

export interface ApiGame {
    app_id: number;
    game_name: string;
    player_count: number;
    rank: number;
    peak_player_count: number;
    recorded_at: string;
}

export interface ApiResponse {
    status: 'OK' | 'PARTIAL' | 'ERROR';
    total_active_players: number;
    games: ApiGame[];
    message?: string;
}

export interface HistoryPoint {
    playerCount: number;
    recordedAt: string;
}

export interface ApiHistoryPoint {
    player_count: number;
    recorded_at: string;
}

export interface ApiHistoryResponse {
    status: string;
    app_id: number;
    count: number;
    history: ApiHistoryPoint[];
    message?: string;
}
