-- =====================================================
-- request_withdrawal v3 — fast-payout tier.
--
-- Change vs v2: cash-outs up to $5 (mirrors
-- FAST_PAYOUT_MAX in lib/withdrawals.ts) can now be
-- requested ANY time, even while the batched payout
-- window is closed — so a first-timer with $3-$5 gets
-- same-day processing. Amounts above $5 still require
-- an open window.
--
-- Minimums are unchanged from v2: $5 standard, $3 for a
-- user's first-ever cash-out. Everything else is
-- byte-for-byte the original function.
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
    v_is_fast boolean;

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
    -- FAST-PAYOUT TIER + WITHDRAWAL WINDOW
    -- A cash-out of $5 or less (v_is_fast) is allowed
    -- even when the window is closed. Larger requests
    -- must wait for an open window. The window is still
    -- expired/housekept the same way as before.
    -- ============================================

    v_is_fast := p_amount <= 5;

    IF NOT v_is_fast AND v_settings.is_open = false THEN
        RAISE EXCEPTION 'Withdrawals are currently closed. Cash-outs of $5.00 or less are available any time — or wait for the next withdrawal window.';
    END IF;

    -- Automatically treat the window as closed
    -- once the scheduled period has expired.

    IF v_settings.closes_at IS NULL
       OR now() >= v_settings.closes_at THEN

        UPDATE withdrawal_settings
        SET
            is_open = false,
            updated_at = now()
        WHERE id = 1;

        -- Only block non-fast requests on an expired window.
        IF NOT v_is_fast THEN
            RAISE EXCEPTION 'The withdrawal window has closed. Cash-outs of $5.00 or less are available any time — or wait for the next withdrawal period.';
        END IF;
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

    IF v_is_fast THEN
        INSERT INTO notifications (
            user_id,
            title,
            message,
            is_read
        )

        VALUES (
            auth.uid(),
            'Same-Day Cash-Out Requested',
            'Your cash-out is under $5.00, so it skips the payout window and is queued for same-day payment after a quick verification.',
            false
        );
    ELSE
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
    END IF;

END;

$function$;
