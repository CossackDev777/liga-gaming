'use client';

import React from 'react';
import { Edit2 } from 'lucide-react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { Game } from '@/types/aggregatorTypes';

export interface IndividualGamesTableProps {
    games: Game[];
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (page: number, rowsPerPage: number) => void;
    onEditGame?: (game: Game) => void;
}

export default function IndividualGamesTable({
    games,
    loading,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
    onEditGame,
}: IndividualGamesTableProps) {
    const first = (currentPage - 1) * rowsPerPage;

    const renderProvider = (game: Game) => (
        <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded bg-[#2463EB]/10 text-xs font-semibold text-[#2463EB]">
                {game.provider_name.substring(0, 2).toUpperCase()}
            </div>
            <span className="text-sm font-medium text-[#212121]">{game.provider_name}</span>
        </div>
    );

    const renderGeneral = (game: Game) => (
        <div className="flex flex-col">
            <span className="text-sm font-medium text-[#212121]">{game.game_name}</span>
            <span className="text-xs text-[#757575]">{game.provider_name}</span>
        </div>
    );

    const renderPopular = (game: Game) => (
        <span className="text-sm text-[#212121]">{game.popular ? 'Yes' : 'No'}</span>
    );

    const renderHot = (game: Game) => (
        <span className="text-sm text-[#212121]">{game.hot ? 'Yes' : 'No'}</span>
    );

    const renderOrder = (game: Game) => (
        <span className="text-sm text-[#212121]">{game.order ?? '-'}</span>
    );

    const renderStatus = (game: Game) => (
        <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
                game.status ? 'bg-[#E8F5E9] text-[#2E7D32]' : 'bg-[#FFEBEE] text-[#C62828]'
            }`}
        >
            {game.status ? 'Active' : 'Inactive'}
        </span>
    );

    const renderLanguages = (game: Game) => (
        <span className="text-sm text-[#212121]">{game.languages?.length ?? 0} language(s)</span>
    );

    const renderActions = (game: Game) => (
        <button
            onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onEditGame?.(game);
            }}
            className="flex items-center justify-center rounded-[7px] bg-[#2463EB] p-[6px_10px] transition-colors hover:bg-[#1d4ed8]"
            title="Edit game"
        >
            <Edit2 size={16} className="stroke-white" />
        </button>
    );

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading games...</p>
            </div>
        );
    }

    if (games.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No games found.</p>
            </div>
        );
    }

    return (
        <div className="relative space-y-4">
            <div className="rounded-[15px] bg-white text-left">
                <DataTable
                    value={games}
                    dataKey="game_name"
                    tableStyle={{ minWidth: '60rem' }}
                    rowClassName={() => 'h-14 border-b'}
                    className="custom-td-padding custom-pagination overflow-hidden rounded-[15px]"
                    footer={
                        <div className="float-right w-[100%] rounded-b-[15px] border border-t-0 border-gray-200">
                            <Paginator
                                className="float-right mr-3"
                                first={first}
                                rows={rowsPerPage}
                                totalRecords={totalCount}
                                rowsPerPageOptions={[5, 10, 25, 50]}
                                template="PrevPageLink PageLinks NextPageLink RowsPerPageDropdown"
                                onPageChange={(e) => {
                                    const newPage = Math.floor((e.first ?? 0) / e.rows) + 1;
                                    onPageChange(newPage, e.rows);
                                }}
                            />
                        </div>
                    }
                >
                    <Column
                        header="Provider"
                        headerClassName="py-[15px] text-left text-sm font-medium text-[#757575]"
                        bodyClassName="py-[15px] text-left"
                        body={renderProvider}
                    />
                    <Column
                        header="General"
                        headerClassName="py-[15px] text-left text-sm font-medium text-[#757575]"
                        bodyClassName="py-[15px] text-left"
                        body={renderGeneral}
                    />
                    <Column
                        header="Popular"
                        headerClassName="py-[15px] text-left text-sm font-medium text-[#757575]"
                        bodyClassName="py-[15px] text-left"
                        body={renderPopular}
                    />
                    <Column
                        header="Hot"
                        headerClassName="py-[15px] text-left text-sm font-medium text-[#757575]"
                        bodyClassName="py-[15px] text-left"
                        body={renderHot}
                    />
                    <Column
                        header="Order"
                        headerClassName="py-[15px] text-left text-sm font-medium text-[#757575]"
                        bodyClassName="py-[15px] text-left"
                        body={renderOrder}
                    />
                    <Column
                        header="Status"
                        headerClassName="py-[15px] text-left text-sm font-medium text-[#757575]"
                        bodyClassName="py-[15px] text-left"
                        body={renderStatus}
                    />
                    <Column
                        header="Languages"
                        headerClassName="py-[15px] text-left text-sm font-medium text-[#757575]"
                        bodyClassName="py-[15px] text-left"
                        body={renderLanguages}
                    />
                    <Column
                        header="Action"
                        headerClassName="py-[15px] text-left text-sm font-medium text-[#757575]"
                        bodyClassName="py-[15px] text-left"
                        body={renderActions}
                    />
                </DataTable>
            </div>
        </div>
    );
}
