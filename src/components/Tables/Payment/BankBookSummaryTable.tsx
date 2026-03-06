'use client';

import React from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';

interface BankBookSummaryData {
  account_id: string;
  bank_name: string;
  currency: string;
  opening_balance: number;
  closing_balance: number;
  total_debit: number;
  total_credit: number;
  transaction_count: number;
  reconciliation: {
    reconciled: number;
    unreconciled: number;
    disputed: number;
  };
}

interface BankBookSummaryTableProps {
  data: BankBookSummaryData[];
  loading?: boolean;
  currentPage: number;
  totalCount: number;
  rowsPerPage: number;
  tenantId: string;
  onPageChange: (newPage: number, rowsPerPage: number) => void;
}

interface TransformedSummary {
  id: string;
  bankName: string;
  currency: string;
  openingBalance: number;
  closingBalance: number;
  totalDebit: number;
  totalCredit: number;
  transactions: number;
  reconciled: number;
  unreconciled: number;
  originalData: BankBookSummaryData;
}

function transformSummaryData(data: BankBookSummaryData): TransformedSummary {
  return {
    id: data.account_id,
    bankName: data.bank_name,
    currency: data.currency,
    openingBalance: data.opening_balance,
    closingBalance: data.closing_balance,
    totalDebit: data.total_debit,
    totalCredit: data.total_credit,
    transactions: data.transaction_count,
    reconciled: data.reconciliation.reconciled,
    unreconciled: data.reconciliation.unreconciled,
    originalData: data,
  };
}

const textStyle = {
  color: '#212121',
  fontSize: '13px',
  fontWeight: 400,
  lineHeight: 'normal',
};

export default function BankBookSummaryTable({
  data = [],
  loading = false,
  currentPage,
  totalCount,
  rowsPerPage,
  onPageChange,
}: BankBookSummaryTableProps) {
  const first = (currentPage - 1) * rowsPerPage;

  const transformedData = data.map((item) => transformSummaryData(item));

  const renderBankName = (row: TransformedSummary) => {
    return <span style={textStyle}>{row.bankName}</span>;
  };

  const renderCurrency = (row: TransformedSummary) => {
    return <span style={textStyle}>{row.currency}</span>;
  };

  const renderOpeningBalance = (row: TransformedSummary) => {
    const formatCurrency = (amount: number, currency: string) => {
      const formatted = amount.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      return `${currency} ${formatted}`;
    };

    return <span style={textStyle}>{formatCurrency(row.openingBalance, row.currency)}</span>;
  };

  const renderClosingBalance = (row: TransformedSummary) => {
    const formatCurrency = (amount: number, currency: string) => {
      const formatted = amount.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      return `${currency} ${formatted}`;
    };

    return <span style={textStyle}>{formatCurrency(row.closingBalance, row.currency)}</span>;
  };

  const renderTotalDebit = (row: TransformedSummary) => {
    const formatCurrency = (amount: number, currency: string) => {
      const formatted = amount.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      return `${currency} ${formatted}`;
    };

    return <span style={textStyle}>{formatCurrency(row.totalDebit, row.currency)}</span>;
  };

  const renderTotalCredit = (row: TransformedSummary) => {
    const formatCurrency = (amount: number, currency: string) => {
      const formatted = amount.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      return `${currency} ${formatted}`;
    };

    return <span style={textStyle}>{formatCurrency(row.totalCredit, row.currency)}</span>;
  };

  const renderTransactions = (row: TransformedSummary) => {
    return <span style={textStyle}>{row.transactions}</span>;
  };

  const renderReconciled = (row: TransformedSummary) => {
    return <span style={textStyle}>{row.reconciled}</span>;
  };

  const renderUnreconciled = (row: TransformedSummary) => {
    return <span style={textStyle}>{row.unreconciled}</span>;
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
        <p className="mt-2 text-gray-600">Loading bank book summary...</p>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500">
        <p>No bank book summary data found.</p>
      </div>
    );
  }

  return (
    <div className="rounded-[15px] bg-white text-left whitespace-nowrap">
      <DataTable
        value={transformedData}
        dataKey="id"
        tableStyle={{ minWidth: '100rem' }}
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
          header="Bank Name"
          headerClassName="py-[15px]"
          bodyClassName="py-[15px]"
          body={renderBankName}
        />

        <Column
          header="Currency"
          headerClassName="py-[15px]"
          bodyClassName="py-[15px]"
          body={renderCurrency}
        />

        <Column
          header="Opening Balance"
          headerClassName="py-[15px]"
          bodyClassName="py-[15px]"
          body={renderOpeningBalance}
        />

        <Column
          header="Closing Balance"
          headerClassName="py-[15px]"
          bodyClassName="py-[15px]"
          body={renderClosingBalance}
        />

        <Column
          header="Total Debit"
          headerClassName="py-[15px]"
          bodyClassName="py-[15px]"
          body={renderTotalDebit}
        />

        <Column
          header="Total Credit"
          headerClassName="py-[15px]"
          bodyClassName="py-[15px]"
          body={renderTotalCredit}
        />

        <Column
          header="Transactions"
          headerClassName="py-[15px]"
          bodyClassName="py-[15px]"
          body={renderTransactions}
        />

        <Column
          header="Reconciled"
          headerClassName="py-[15px]"
          bodyClassName="py-[15px]"
          body={renderReconciled}
        />

        <Column
          header="Unreconciled"
          headerClassName="py-[15px]"
          bodyClassName="py-[15px]"
          body={renderUnreconciled}
        />
      </DataTable>
    </div>
  );
}
