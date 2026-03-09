import { useState } from "react";
import dayjs from "dayjs";
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import type { Dayjs } from "dayjs";
import { toast } from "react-toastify";

interface ClockModelProps {
  sendAt: string;
  setSendAt: (val: string) => void;
  setShowClockModal: (val: boolean) => void;
}

const ClockModal = ({ sendAt, setSendAt, setShowClockModal }: ClockModelProps) => {
  const [scheduledDateTime, setScheduledDateTime] = useState<Dayjs | null>(
  sendAt ? dayjs(sendAt) : null);

  const setDateTime = (hours: number) => {
  return dayjs()
    .add(1, "day")
    .hour(hours)
    .minute(0)
    .second(0)
    .millisecond(0);
  };

  const handleSubmitClockModal = () => {
      const dateISO = scheduledDateTime ? scheduledDateTime.toISOString() : "";
      setSendAt(dateISO);
      setShowClockModal(false);
      if(sendAt)
        toast.info("Time scheduled")
  }

  const handleClearSchedule = () => {
    setScheduledDateTime(null);
  }

  return (
    <div className="absolute right-10 top-16 bg-white rounded-xl shadow-xl border w-70 z-50">
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DemoContainer components={['DateTimePicker']}>
            <DateTimePicker
              value={scheduledDateTime}
              onChange={(newValue) => setScheduledDateTime(newValue)}
              disablePast
              maxDate={dayjs().add(30, "day")}
            />
        </DemoContainer>
      </LocalizationProvider>
      <div className="px-4 py-3 space-y-2 text-sm">
        <button onClick={() => setScheduledDateTime(setDateTime(10))} className="cursor-pointer block w-full text-left hover:text-green-600">
          Tomorrow, 10:00 AM
        </button>

        <button onClick={() => setScheduledDateTime(setDateTime(11))} className="cursor-pointer block w-full text-left hover:text-green-600">
          Tomorrow, 11:00 AM
        </button>

        <button onClick={() => setScheduledDateTime(setDateTime(15))} className="cursor-pointer block w-full text-left hover:text-green-600">
          Tomorrow, 3:00 PM
        </button>
      </div>

      <div className="flex justify-between items-center p-4 border-t">
        <button
          onClick={handleClearSchedule}
          className="hover:bg-red-50 py-1 px-3 rounded-lg text-red-600 hover:text-red-800 text-sm font-medium"
        >
          Clear
        </button>

        <div className="flex gap-3">
          <button
            onClick={() => setShowClockModal(false)}
            className="px-4 py-2 rounded-lg hover:bg-gray-100 text-gray-700"
          >
            Cancel
          </button>
          <button
            className="px-4 py-1 rounded-full hover:bg-green-50 border border-green-600 text-green-600"
            onClick={handleSubmitClockModal}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClockModal;