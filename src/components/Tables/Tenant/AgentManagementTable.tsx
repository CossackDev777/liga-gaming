import { RootState } from "@/lib/store";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Paginator } from "primereact/paginator";
import { useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Button } from "../../ui/button";
import { Eye } from "lucide-react";
import Image from "next/image";
import ViewColumnOption from "../../ViewOption/viewColumnOption";
import { getAgentById } from "@/data/api/Tenant/agentManagementTable";
import { AgentFullInfoType } from "@/types/agentTypes";

interface Props {
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (newPage: number, rowsPerPage: number) => void;
    onAgentSettings: (agentFullInfo: AgentFullInfoType) => void;
}

export default function AgentManagementTable({
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
    onAgentSettings,
}: Props) {
    const agents = useSelector((state: RootState) => state.agentManagementTable.agents);
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const agentPageOptions = [
        { key: "agentCode", label: "Agent Code" },
        { key: "name", label: "Name" },
        { key: "status", label: "Status" },
        { key: "parentName", label: "Parent Name" },
        { key: "contact", label: "Contact" },
        { key: "initialBalance", label: "Initial Balance" },
        { key: "totalPlayer", label: "Total Player" },
        { key: "action", label: "Action" },
    ];
    const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
        agentCode: true,
        name: true,
        status: true,
        parentName: true,
        contact: true,
        initialBalance: true,
        totalPlayer: true,
        action: true,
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
                    options={agentPageOptions}
                    checkedItems={checkedItems}
                    onToggle={toggleOption}
                />
            )}
        </div>
    );

    const handleEditClick = async (agentId: string) => {
        const agentFullInfo = await getAgentById(agentId);
        if (onAgentSettings && agentFullInfo?.data) {
            onAgentSettings(agentFullInfo.data);
        }
    }
    return (
        <div className="rounded-xl bg-white">
            <DataTable
                value={agents}
                dataKey="id"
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
                                onPageChange(newPage, e.rows);
                            }}
                        />
                    </div>
                }
            >
                {checkedItems["agentCode"] && (
                    <Column field="code" header="AGENT CODE" />
                )}
                {checkedItems["name"] && (
                    <Column field="name" header="NAME" />
                )}
                {checkedItems["status"] && (
                    <Column field="status" header="Status" body={(row) => {
                        return (
                            <div
                                className={`rounded-full w-[95px] flex justify-center ${row.status === "active"
                                    ? "bg-[#E3FAEA] text-[#00A66F]"
                                    : "bg-[#FFE9EA] text-[#C70003]"
                                    }`}
                            >
                                <span>{row.status === 'active' ? "Active" : row.status === 'Inactive' ? "InActive" : "Pending"}</span>
                            </div>
                        )
                    }} />
                )}
                {checkedItems["parentName"] && (
                    <Column
                        field="parent"
                        header="PARENT NAME"
                        body={(row) => (
                            row.parent.name
                        )}
                    />
                )}
                {checkedItems["contact"] && (
                    <Column
                        header="CONTACT"
                        body={(row) => {
                            return (
                                <div>
                                    <p>{row.contact.email}</p>
                                    <p>{row.contact.phone}</p>
                                </div>
                            )
                        }}
                    />
                )}
                {checkedItems["initialBalance"] && (
                    <Column
                        header="INITIAL BALANCE"
                        body={(row) => {
                            return (
                                <div>
                                    <div className="flex">
                                        <span>{row.balance_currency}</span>&nbsp;
                                        <span>{row.balance?.toLocaleString()}</span>
                                    </div>
                                </div>
                            )
                        }}
                    />
                )}
                {checkedItems["totalPlayer"] && (
                    <Column field="total_players" header="TOTAL PLAYER" />
                )}
                {checkedItems["action"] && (
                    <Column
                        header="ACTION"
                        body={(row) => (
                            <div className="flex gap-2 pl-[10px]">
                                <Button className="cursor-pointer" size="icon" variant="ghost" onClick={() => handleEditClick(row.id)}>
                                    <Image src="/editBtn.png" alt="edit" width={36} height={30} className="w-9 h-[30px]" />
                                </Button>
                            </div>
                        )}
                    />
                )}
                <Column
                    header={
                        <div className="flex items-left gap-2 justify-space-between">
                            <TableEyeOptions />
                        </div>
                    }>
                </Column>
            </DataTable>
        </div>
    )
}