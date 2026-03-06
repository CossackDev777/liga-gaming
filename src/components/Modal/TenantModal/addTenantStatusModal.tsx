"use client";

import { FaClone } from "react-icons/fa6";
import { useDispatch, useSelector } from "react-redux";
import { useTranslations } from "next-intl";

import { RootState } from "@/lib/store";
import { closeModal } from "@/lib/store/slices/modalSlices/Tenant/addTenantStatusModalSlice";
import ModalWrapper from "../ModalWrapper";

const AddTenantStatusModal = () => {
  const dispatch = useDispatch();
  const t = useTranslations("tenantManagement");

  const { isOpen, mode, username, password } = useSelector(
    (state: RootState) => state.addTenantStatusModal
  );

  const handleOnClose = () => {
    dispatch(closeModal());
  };

  return (
    <ModalWrapper isOpen={isOpen} onClose={handleOnClose} closeButton addClass="w-[350px]" modalLocationClass="justify-center items-center">
      <div className="w-full">
        <div className="w-full h-[70px] mb-5 flex justify-center items-center">
          {mode === "success" ? (
            <img
              src="/addTenantSuccess.png"
              width={52.5}
              height={52.5}
              alt=""
            />
          ) : (
            <img
              src="/addTenantFaild.png"
              width={52.5}
              height={52.5}
              alt=""
            />
          )}
        </div>
        <div className="flex w-full justify-center mb-5 h-5">
          {mode === "success"
            ? t("toast.tenantAddSuccess")
            : t("toast.tenantAdFailed")}
        </div>
        {mode === "success" ? (
          <div className="w-full">
            <div className="mb-[5px] flex justify-between">
              <label className="block text-sm font-medium text-gray-700 flex h-10 items-center">
                Username
              </label>
              <div className="flex items-center border border-gray-300 bg-gray-100 rounded-md h-10 w-50 px-[10px] py-2">
                <input
                  type="text"
                  value={username}
                  readOnly
                  className="w-full text-gray-700 focus:outline-none focus:border-none"
                />
                <button
                  className="cursor-pointer text-blue-500 rounded-md"
                  onClick={() => navigator.clipboard.writeText(username)}
                >
                  <FaClone className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="mb-5 flex justify-between">
              <label className="block text-sm font-medium text-gray-700 flex h-10 items-center">
                Password
              </label>
              <div className="flex items-center border border-gray-300 bg-gray-100 rounded-md h-10 w-50 px-[10px] py-2">
                <input
                  type="text"
                  value={password}
                  readOnly
                  className="w-full text-gray-700 focus:outline-none focus:border-none"
                />
                <button
                  className="cursor-pointer text-blue-500 rounded-md"
                  onClick={() => navigator.clipboard.writeText(password)}
                >
                  <FaClone className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex w-full text-center items-center mb-5">
            Something went wrong while creating the sub tenant. Please check
            your input and try again.
          </div>
        )}
        <div>
          {mode === "success" ? (
            <button
              className="w-full cursor-pointer rounded-md bg-blue-500 h-9 text-white"
              onClick={handleOnClose}
            >
              Done
            </button>
          ) : (
            <button
              className="w-full cursor-pointer rounded-md bg-blue-500 h-9 text-white"
              onClick={handleOnClose}
            >
              Try Again
            </button>
          )}
        </div>
      </div>
    </ModalWrapper>
  );
};

export default AddTenantStatusModal;
