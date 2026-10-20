-- =====================================================
-- request_withdrawal v2 — lowered cash-out minimum.
--
-- Change vs the old version: the hardcoded $10 floor is
-- replaced with $5 standard / $3 for a user's FIRST-ever
-- cash-out (a user with no non-rejected withdrawal
-- requests). This mirrors useMinWithdrawal() in the app.
-- Everything else is byte-for-byte the original function.
--
-- Safe to run any time in the Supabase SQL editor
-- (CREATE OR REPLACE).
-- =====================================================

CREATE OR REPLACE FUNCTION public.request_withdrawal(
    p_amount numeric,
    p_method text,
    p_account_details text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$

DECLARE

    v_wallet wallets%ROWTYPE;
    v_profile profiles%ROWTYPE;
    v_settings withdrawal_settings%ROWTYPE;

    v_request_id uuid;

    v_is_first_withdrawal boolean;
    v_minimum numeric;

BEGIN

    -- ============================================
    -- AUTHENTICATION
    -- ============================================

    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'You must be logged in.';
    END IF;


    -- ============================================
    -- LOAD WITHDRAWAL SETTINGS
    -- ============================================

    SELECT *
    INTO v_settings
    FROM withdrawal_settings
    WHERE id = 1;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Withdrawal system is not configured.';
    END IF;


    -- ============================================
    -- CHECK WITHDRAWAL WINDOW
    -- ============================================

    IF v_settings.is_open = false THEN
        RAISE EXCEPTION 'Withdrawals are currently closed. Please check back later.';
    END IF;

    -- Automatically treat the window as closed
    -- once the one-hour period has expired.

    IF v_settings.closes_at IS NULL
       OR now() >= v_settings.closes_at THEN

        UPDATE withdrawal_settings
        SET
            is_open = false,
            updated_at = now()
        WHERE id = 1;

        RAISE EXCEPTION 'The withdrawal window has closed. Please wait for the next withdrawal period.';
    END IF;


    -- ============================================
    -- VALIDATE AMOUNT
    -- ============================================

    IF p_amount IS NULL OR p_amount <= 0 THEN
        RAISE EXCEPTION 'Invalid withdrawal amount.';
    END IF;


    -- ============================================
    -- MINIMUM WITHDRAWAL
    -- $5 standard, but only $3 for a user's
    -- first-ever cash-out (fast first payment
    -- = trust). Rejected requests don't count.
    -- ============================================

    SELECT NOT EXISTS (
        SELECT 1
        FROM withdrawal_requests
        WHERE user_id = auth.uid()
        AND status <> 'rejected'
    )
    INTO v_is_first_withdrawal;

    v_minimum := CASE WHEN v_is_first_withdrawal THEN 3 ELSE 5 END;

    IF p_amount < v_minimum THEN
        IF v_is_first_withdrawal THEN
            RAISE EXCEPTION 'The first cash-out minimum is $3.00.';
        ELSE
            RAISE EXCEPTION 'The minimum withdrawal amount is $5.00.';
        END IF;
    END IF;


    -- ============================================
    -- LOAD WALLET
    -- ============================================

    SELECT *
    INTO v_wallet
    FROM wallets
    WHERE user_id = auth.uid()
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Wallet not found.';
    END IF;


    -- ============================================
    -- CHECK BALANCE
    -- ============================================

    IF v_wallet.balance < p_amount THEN
        RAISE EXCEPTION 'Insufficient balance.';
    END IF;


    -- ============================================
    -- LOAD PROFILE
    -- ============================================

    SELECT *
    INTO v_profile
    FROM profiles
    WHERE id = auth.uid();


    -- ============================================
    -- CHECK FOR EXISTING ACTIVE WITHDRAWAL
    -- ============================================

    IF EXISTS (
        SELECT 1
        FROM withdrawal_requests
        WHERE user_id = auth.uid()
        AND status IN ('pending', 'approved')
    ) THEN

        RAISE EXCEPTION 'You already have a withdrawal request being processed.';

    END IF;


    -- ============================================
    -- VALIDATE PAYMENT METHOD
    -- ============================================

    IF p_method IS NULL OR trim(p_method) = '' THEN
        RAISE EXCEPTION 'Payment method is required.';
    END IF;


    -- ============================================
    -- VALIDATE ACCOUNT DETAILS
    -- ============================================

    IF p_account_details IS NULL
       OR trim(p_account_details) = '' THEN

        RAISE EXCEPTION 'Payment account details are required.';

    END IF;


    -- ============================================
    -- DEDUCT FROM WALLET
    -- ============================================

    UPDATE wallets
    SET
        balance = balance - p_amount,
        pending = pending + p_amount,
        updated_at = now()
    WHERE user_id = auth.uid();


    -- ============================================
    -- CREATE WITHDRAWAL REQUEST
    -- ============================================

    INSERT INTO withdrawal_requests (
        user_id,
        amount,
        method,
        account_details,
        status
    )

    VALUES (
        auth.uid(),
        p_amount,
        trim(p_method),
        p_account_details,
        'pending'
    )

    RETURNING id
    INTO v_request_id;


    -- ============================================
    -- CREATE TRANSACTION
    -- ============================================

    INSERT INTO transactions (
        user_id,
        amount,
        type,
        source,
        description,
        status,
        withdrawal_request_id
    )

    VALUES (
        auth.uid(),
        p_amount,
        'debit',
        'withdrawal',
        'Withdrawal request',
        'pending',
        v_request_id
    );


    -- ============================================
    -- CREATE NOTIFICATION
    -- ============================================

    INSERT INTO notifications (
        user_id,
        title,
        message,
        is_read
    )

    VALUES (
        auth.uid(),
        'Withdrawal Requested',
        'Your withdrawal request has been submitted and is awaiting verification and approval.',
        false
    );

END;

$function$;
