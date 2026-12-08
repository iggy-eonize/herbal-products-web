-- Stock tracking (2026-12-07)
-- Real quantity on hand per product, auto-adjusted by order status changes.

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS stock_quantity INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS low_stock_threshold INTEGER NOT NULL DEFAULT 10;

-- Sensible starting levels for the existing catalog; owner can edit per product.
UPDATE public.products SET stock_quantity = 50 WHERE stock_quantity = 0;

-- Track whether an order's items were already deducted, so status jumps can
-- never double-decrement or restore twice.
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS stock_deducted BOOLEAN NOT NULL DEFAULT FALSE;

-- Keep in_stock / low_stock flags in sync with quantity vs threshold.
CREATE OR REPLACE FUNCTION public.sync_product_flags(p_product_id text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.products
  SET in_stock = (stock_quantity > 0),
      low_stock = (stock_quantity > 0 AND stock_quantity <= low_stock_threshold)
  WHERE id = p_product_id;
$$;

-- Auto-adjust stock when an order's status changes.
CREATE OR REPLACE FUNCTION public.handle_order_stock()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  item jsonb;
BEGIN
  -- Leaving pending_payment commits the goods: deduct once.
  IF NEW.status IN ('confirmed','processing','shipped','delivered')
     AND OLD.status = 'pending_payment'
     AND NEW.stock_deducted = FALSE THEN
    FOR item IN SELECT * FROM jsonb_array_elements(NEW.items)
    LOOP
      UPDATE public.products
      SET stock_quantity = GREATEST(0, stock_quantity - COALESCE((item->>'quantity')::int, 0))
      WHERE id = item->>'product_id';
      PERFORM public.sync_product_flags(item->>'product_id');
    END LOOP;
    NEW.stock_deducted := TRUE;

  -- Cancelling after deduction puts the goods back.
  ELSIF NEW.status = 'cancelled' AND OLD.stock_deducted THEN
    FOR item IN SELECT * FROM jsonb_array_elements(NEW.items)
    LOOP
      UPDATE public.products
      SET stock_quantity = stock_quantity + COALESCE((item->>'quantity')::int, 0)
      WHERE id = item->>'product_id';
      PERFORM public.sync_product_flags(item->>'product_id');
    END LOOP;
    NEW.stock_deducted := FALSE;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_order_stock ON public.orders;
CREATE TRIGGER trg_order_stock
  BEFORE UPDATE OF status ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_order_stock();

-- Keep flags in sync when the owner edits quantity/threshold directly.
CREATE OR REPLACE FUNCTION public.handle_product_stock_edit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.in_stock := (NEW.stock_quantity > 0);
  NEW.low_stock := (NEW.stock_quantity > 0 AND NEW.stock_quantity <= NEW.low_stock_threshold);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_product_flags ON public.products;
CREATE TRIGGER trg_product_flags
  BEFORE UPDATE OF stock_quantity, low_stock_threshold ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_product_stock_edit();
