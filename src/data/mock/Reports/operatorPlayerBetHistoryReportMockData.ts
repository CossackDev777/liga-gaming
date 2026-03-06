import {
    ExportOperatorPlayerBetHistoryParams,
    FetchOperatorPlayerBetHistoryParams,
    OperatorPlayerBetHistory,
    OperatorPlayerBetHistoryResponse,
} from '@/data/api/Reports/operatorPlayerBetHistoryReportTable';

const operatorPlayerBetHistoryReportMockData: OperatorPlayerBetHistory[] = [
    {
        bet_id: 'a1a1a1a1-b2b2-c3c3-d4d4-e5e5e5e5e501',
        bet_time: '2025-12-05 14:30:25.123',
        bet_status: 'SETTLED',
        player_name: 'john_doe',
        game_name: 'Sweet Bonanza',
        game_id: 'pp_sweetbonanza',
        provider_name: 'Pragmatic Play',
        currency: 'THB',
        bet_amount: 500,
        result: 'WIN',
        win_amount: 750,
    },
    {
        bet_id: 'a1a1a1a1-b2b2-c3c3-d4d4-e5e5e5e5e502',
        bet_time: '2025-12-05 14:25:10.456',
        bet_status: 'SETTLED',
        player_name: 'john_doe',
        game_name: 'Gates of Olympus',
        game_id: 'pp_gatesofolympus',
        provider_name: 'Pragmatic Play',
        currency: 'THB',
        bet_amount: 300,
        result: 'LOSE',
        win_amount: 0,
    },
    {
        bet_id: 'a1a1a1a1-b2b2-c3c3-d4d4-e5e5e5e5e503',
        bet_time: '2025-12-05 14:20:05.789',
        bet_status: 'SETTLED',
        player_name: 'john_doe',
        game_name: 'Starlight Princess',
        game_id: 'pp_starlightprincess',
        provider_name: 'Pragmatic Play',
        currency: 'THB',
        bet_amount: 200,
        result: 'WIN',
        win_amount: 250,
    },
    {
        bet_id: 'a1a1a1a1-b2b2-c3c3-d4d4-e5e5e5e5e504',
        bet_time: '2025-12-05 14:15:00.000',
        bet_status: 'PENDING',
        player_name: 'john_doe',
        game_name: 'Blackjack VIP',
        game_id: 'evo_blackjackvip',
        provider_name: 'Evolution Gaming',
        currency: 'THB',
        bet_amount: 1000,
        result: null,
        win_amount: 0,
    },
    {
        bet_id: 'b2b2b2b2-c3c3-d4d4-e5e5-f6f6f6f6f601',
        bet_time: '2025-12-05 13:45:30.100',
        bet_status: 'SETTLED',
        player_name: 'jane_smith',
        game_name: 'Lightning Roulette',
        game_id: 'evo_lightningroulette',
        provider_name: 'Evolution Gaming',
        currency: 'USD',
        bet_amount: 50,
        result: 'WIN',
        win_amount: 125,
    },
    {
        bet_id: 'b2b2b2b2-c3c3-d4d4-e5e5-f6f6f6f6f602',
        bet_time: '2025-12-05 13:40:15.200',
        bet_status: 'SETTLED',
        player_name: 'jane_smith',
        game_name: 'Crazy Time',
        game_id: 'evo_crazytime',
        provider_name: 'Evolution Gaming',
        currency: 'USD',
        bet_amount: 100,
        result: 'LOSE',
        win_amount: 0,
    },
    {
        bet_id: 'b2b2b2b2-c3c3-d4d4-e5e5-f6f6f6f6f603',
        bet_time: '2025-12-05 13:35:00.300',
        bet_status: 'REFUND',
        player_name: 'jane_smith',
        game_name: 'Baccarat Pro',
        game_id: 'evo_baccaratpro',
        provider_name: 'Evolution Gaming',
        currency: 'USD',
        bet_amount: 200,
        result: null,
        win_amount: 0,
    },
    {
        bet_id: 'b2b2b2b2-c3c3-d4d4-e5e5-f6f6f6f6f604',
        bet_time: '2025-12-05 13:30:45.400',
        bet_status: 'CANCELED',
        player_name: 'jane_smith',
        game_name: 'Monopoly Live',
        game_id: 'evo_monopolylive',
        provider_name: 'Evolution Gaming',
        currency: 'USD',
        bet_amount: 75,
        result: null,
        win_amount: 0,
    },
    {
        bet_id: 'c3c3c3c3-d4d4-e5e5-f6f6-a7a7a7a7a701',
        bet_time: '2025-12-05 12:00:00.000',
        bet_status: 'SETTLED',
        player_name: 'vip_player',
        game_name: 'Speed Baccarat',
        game_id: 'evo_speedbaccarat',
        provider_name: 'Evolution Gaming',
        currency: 'THB',
        bet_amount: 50000,
        result: 'WIN',
        win_amount: 47500,
    },
    {
        bet_id: 'c3c3c3c3-d4d4-e5e5-f6f6-a7a7a7a7a702',
        bet_time: '2025-12-05 11:55:30.500',
        bet_status: 'SETTLED',
        player_name: 'vip_player',
        game_name: 'Dragon Tiger',
        game_id: 'sa_dragontiger',
        provider_name: 'SA Gaming',
        currency: 'THB',
        bet_amount: 25000,
        result: 'LOSE',
        win_amount: 0,
    },
];

export function getOperatorPlayerBetHistoryReportMockData({
    page,
    pageSize,
    startDate,
    endDate,
    playerName,
    betId,
}: FetchOperatorPlayerBetHistoryParams): OperatorPlayerBetHistoryResponse {
    const filteredData = operatorPlayerBetHistoryReportMockData.filter((report) => {
        const matchesPlayerName =
            !playerName ||
            report.player_name.trim().toLowerCase().includes(playerName.trim().toLowerCase());
        const matchesBetId = !betId || report.bet_id === betId;
        const matchesStartDate = !startDate || report.bet_time >= startDate;
        const matchesEndDate = !endDate || report.bet_time <= endDate;
        return matchesPlayerName && matchesBetId && matchesStartDate && matchesEndDate;
    });

    const totalRecords = filteredData.length;
    const totalPages = Math.ceil(totalRecords / pageSize);
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedData = filteredData.slice(startIndex, endIndex);

    return {
        data: paginatedData,
        pagination: {
            page,
            page_size: pageSize,
            total_records: totalRecords,
            total_pages: totalPages,
        },
    };
}

export function exportOperatorPlayerBetHistoryReportMockData({
    format,
    startDate,
    endDate,
    playerName,
    betId,
}: ExportOperatorPlayerBetHistoryParams): void {
    const filteredData = operatorPlayerBetHistoryReportMockData.filter((report) => {
        const matchesPlayerName =
            !playerName ||
            report.player_name.trim().toLowerCase().includes(playerName.trim().toLowerCase());
        const matchesBetId = !betId || report.bet_id === betId;
        const matchesStartDate = !startDate || report.bet_time >= startDate;
        const matchesEndDate = !endDate || report.bet_time <= endDate;
        return matchesPlayerName && matchesBetId && matchesStartDate && matchesEndDate;
    });

    const csvContent = [
        [
            'Bet ID',
            'Bet Time',
            'Bet Status',
            'Player Name',
            'Game Name',
            'Game ID',
            'Provider Name',
            'Currency',
            'Bet Amount',
            'Result',
            'Win Amount',
        ].join(','),
        ...filteredData.map((report) =>
            [
                report.bet_id,
                report.bet_time,
                report.bet_status,
                report.player_name,
                report.game_name,
                report.game_id,
                report.provider_name,
                report.currency,
                report.bet_amount,
                report.result || '',
                report.win_amount,
            ].join(','),
        ),
    ];

    const filename = `operator_player_bet_history_report.${format === 'csv' ? 'csv' : 'csv'}`;
    const csvBlob = new Blob([csvContent.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(csvBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
