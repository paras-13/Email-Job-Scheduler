import { useState, useReducer } from "react";
import { IoIosArrowRoundBack } from "react-icons/io";
import { GrAttachment } from "react-icons/gr";
import { CiClock2 } from "react-icons/ci";
import { SlArrowDown } from "react-icons/sl";
import { useAuth } from "../context/AuthContext";
import { MdOutlineFileUpload } from "react-icons/md";
import { toast } from "react-toastify";
import { uploadCsv } from "../api/upload.api";
import TextEditor from "../components/Editor/TextEditor";
import { useNavigate } from "react-router-dom";
import ClockModal from "../components/Layout/ClockModal";
import cx from "classnames";
import { type ComposeEmailRequest }  from "../types/email";
import { composeEmail } from "../api/email.api";
import Spinner from "../components/ui/Spinner";
import { isAxiosError } from "axios";
import { EMAIL_ACTIONS } from "../utils/constants";


const reducer = (state: ComposeEmailRequest, action: {type: string, val: string | string[] | number | null}): ComposeEmailRequest => {
  switch (action.type) {
    case EMAIL_ACTIONS.SET_SUBJECT:
      return { ...state, subject: action.val as string };

    case EMAIL_ACTIONS.SET_RECIPIENTS:
      return { ...state, recipients: action.val as string[] };

    case EMAIL_ACTIONS.SET_BODY:
      return { ...state, bodyHtml: action.val as string };

    case EMAIL_ACTIONS.SET_SEND_AT:
      return { ...state, sendAt: action.val as string };

    case EMAIL_ACTIONS.SET_DELAY:
      return { ...state, delaySeconds: action.val as number };

    case EMAIL_ACTIONS.SET_HOURLY_LIMIT:
      return { ...state, hourlyLimit: action.val as number };

    case EMAIL_ACTIONS.RESET:
      return initialState;

    default:
      return state;
  }
};

const initialState: ComposeEmailRequest = {
  senderId: null,
  recipients: [],
  subject: "",
  bodyHtml: "",
  sendAt: "",
  delaySeconds: 0,
  hourlyLimit: 0
};


const ComposeEmailPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [recipientInput, setRecipientInput] = useState("");
  const [csvCount, setCsvCount] = useState<number | null>(null);
  const [csvUploading, setCsvUploading] = useState(false);
  const [showClockModal, setShowClockModal] = useState(false);
  const [disableSend, setDisableSend] = useState(false);

  const [emailState, dispatchEmail] = useReducer(reducer, initialState);

  
  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setCsvUploading(true);
    
    if(!e.target.files?.[0]) return;
    try {
      const data = await uploadCsv(e.target.files[0]);
      dispatchEmail({
        type: EMAIL_ACTIONS.SET_RECIPIENTS,
        val: data.emails
      });
      setCsvCount(data.count);
      toast.success("CSV file uploaded successfully");
    }
    catch(err) {
      if(isAxiosError(err)) {
        toast.error(err.response?.data?.message || "CSV upload failed");
      }
      else {
        toast.error("An unexpected error occurred");
      }
    }
    finally {
      setCsvUploading(false);
    }
  };
  
  const handleSubmitEmail = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    
    if(!emailState.subject.trim() || !emailState.bodyHtml.trim() || emailState.recipients.length === 0) {
      toast.warning("Please fill in all required fields");
      return;
    }

    const emailData: ComposeEmailRequest = {
      ...emailState,
      senderId: Number(user?.id),
      sendAt: emailState.sendAt || undefined
    };

    try {
      setDisableSend(true);
      const response = await composeEmail(emailData);
      if(response.success) {
        toast.success(response.message);
        dispatchEmail({ type: EMAIL_ACTIONS.RESET, val: null });
      }
      else {
        toast.error(response.message || "Failed to send email");
      }
    }
    catch {
      toast.error("Error sending email");
    }
    finally {
      setDisableSend(false);
    }
  };
  
  const handleRecipientKeyDown = (e: React.KeyboardEvent) => {
    if(e.key === "Enter" && recipientInput.trim()) {
      e.preventDefault();
      dispatchEmail({
        type: EMAIL_ACTIONS.SET_RECIPIENTS,
        val: [...emailState.recipients, recipientInput.trim()]
      });
      setRecipientInput("");
    }
  };

  const visibleRecipients = emailState.recipients.slice(0, 5);
  const remainingCount = emailState.recipients.length - 5;

  return (
    <div>
      <div className="flex justify-between mx-10">
        <div className="flex items-center gap-4">
          <IoIosArrowRoundBack
            className="text-4xl hover:bg-gray-200 hover:rounded-lg"
            onClick={() => navigate("/dashboard")}
          />
          <span className="text-xl">Compose New Email</span>
        </div>

        <div className="flex gap-3 items-center text-black">
          <GrAttachment />

          <CiClock2
            onClick={() => setShowClockModal((prev) => !prev)}
            className={cx(
              "cursor-pointer",
              emailState.sendAt?.length === 0
                ? "text-black hover:text-green-600 font-bold"
                : "text-green-600"
            )}
          />

          {showClockModal && (
            <ClockModal
              sendAt={emailState.sendAt as string}
              setSendAt={(val: string) =>
                dispatchEmail({ type: EMAIL_ACTIONS.SET_SEND_AT, val })
              }
              setShowClockModal={setShowClockModal}
            />
          )}

          <button
            className={cx(
              "px-4 py-2 border rounded-full font-medium flex items-center gap-2",
              disableSend
                ? "border-gray-400 text-gray-400 cursor-not-allowed"
                : "border-green-600 text-green-600 hover:bg-green-50"
            )}
            onClick={handleSubmitEmail}
            disabled={disableSend}
          >
            {disableSend ? (
              <Spinner text="Sending" />
            ) : emailState.sendAt?.length === 0 ? (
              "Send"
            ) : (
              "Send Later"
            )}
          </button>
        </div>
      </div>

      <div className="mx-48 mt-10">
        <form>
          <div className="flex gap-5 items-center my-8">
            From
            <span className="flex gap-3 items-center p-2 bg-gray-100 rounded w-1/4">
              {user?.email}
              <SlArrowDown />
            </span>
          </div>

          <div className="flex gap-5 items-start my-8">
            To
            <div className="flex flex-wrap items-center gap-2 border-b w-full pb-2">
              {visibleRecipients.map((email, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 border border-green-500 text-green-600 rounded-full text-sm"
                >
                  {email}
                </span>
              ))}

              {remainingCount > 0 && (
                <span className="px-3 py-1 border border-green-500 text-green-600 rounded-full text-sm">
                  +{remainingCount}
                </span>
              )}

              <input
                type="text"
                value={recipientInput}
                onChange={(e) => setRecipientInput(e.target.value)}
                onKeyDown={handleRecipientKeyDown}
                placeholder="recipient@example.com"
                className="flex-1 outline-none"
              />

              <label className="flex gap-2 items-center text-green-600 cursor-pointer ml-3">
                {csvUploading ? (
                  <Spinner text="Uploading" />
                ) : (
                  <>
                    <MdOutlineFileUpload />
                    Upload List
                  </>
                )}

                <input type="file" accept=".csv" hidden onChange={handleCsvUpload} />
              </label>
            </div>

            {csvCount !== null && (
              <p className="text-sm text-gray-500 mt-1">
                {csvCount} recipients detected
              </p>
            )}
          </div>

          <div className="flex gap-5 items-start my-8">
            Subject:
            <input
              type="text"
              placeholder="Enter Subject"
              value={emailState.subject}
              onChange={(e) =>
                dispatchEmail({ type: EMAIL_ACTIONS.SET_SUBJECT, val: e.target.value })
              }
              className="outline-none border-b w-full"
            />
          </div>

          <div className="flex gap-2 items-start my-8">
            <div className="flex gap-3 items-center">
              Delay between 2 emails
              <input
                type="text" value={emailState.delaySeconds}
                onChange={(e) =>
                  dispatchEmail({ type: EMAIL_ACTIONS.SET_DELAY, val: Number(e.target.value)})
                }
                className="w-1/4 border border-gray-400 rounded-lg p-1"
              />
            </div>

            <div className="flex gap-3 items-center">
              Hourly Limit
              <input
                type="text" value={emailState.hourlyLimit}
                onChange={(e) =>
                  dispatchEmail({ type: EMAIL_ACTIONS.SET_HOURLY_LIMIT, val: Number(e.target.value) })
                }
                className="w-1/4 border border-gray-400 rounded-lg p-1"
              />
            </div>
          </div>
        </form>

        <TextEditor
          value={emailState.bodyHtml}
          onChange={(val) => dispatchEmail({ type: EMAIL_ACTIONS.SET_BODY, val })}
        />
      </div>
    </div>
  );
};

export default ComposeEmailPage;