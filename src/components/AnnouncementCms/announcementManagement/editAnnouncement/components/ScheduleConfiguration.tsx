import { DatePickerFormGroup } from '@/components/Forms/FormFields/DatePickerFormGroup'
import { Card } from 'primereact/card';
import { FC } from 'react'
import { TextareaFormGroup } from '@/components/Forms/FormFields/TextareaFormGroup';

type Props = {
    editEnabled: boolean
}
const ScheduleConfiguration: FC<Props> = ({ editEnabled }) => {
    return (
        <Card className="flex w-full flex-col rounded-xl bg-white p-5 shadow-md min-w-[340px]">
            <div className="flex items-center justify-between border-gray-200 pb-4">
                <h2 className="text-base font-medium text-gray-900">Schedule Configuration</h2>
            </div>
            <div className="flex flex-wrap gap-5">
                <div className="min-w-[300px] max-w-[300px] flex-1">
                    <DatePickerFormGroup
                        name={`schedule.start_date`}
                        label='Start Date & Time'
                        required
                        showTimePicker
                        disabled={!editEnabled}
                    />
                </div>
                <div className="min-w-[300px] max-w-[300px] flex-1">
                    <DatePickerFormGroup
                        name='schedule.end_date'
                        label='End Date & Time'
                        required
                        showTimePicker
                        disabled={!editEnabled}
                    />
                </div>
            </div>
            <div className='mt-5'>
                <TextareaFormGroup
                    name='reason'
                    label="Reason Of Change (Optional)"
                    placeholder=""
                    disabled={!editEnabled}
                />
            </div>
        </Card>
    )
}

export default ScheduleConfiguration