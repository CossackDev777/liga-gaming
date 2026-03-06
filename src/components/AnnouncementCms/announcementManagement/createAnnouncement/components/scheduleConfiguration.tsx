import { DatePickerFormGroup } from '@/components/Forms/FormFields/DatePickerFormGroup'
import { Card } from 'primereact/card';
import React from 'react'

const ScheduleConfiguration = () => {
  return (
    <Card className="flex w-full flex-col rounded-xl bg-white p-5 shadow-md min-w-[340px]">
      <div className="flex items-center justify-between border-gray-200 pb-4">
        <h2 className="text-base font-medium text-gray-900">Schedule Configuration</h2>
      </div>
      <div className="flex flex-wrap gap-5">
        <div className="min-w-[300px] max-w-[300px] flex-1">
          <DatePickerFormGroup
            name='schedule.start_date'
            label='Start Date & Time'
            required
            showTimePicker
          />
        </div>
        <div className="min-w-[300px] max-w-[300px] flex-1">
          <DatePickerFormGroup
            name='schedule.end_date'
            label='End Date & Time'
            required
            showTimePicker
          />
        </div>
      </div>
    </Card>
  )
}

export default ScheduleConfiguration