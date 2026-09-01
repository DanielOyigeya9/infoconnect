"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { toast } from "react-hot-toast";
import {
  X,
  Phone,
  ShieldCheck,
  AlertCircle,
  CreditCard,
  Clock3,
} from "lucide-react";

interface WithdrawModalProps {
  balance: number;
  onClose: () => void;
  onSuccess: () => void;
}

interface WithdrawalSettings {
  id: number;
  is_open: boolean;
  opens_at: string | null;
  closes_at: string | null;
}

const countries = [
  { name: "Nigeria", code: "+234" },
  { name: "Ghana", code: "+233" },
  { name: "Kenya", code: "+254" },
  { name: "South Africa", code: "+27" },
  { name: "Uganda", code: "+256" },
  { name: "Tanzania", code: "+255" },
  { name: "United States", code: "+1" },
  { name: "Canada", code: "+1" },
  { name: "United Kingdom", code: "+44" },
  { name: "India", code: "+91" },
  { name: "Other", code: "" },
];

const paymentMethods = [
  "Bank Transfer",
  "Mobile Money",
  "PayPal",
  "USDT",
];

export default function WithdrawModal({
  balance,
  onClose,
  onSuccess,
}: WithdrawModalProps) {
  const [amount, setAmount] = useState("");

  const [country, setCountry] = useState("Nigeria");
  const [phone, setPhone] = useState("");

  const [method, setMethod] = useState("Bank Transfer");

  const [accountName, setAccountName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [bankName, setBankName] = useState("");

  const [mobileMoneyProvider, setMobileMoneyProvider] =
    useState("");

  const [paypalEmail, setPaypalEmail] = useState("");
  const [walletAddress, setWalletAddress] = useState("");

  const [loading, setLoading] = useState(false);

  const [withdrawalsOpen, setWithdrawalsOpen] =
    useState(false);

  const [checkingWindow, setCheckingWindow] =
    useState(true);

  const [windowClosesAt, setWindowClosesAt] =
    useState<string | null>(null);

  const selectedCountry =
    countries.find(
      (item) => item.name === country
    ) ?? countries[0];

  const numericAmount = Number(amount);

  /*
   * ============================================
   * CHECK WITHDRAWAL WINDOW
   * ============================================
   */

  async function checkWithdrawalWindow(): Promise<boolean> {
    try {
      setCheckingWindow(true);

      const { data, error } = await supabase
        .from("withdrawal_settings")
        .select(
          "id, is_open, opens_at, closes_at"
        )
        .eq("id", 1)
        .maybeSingle();

      if (error) {
        console.error(
          "Withdrawal window error:",
          error
        );

        setWithdrawalsOpen(false);
        setWindowClosesAt(null);

        return false;
      }

      if (!data) {
        console.error(
          "Withdrawal settings row was not found."
        );

        setWithdrawalsOpen(false);
        setWindowClosesAt(null);

        return false;
      }

      const settings =
        data as WithdrawalSettings;

      const now = Date.now();

      const opensAt = settings.opens_at
        ? new Date(settings.opens_at).getTime()
        : null;

      const closesAt = settings.closes_at
        ? new Date(settings.closes_at).getTime()
        : null;

      const currentlyOpen =
        settings.is_open === true &&
        (opensAt === null || now >= opensAt) &&
        (closesAt === null || now < closesAt);

      setWithdrawalsOpen(currentlyOpen);

      setWindowClosesAt(
        currentlyOpen && closesAt
          ? new Date(closesAt).toISOString()
          : null
      );

      return currentlyOpen;
    } catch (error) {
      console.error(
        "Unexpected withdrawal window error:",
        error
      );

      setWithdrawalsOpen(false);
      setWindowClosesAt(null);

      return false;
    } finally {
      setCheckingWindow(false);
    }
  }

  /*
   * ============================================
   * INITIAL WINDOW CHECK
   * ============================================
   */

  useEffect(() => {
    checkWithdrawalWindow();

    const interval = window.setInterval(() => {
      checkWithdrawalWindow();
    }, 30000);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  /*
   * ============================================
   * PHONE
   * ============================================
   */

  function cleanPhone(value: string) {
    return value.replace(/\D/g, "");
  }

  function getFullPhoneNumber() {
    const cleaned = cleanPhone(phone);

    if (!cleaned) {
      return "";
    }

    if (phone.trim().startsWith("+")) {
      return `+${cleaned}`;
    }

    if (selectedCountry.code) {
      if (cleaned.startsWith("0")) {
        return `${selectedCountry.code}${cleaned.substring(
          1
        )}`;
      }

      return `${selectedCountry.code}${cleaned}`;
    }

    return cleaned;
  }

  /*
   * ============================================
   * EMAIL
   * ============================================
   */

  function validateEmail(email: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      email
    );
  }

  /*
   * ============================================
   * VALIDATION
   * ============================================
   */

  function validate() {
    if (!withdrawalsOpen) {
      toast.error(
        "Withdrawals are currently closed. Please try again when the withdrawal window opens."
      );

      return false;
    }

    if (!amount.trim()) {
      toast.error(
        "Enter a withdrawal amount."
      );

      return false;
    }

    if (
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      toast.error(
        "Enter a valid withdrawal amount."
      );

      return false;
    }

    if (numericAmount < 10) {
      toast.error(
        "The minimum withdrawal is $10.00."
      );

      return false;
    }

    if (numericAmount > balance) {
      toast.error(
        "You cannot withdraw more than your available balance."
      );

      return false;
    }

    const cleanedPhone =
      cleanPhone(phone);

    if (!cleanedPhone) {
      toast.error(
        "Enter your mobile number."
      );

      return false;
    }

    if (
      cleanedPhone.length < 8 ||
      cleanedPhone.length > 15
    ) {
      toast.error(
        "Enter a valid mobile number."
      );

      return false;
    }

    if (!country) {
      toast.error(
        "Select your country."
      );

      return false;
    }

    if (!method) {
      toast.error(
        "Select a payment method."
      );

      return false;
    }

    if (method === "Bank Transfer") {
      if (!accountName.trim()) {
        toast.error(
          "Enter your account name."
        );

        return false;
      }

      if (!accountNumber.trim()) {
        toast.error(
          "Enter your account number."
        );

        return false;
      }

      if (!bankName.trim()) {
        toast.error(
          "Enter your bank name."
        );

        return false;
      }
    }

    if (method === "Mobile Money") {
      if (!accountName.trim()) {
        toast.error(
          "Enter the account holder name."
        );

        return false;
      }

      if (!mobileMoneyProvider.trim()) {
        toast.error(
          "Enter your mobile money provider."
        );

        return false;
      }

      if (!accountNumber.trim()) {
        toast.error(
          "Enter your mobile money number."
        );

        return false;
      }
    }

    if (method === "PayPal") {
      if (!paypalEmail.trim()) {
        toast.error(
          "Enter your PayPal email."
        );

        return false;
      }

      if (!validateEmail(paypalEmail)) {
        toast.error(
          "Enter a valid PayPal email."
        );

        return false;
      }
    }

    if (method === "USDT") {
      if (!walletAddress.trim()) {
        toast.error(
          "Enter your USDT wallet address."
        );

        return false;
      }
    }

    return true;
  }

  /*
   * ============================================
   * BUILD ACCOUNT DETAILS
   * ============================================
   */

  function buildAccountDetails() {
    const details = {
      country,
      country_code: selectedCountry.code,
      phone: getFullPhoneNumber(),

      payment_method: method,

      account_name:
        method === "Bank Transfer" ||
        method === "Mobile Money"
          ? accountName.trim()
          : null,

      bank_name:
        method === "Bank Transfer"
          ? bankName.trim()
          : null,

      account_number:
        method === "Bank Transfer" ||
        method === "Mobile Money"
          ? accountNumber.trim()
          : null,

      mobile_money_provider:
        method === "Mobile Money"
          ? mobileMoneyProvider.trim()
          : null,

      paypal_email:
        method === "PayPal"
          ? paypalEmail.trim()
          : null,

      wallet_address:
        method === "USDT"
          ? walletAddress.trim()
          : null,
    };

    return JSON.stringify(details);
  }

  /*
   * ============================================
   * SUBMIT WITHDRAWAL
   * ============================================
   */

  async function handleWithdraw() {
    if (loading) {
      return;
    }

    if (!validate()) {
      return;
    }

    setLoading(true);

    try {
      /*
       * Check authentication first.
       */

      const {
        data: {
          user,
        },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) {
        console.error(
          "Authentication error:",
          authError
        );

        toast.error(
          "Unable to verify your account. Please log in again."
        );

        return;
      }

      if (!user) {
        toast.error(
          "You must be logged in to request a withdrawal."
        );

        return;
      }

      /*
       * Check withdrawal window again immediately
       * before sending the RPC.
       */

      const windowIsOpen =
        await checkWithdrawalWindow();

      if (!windowIsOpen) {
        toast.error(
          "The withdrawal window is currently closed."
        );

        return;
      }

      /*
       * Build payment information.
       */

      const accountDetails =
        buildAccountDetails();

      console.log(
        "Submitting withdrawal:",
        {
          amount: numericAmount,
          method,
          userId: user.id,
        }
      );

      /*
       * Call PostgreSQL function.
       */

      const {
        data,
        error,
      } = await supabase.rpc(
        "request_withdrawal",
        {
          p_amount: numericAmount,
          p_method: method,
          p_account_details:
            accountDetails,
        }
      );

      console.log(
        "Withdrawal RPC response:",
        {
          data,
          error,
        }
      );

      if (error) {
        console.error(
          "Withdrawal RPC error:",
          error
        );

        toast.error(
          error.message ||
            "Unable to submit withdrawal request."
        );

        return;
      }

      /*
       * Success.
       */

      toast.success(
        "Withdrawal request submitted successfully."
      );

      onSuccess();
    } catch (error) {
      console.error(
        "Unexpected withdrawal error:",
        error
      );

      if (
        error instanceof Error
      ) {
        toast.error(error.message);
      } else {
        toast.error(
          "Something went wrong while submitting your withdrawal."
        );
      }
    } finally {
      /*
       * IMPORTANT:
       * This guarantees the button never remains
       * stuck on "Submitting..."
       */

      setLoading(false);
    }
  }

  /*
   * ============================================
   * RENDER
   * ============================================
   */

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      onClick={() => {
        if (!loading) {
          onClose();
        }
      }}
    >
      <div
        className="max-h-[95dvh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-xl sm:max-w-lg sm:rounded-3xl sm:p-8"
        onClick={(event) =>
          event.stopPropagation()
        }
      >
        {/* Header */}

        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Withdraw Funds
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Enter your payment and verification
              information.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close"
          >
            <X size={19} />
          </button>
        </div>

        {/* Withdrawal Window */}

        <div
          className={`mt-5 rounded-2xl border p-4 ${
            withdrawalsOpen
              ? "border-green-200 bg-green-50"
              : "border-orange-200 bg-orange-50"
          }`}
        >
          <div className="flex items-start gap-3">
            <Clock3
              size={20}
              className={`mt-0.5 shrink-0 ${
                withdrawalsOpen
                  ? "text-green-600"
                  : "text-orange-600"
              }`}
            />

            <div>
              <p className="text-sm font-semibold text-slate-900">
                {checkingWindow
                  ? "Checking withdrawal status..."
                  : withdrawalsOpen
                  ? "Withdrawals are currently open"
                  : "Withdrawals are currently closed"}
              </p>

              {!checkingWindow &&
                withdrawalsOpen &&
                windowClosesAt && (
                  <p className="mt-1 text-xs text-slate-600">
                    The withdrawal window closes at{" "}
                    {new Date(
                      windowClosesAt
                    ).toLocaleTimeString(
                      [],
                      {
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    )}
                    .
                  </p>
                )}

              {!checkingWindow &&
                !withdrawalsOpen && (
                  <p className="mt-1 text-xs leading-5 text-slate-600">
                    Withdrawal requests can only
                    be submitted during the scheduled
                    withdrawal window.
                  </p>
                )}
            </div>
          </div>
        </div>

        {/* Balance */}

        <div className="mt-5 rounded-2xl bg-slate-900 p-5 text-white">
          <p className="text-sm text-slate-400">
            Available Balance
          </p>

          <p className="mt-1 text-3xl font-bold">
            ${balance.toFixed(2)}
          </p>

          <p className="mt-2 text-xs text-slate-400">
            Minimum withdrawal: $10.00
          </p>
        </div>

        {/* Verification */}

        <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50 p-4">
          <div className="flex items-start gap-3">
            <ShieldCheck
              size={20}
              className="mt-0.5 shrink-0 text-blue-600"
            />

            <div>
              <p className="text-sm font-semibold text-slate-900">
                Phone verification required
              </p>

              <p className="mt-1 text-sm leading-6 text-slate-600">
                We may call the mobile number you
                provide to verify your country and
                withdrawal request before your payment
                is processed.
              </p>
            </div>
          </div>
        </div>

        {/* Form */}

        <div
          className={`mt-6 space-y-5 ${
            !withdrawalsOpen
              ? "pointer-events-none opacity-50"
              : ""
          }`}
        >
          {/* Amount */}

          <div>
            <label
              htmlFor="withdrawal-amount"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Withdrawal Amount
            </label>

            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-slate-500">
                $
              </span>

              <input
                id="withdrawal-amount"
                type="number"
                min="10"
                max={balance}
                step="0.01"
                value={amount}
                onChange={(event) =>
                  setAmount(
                    event.target.value
                  )
                }
                disabled={loading}
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                placeholder="10.00"
              />
            </div>

            <p className="mt-1.5 text-xs text-slate-500">
              Available balance: $
              {balance.toFixed(2)}
            </p>
          </div>

          {/* Country */}

          <div>
            <label
              htmlFor="withdrawal-country"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Country
            </label>

            <select
              id="withdrawal-country"
              value={country}
              disabled={loading}
              onChange={(event) =>
                setCountry(
                  event.target.value
                )
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
            >
              {countries.map((item) => (
                <option
                  key={item.name}
                  value={item.name}
                >
                  {item.name}
                  {item.code
                    ? ` (${item.code})`
                    : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Phone */}

          <div>
            <label
              htmlFor="withdrawal-phone"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Mobile Number
            </label>

            <div className="flex overflow-hidden rounded-xl border border-slate-200 bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
              {selectedCountry.code && (
                <div className="flex shrink-0 items-center gap-1 border-r border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700">
                  <Phone size={16} />

                  {selectedCountry.code}
                </div>
              )}

              <input
                id="withdrawal-phone"
                type="tel"
                inputMode="tel"
                value={phone}
                disabled={loading}
                onChange={(event) =>
                  setPhone(
                    event.target.value
                  )
                }
                className="min-w-0 flex-1 bg-transparent px-3 py-3 text-slate-900 outline-none disabled:bg-slate-50"
                placeholder="8012345678"
              />
            </div>

            <p className="mt-1.5 text-xs text-slate-500">
              Enter your mobile number without the
              country code.
            </p>
          </div>

          {/* Payment Method */}

          <div>
            <label
              htmlFor="withdrawal-method"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Payment Method
            </label>

            <div className="relative">
              <CreditCard
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                id="withdrawal-method"
                value={method}
                disabled={loading}
                onChange={(event) => {
                  setMethod(
                    event.target.value
                  );

                  setAccountName("");
                  setAccountNumber("");
                  setBankName("");
                  setMobileMoneyProvider("");
                  setPaypalEmail("");
                  setWalletAddress("");
                }}
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              >
                {paymentMethods.map(
                  (item) => (
                    <option
                      key={item}
                      value={item}
                    >
                      {item}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          {/* Bank Transfer */}

          {method === "Bank Transfer" && (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-900">
                Bank Account Details
              </p>

              <div>
                <label
                  htmlFor="account-name"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Account Name
                </label>

                <input
                  id="account-name"
                  type="text"
                  value={accountName}
                  disabled={loading}
                  onChange={(event) =>
                    setAccountName(
                      event.target.value
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                  placeholder="Full name on your bank account"
                />
              </div>

              <div>
                <label
                  htmlFor="bank-name"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Bank Name
                </label>

                <input
                  id="bank-name"
                  type="text"
                  value={bankName}
                  disabled={loading}
                  onChange={(event) =>
                    setBankName(
                      event.target.value
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                  placeholder="Your bank name"
                />
              </div>

              <div>
                <label
                  htmlFor="account-number"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Account Number
                </label>

                <input
                  id="account-number"
                  type="text"
                  inputMode="numeric"
                  value={accountNumber}
                  disabled={loading}
                  onChange={(event) =>
                    setAccountNumber(
                      event.target.value
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                  placeholder="Account number"
                />
              </div>
            </div>
          )}

          {/* Mobile Money */}

          {method === "Mobile Money" && (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-900">
                Mobile Money Details
              </p>

              <div>
                <label
                  htmlFor="mobile-money-name"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Account Holder Name
                </label>

                <input
                  id="mobile-money-name"
                  type="text"
                  value={accountName}
                  disabled={loading}
                  onChange={(event) =>
                    setAccountName(
                      event.target.value
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                  placeholder="Account holder name"
                />
              </div>

              <div>
                <label
                  htmlFor="mobile-money-provider"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Mobile Money Provider
                </label>

                <input
                  id="mobile-money-provider"
                  type="text"
                  value={mobileMoneyProvider}
                  disabled={loading}
                  onChange={(event) =>
                    setMobileMoneyProvider(
                      event.target.value
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                  placeholder="e.g. MTN Mobile Money"
                />
              </div>

              <div>
                <label
                  htmlFor="mobile-money-number"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Mobile Money Number
                </label>

                <input
                  id="mobile-money-number"
                  type="tel"
                  inputMode="tel"
                  value={accountNumber}
                  disabled={loading}
                  onChange={(event) =>
                    setAccountNumber(
                      event.target.value
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                  placeholder="Mobile money number"
                />
              </div>
            </div>
          )}

          {/* PayPal */}

          {method === "PayPal" && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <label
                htmlFor="paypal-email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                PayPal Email
              </label>

              <input
                id="paypal-email"
                type="email"
                value={paypalEmail}
                disabled={loading}
                onChange={(event) =>
                  setPaypalEmail(
                    event.target.value
                  )
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                placeholder="you@example.com"
              />
            </div>
          )}

          {/* USDT */}

          {method === "USDT" && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <label
                htmlFor="wallet-address"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                USDT Wallet Address
              </label>

              <textarea
                id="wallet-address"
                value={walletAddress}
                disabled={loading}
                onChange={(event) =>
                  setWalletAddress(
                    event.target.value
                  )
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                rows={3}
                placeholder="Enter your USDT wallet address"
              />

              <p className="mt-2 text-xs text-slate-500">
                Make sure the wallet address and
                supported network are correct before
                submitting.
              </p>
            </div>
          )}
        </div>

        {/* Notice */}

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0 text-slate-500"
            />

            <p className="text-xs leading-5 text-slate-600">
              Withdrawal requests are reviewed by
              the InfoConnect team. Your submitted
              information may be used to verify your
              identity, country, phone number, and
              payment details before payment.
            </p>
          </div>
        </div>

        {/* Buttons */}

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="w-full rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={
              loading ||
              checkingWindow ||
              !withdrawalsOpen
            }
            onClick={handleWithdraw}
            className="w-full rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {loading
              ? "Submitting..."
              : checkingWindow
              ? "Checking..."
              : !withdrawalsOpen
              ? "Withdrawals Closed"
              : "Submit Withdrawal"}
          </button>
        </div>
      </div>
    </div>
  );
}