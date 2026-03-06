import ViewColumnOption from "@/components/ViewOption/viewColumnOption";
import { getAgentTransactions } from "@/data/api/Tenant/agentManagementTable";
import { Transaction } from "@/types/agentTypes";
import { Eye } from "lucide-react";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Paginator } from "primereact/paginator";
import { useEffect, useRef, useState, useCallback } from "react";

type Props = {
    agentId: string;
};

const AgentCreditHistory: React.FC<Props> = ({ agentId }) => {
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [showDropdown, setShowDropdown] = useState(false);

    const agentCreditHistoryOptions = [
        { key: "transaction_id", label: "Transaction Id" },
        { key: "type", label: "Type" },
        { key: "created_at", label: "Created At" },
        { key: "amount", label: "Amount" },
        { key: "status", label: "Status" }
    ];
    const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
        transaction_id: true,
        type: true,
        created_at: true,
        amount: true,
        status: true
    });
    const toggleOption = (key: string) => {
        setCheckedItems((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    const TableEyeOptions = () => (
        <div className="relative inline-block" ref={dropdownRef}>
            <button onClick={() => setShowDropdown((prev) => !prev)}>
                <Eye className="w-4 h-4 auto text-[#2463EB] cursor-pointer flex items-right" />
            </button>
            {showDropdown && (
                <ViewColumnOption
                    options={agentCreditHistoryOptions}
                    checkedItems={checkedItems}
                    onToggle={toggleOption}
                />
            )}
        </div>
    );

    const [loading, setLoading] = useState<boolean>(true);
    const [transactions, setTransactions] = useState<Transaction[]>();
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [rowsPerPage, setRowsPerPage] = useState<number>(20);
    const [totalCount, setTotalCount] = useState<number>();

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getAgentTransactions(agentId);
            setTransactions(data.transactions);
            setCurrentPage(data.page);
            setRowsPerPage(data.page_size);
            setTotalCount(data.total_count);
        } finally {
            setLoading(false);
        }
    }, [agentId]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handlePageChange = (newPage: number, newPageSize: number) => {
        if (newPageSize !== rowsPerPage) {
            setRowsPerPage(newPageSize);
            setCurrentPage(1);
        } else {
            setCurrentPage(newPage);
        }
    };

    if (!Array.isArray(transactions)) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>Loading ...</p>
            </div>
        );
    }

    if (transactions.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No credit history found.</p>
            </div>
        );
    }

    return (
        <div className="rounded-xl bg-white w-full">
            <DataTable
                value={transactions}
                loading={loading}
                rowClassName={() => "h-14 border-b"}
                className="rounded-xl overflow-hidden custom-td-padding custom-pagination text-left"
                footer={
                    <div className="rounded-b-[15px] float-right border border-t-0 border-gray-200 w-[100%]">
                        <Paginator
                            className="float-right mr-3"
                            first={(currentPage - 1) * rowsPerPage}
                            rows={rowsPerPage}
                            totalRecords={totalCount}
                            rowsPerPageOptions={[5, 10, 25]}
                            template="PrevPageLink PageLinks NextPageLink RowsPerPageDropdown"
                            onPageChange={(e) => {
                                const newPage = Math.floor((e.first ?? 0) / e.rows) + 1;
                                handlePageChange(newPage, e.rows);
                            }}
                        />
                    </div>
                }
            >
                {checkedItems["transaction_id"] && (
                    <Column field="transaction_id" header="TRANSACTION ID" />
                )}
                {checkedItems["type"] && <Column field="type" header="TYPE" />}
                {checkedItems["created_at"] && (
                    <Column
                        field="created_at"
                        header="CREATED AT"
                        body={(row) => {
                            const formattedDate = new Date(row.created_at * 1000).toLocaleString("en-US", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                                hour12: false,
                            });
                            return <div>{formattedDate}</div>;
                        }}
                    />
                )}
                {checkedItems["amount"] && (
                    <Column
                        field="amount"
                        header="AMOUNT"
                        body={(row) => (
                            <div className="flex gap-2">
                                <span>{row.currency}</span>
                                <span>{row.amount}</span>
                            </div>
                        )}
                    />
                )}
                {checkedItems["status"] && (
                    <Column
                        field="status"
                        header="STATUS"
                        body={(row) => (
                            <div
                                className={`rounded-full w-[95px] flex justify-center ${row.status === "Successful"
                                        ? "bg-[#E3FAEA] text-[#00A66F]"
                                        : "bg-[#FFE9EA] text-[#C70003]"
                                    }`}
                            >
                                <span>{row.status}</span>
                            </div>
                        )}
                    />
                )}
                <Column
                    header={
                        <div className="flex items-left gap-2 justify-space-between">
                            <TableEyeOptions />
                        </div>
                    }
                />
            </DataTable>
        </div>
    );
};

export default AgentCreditHistory;
