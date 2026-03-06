'use client';

import { useState, useEffect } from 'react';
import { useForm, FormProvider, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';

import { Button } from '@/components/ui/button';
import { InputTextFormGroup } from '@/components/HookForms/FormFields/InputTextFormGroup';
import { SelectFormGroup } from '@/components/HookForms/FormFields/SelectFormGroup';
import { FormNumberInput } from '@/components/HookForms/FormFields/FormNumberInput';
import { ToggleSwitch } from '@/components/ToggleSwitch';
import { Label } from '@/components/ui/label';
import ComboBox from '@/components/ui/combo-box';
import DeleteConfirmationDialog from '@/components/Dialog/DeleteConfirmationDialog';
import {
    getHeaderScriptsByDomain,
    upsertHeaderScript,
    deleteHeaderScript,
    HeaderScript,
    UpsertHeaderScriptRequest,
} from '@/services/seoService/seoService';

interface HeaderScriptFormData {
    domainId: string;
    scriptId: string;
    scriptName: string;
    type: string;
    position: string;
    includePaths: string;
    excludePaths: string;
    priority: number;
    loadingStrategy: string;
    enable: boolean;
}

interface HeaderScriptsProps {
    domainId: string;
}

const typeOptions = [
    { label: 'Tracking', value: 'tracking' },
    { label: 'Custom', value: 'custom' },
    { label: 'Analytics', value: 'analytics' },
];

const positionOptions = [
    { label: 'Start', value: 'start' },
    { label: 'End', value: 'end' },
];

const loadingStrategyOptions = [
    { label: 'Async', value: 'async' },
    { label: 'Defer', value: 'defer' },
    { label: 'Blocking', value: 'blocking' },
];

const validationSchema: yup.ObjectSchema<HeaderScriptFormData> = yup.object({
    domainId: yup.string().required(),
    scriptId: yup.string().required('Script ID is required'),
    scriptName: yup.string().required('Script Name is required'),
    type: yup.string().required('Type is required'),
    includePaths: yup.string().required('Include Paths is required'),
    loadingStrategy: yup.string().required('Loading Strategy is required'),
    excludePaths: yup.string().defined().default(''),
    priority: yup.number().required('Priority is required').min(1).max(100),
    position: yup.string().defined().default(''),
    enable: yup.boolean().required(),
});

const HeaderScripts = ({ domainId }: HeaderScriptsProps) => {
    const [scripts, setScripts] = useState<HeaderScript[]>([]);
    const [loading, setLoading] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deletingScriptId, setDeletingScriptId] = useState<string | null>(null);
    const [first, setFirst] = useState(0);
    const [rows] = useState(4);

    const methods = useForm<HeaderScriptFormData>({
        resolver: yupResolver(validationSchema),
        defaultValues: {
            domainId: domainId,
            scriptId: '',
            scriptName: '',
            type: '',
            position: '',
            includePaths: '',
            excludePaths: '',
            priority: 1,
            loadingStrategy: '',
            enable: true,
        },
    });

    const { handleSubmit, reset, control } = methods;

    useEffect(() => {
        const fetchScripts = async () => {
            if (!domainId) return;

            setLoading(true);
            try {
                const data = await getHeaderScriptsByDomain(domainId);
                setScripts(data);
            } catch (error) {
                console.error('Failed to fetch header scripts:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchScripts();
    }, [domainId]);

    const onSubmit = async (data: HeaderScriptFormData) => {
        setLoading(true);
        try {
            const includePathsArray = data.includePaths
                .split(',')
                .map((path) => path.trim())
                .filter((path) => path.length > 0);

            const excludePathsArray = data.excludePaths
                .split(',')
                .map((path) => path.trim())
                .filter((path) => path.length > 0);

            const scriptData: UpsertHeaderScriptRequest = {
                script_id: data.scriptId,
                domain_id: data.domainId,
                script_name: data.scriptName,
                type: data.type,
                include_paths: includePathsArray,
                exclude_paths: excludePathsArray,
                priority: data.priority,
                loading_strategy: data.loadingStrategy,
                is_enabled: data.enable,
            };

            const savedScript = await upsertHeaderScript(scriptData);
            const updatedScripts = scripts.filter((s) => s.script_id !== savedScript.script_id);
            setScripts([...updatedScripts, savedScript]);
            reset({
                domainId: domainId,
                scriptId: '',
                scriptName: '',
                type: '',
                position: '',
                includePaths: '',
                excludePaths: '',
                priority: 1,
                loadingStrategy: '',
                enable: true,
            });
            toast.success('Script successfully submitted');
        } catch (error) {
            console.error('Failed to save header script:', error);
            toast.error('Failed to save header script');
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        reset({
            domainId: domainId,
            scriptId: '',
            scriptName: '',
            type: '',
            position: '',
            includePaths: '',
            excludePaths: '',
            priority: 1,
            loadingStrategy: '',
            enable: true,
        });
    };

    const handleRowClick = (row: HeaderScript) => {
        reset({
            domainId: row.domain_id,
            scriptId: row.script_id,
            scriptName: row.script_name,
            type: row.type,
            position: '',
            includePaths: row.include_paths.join(', '),
            excludePaths: row.exclude_paths.join(', '),
            priority: row.priority,
            loadingStrategy: row.loading_strategy,
            enable: row.is_enabled,
        });
    };

    const handleDeleteClick = (scriptId: string) => {
        setDeletingScriptId(scriptId);
        setDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        console.log('deletingScriptId', deletingScriptId);
        if (!deletingScriptId) return;

        setLoading(true);
        try {
            await deleteHeaderScript(deletingScriptId);
            setScripts(scripts.filter((script) => script.script_id !== deletingScriptId));
        } catch (error) {
            console.error('Failed to delete header script:', error);
        } finally {
            setLoading(false);
            setDeleteModalOpen(false);
            setDeletingScriptId(null);
        }
    };

    const renderEnable = (row: HeaderScript) => {
        return (
            <ComboBox
                type={row.is_enabled ? 'confirm' : 'danger'}
                label={row.is_enabled ? 'Active' : 'Inactive'}
            />
        );
    };

    const renderIncludePaths = (row: HeaderScript) => {
        return <span>{row.include_paths.join(', ')}</span>;
    };

    const renderExcludePaths = (row: HeaderScript) => {
        return <span>{row.exclude_paths.join(', ')}</span>;
    };

    const renderAction = (row: HeaderScript) => (
        <button
            onClick={(e) => {
                e.stopPropagation();
                handleDeleteClick(row.script_id);
            }}
            className="cursor-pointer text-red-600 hover:text-red-800"
            disabled={loading}
        >
            <Trash2 className="h-5 w-5" />
        </button>
    );

    const paginatedScripts = scripts.slice(first, first + rows);

    return (
        <div className="min-h-[982px] space-y-6">
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="rounded-lg bg-white">
                        <h3 className="mb-4 text-base font-semibold text-gray-800">
                            Header Scripts
                        </h3>

                        <div className="grid grid-cols-2 gap-4">
                            <InputTextFormGroup
                                name="scriptId"
                                label="Script ID *"
                                placeholder="Enter Script ID"
                            />

                            <InputTextFormGroup
                                name="scriptName"
                                label="Script Name *"
                                placeholder="Enter Script Name"
                            />

                            <SelectFormGroup
                                name="type"
                                label="Type *"
                                options={typeOptions}
                                placeholder="Select Type"
                            />

                            <SelectFormGroup
                                name="position"
                                label="Position"
                                options={positionOptions}
                                placeholder="Select Position"
                            />

                            <InputTextFormGroup
                                name="includePaths"
                                label="Include Paths (comma-separated) *"
                                placeholder="/home, /about, /products/*"
                            />

                            <InputTextFormGroup
                                name="excludePaths"
                                label="Exclude Paths (comma-separated)"
                                placeholder="/admin/*, /checkout"
                            />

                            <FormNumberInput
                                name="priority"
                                control={control}
                                label="Priority"
                                placeholder="Execution Order (1-100)"
                                min={1}
                                max={100}
                                parseAs="int"
                            />

                            <SelectFormGroup
                                name="loadingStrategy"
                                label="Loading Strategy *"
                                options={loadingStrategyOptions}
                                placeholder="Select Loading Strategy"
                            />

                            <div className="space-y-2">
                                <Label className="font-medium text-[#757575]">Enable</Label>
                                <Controller
                                    name="enable"
                                    control={control}
                                    render={({ field }) => (
                                        <ToggleSwitch
                                            enabled={field.value}
                                            onChange={field.onChange}
                                        />
                                    )}
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <Button
                                type="button"
                                onClick={handleReset}
                                className="rounded-md border border-gray-300 bg-white px-6 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                disabled={loading}
                            >
                                Reset
                            </Button>
                            <Button
                                type="submit"
                                className="rounded-md bg-[#2463eb] px-6 py-2 text-sm text-white hover:bg-[#1d4ed8]"
                                disabled={loading}
                            >
                                {loading ? 'Saving...' : 'Save'}
                            </Button>
                        </div>
                    </div>
                </form>
            </FormProvider>

            <div className="rounded-lg bg-white">
                <h3 className="mb-4 text-base font-medium text-gray-800">Scripts</h3>
                <DataTable
                    value={paginatedScripts}
                    onRowClick={(e) => handleRowClick(e.data as HeaderScript)}
                    rowClassName={() => 'cursor-pointer hover:bg-gray-50'}
                    className="custom-td-padding custom-pagination overflow-hidden rounded-xl text-left [&_td]:gap-5 [&_td]:px-5 [&_td]:py-3"
                    loading={loading}
                    footer={
                        <div className="rounded-b-4 float-right w-[100%] border border-t-0 border-gray-200">
                            <Paginator
                                className="float-right mr-3"
                                first={first}
                                rows={rows}
                                totalRecords={scripts.length}
                                template="PrevPageLink PageLinks NextPageLink"
                                onPageChange={(e) => setFirst(e.first)}
                            />
                        </div>
                    }
                >
                    <Column field="script_id" header="Script ID" />
                    <Column field="script_name" header="Script Name" />
                    <Column field="type" header="Type" />
                    <Column header="Include Paths" body={renderIncludePaths} />
                    <Column header="Exclude Paths" body={renderExcludePaths} />
                    <Column field="priority" header="Priority" />
                    <Column field="loading_strategy" header="Loading Strategy" />
                    <Column header="Enable" body={renderEnable} />
                    <Column header="Action" body={renderAction} />
                </DataTable>
            </div>

            <DeleteConfirmationDialog
                open={deleteModalOpen}
                onConfirm={handleConfirmDelete}
                onCancel={() => setDeleteModalOpen(false)}
                title="Are you sure you want to delete this header script?"
                description="This action cannot be undone."
                confirmText="Delete"
                cancelText="Discard"
            />
        </div>
    );
};

export default HeaderScripts;
