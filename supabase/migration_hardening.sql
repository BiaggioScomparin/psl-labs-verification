-- =========================================================================
-- PSL LABS - HARDENING DE SEGURANCA NO POSTGRESQL / SUPABASE (VPS)
-- =========================================================================
-- IMPORTANTE ANTES DE EXECUTAR ESTE SCRIPT NA VPS:
-- 1. Atualize a variavel SUPABASE_SERVICE_ROLE_KEY na Vercel (nos 2 projetos)
--    com a chave REAL "service_role" do projeto e suba os codigos novos.
-- 2. Depois disso, execute este SQL na VPS (via .\vps-aplicar-seguranca.ps1).
-- =========================================================================

-- 1. Funcao atomica para registrar leitura de QR Code (elimina race condition)
CREATE OR REPLACE FUNCTION public.fn_register_code_scan(
  p_code TEXT,
  p_ip TEXT DEFAULT '127.0.0.1',
  p_user_agent TEXT DEFAULT 'Unknown'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_clean_code TEXT;
  v_code_row public.psl_codes%ROWTYPE;
  v_product_row public.psl_products%ROWTYPE;
  v_now TIMESTAMPTZ := NOW();
  v_scan_id TEXT;
BEGIN
  v_clean_code := UPPER(TRIM(COALESCE(p_code, '')));
  IF v_clean_code = '' THEN
    RETURN jsonb_build_object('found', false);
  END IF;

  UPDATE public.psl_codes
  SET
    scan_count = COALESCE(scan_count, 0) + 1,
    first_scanned_at = COALESCE(first_scanned_at, v_now),
    last_scanned_at = v_now
  WHERE code = v_clean_code
    AND COALESCE(status, 'active') = 'active'
  RETURNING * INTO v_code_row;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('found', false);
  END IF;

  v_scan_id := 'scan-' || FLOOR(EXTRACT(EPOCH FROM v_now) * 1000)::BIGINT::TEXT || '-' || SUBSTR(MD5(RANDOM()::TEXT), 1, 6);

  INSERT INTO public.psl_scans (id, code, scanned_at, ip, user_agent, is_alert)
  VALUES (
    v_scan_id,
    v_clean_code,
    v_now,
    LEFT(COALESCE(NULLIF(TRIM(p_ip), ''), '127.0.0.1'), 64),
    LEFT(COALESCE(NULLIF(TRIM(p_user_agent), ''), 'Unknown'), 256),
    (v_code_row.scan_count > 1)
  );

  SELECT * INTO v_product_row
  FROM public.psl_products
  WHERE id = v_code_row.product_id
  LIMIT 1;

  RETURN jsonb_build_object(
    'found', true,
    'code', v_code_row.code,
    'scanCount', v_code_row.scan_count,
    'firstScannedAt', v_code_row.first_scanned_at,
    'lastScannedAt', v_code_row.last_scanned_at,
    'batchNumber', v_code_row.batch_number,
    'mfgDate', v_code_row.mfg_date,
    'expDate', v_code_row.exp_date,
    'status', v_code_row.status,
    'product', CASE
      WHEN v_product_row.id IS NOT NULL THEN to_jsonb(v_product_row)
      ELSE NULL
    END
  );
END;
$$;

REVOKE ALL ON FUNCTION public.fn_register_code_scan(TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_register_code_scan(TEXT, TEXT, TEXT) TO service_role;

-- 2. Endurecer fn_decrement_stock (impedir p_qty <= 0 e acesso anon)
CREATE OR REPLACE FUNCTION public.fn_decrement_stock(p_code TEXT, p_qty INTEGER)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_qty IS NULL OR p_qty <= 0 THEN
    RAISE EXCEPTION 'Quantidade invalida para baixa de estoque';
  END IF;

  UPDATE public.psl_inventory
  SET stock_qty = GREATEST(0, stock_qty - p_qty),
      updated_at = NOW()
  WHERE code = p_code;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_decrement_stock(TEXT, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_decrement_stock(TEXT, INTEGER) TO service_role;

-- 3. Proteger view financeira v_psl_dre
ALTER VIEW IF EXISTS public.v_psl_dre SET (security_invoker = true);
REVOKE ALL ON public.v_psl_dre FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.v_psl_dre TO service_role;

-- 4. Garantir RLS ativado em todas as tabelas psl_*
ALTER TABLE IF EXISTS public.psl_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.psl_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.psl_compras ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.psl_custom_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.psl_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.psl_loja_pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.psl_losses ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.psl_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.psl_perdas ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.psl_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.psl_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.psl_sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.psl_scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.psl_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.psl_stock_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.psl_tiktok_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.psl_vendas ENABLE ROW LEVEL SECURITY;

-- 5. Remover TODAS as politicas permissivas antigas ({public} / anon)
DROP POLICY IF EXISTS "Acesso total admin inventory" ON public.psl_inventory;
DROP POLICY IF EXISTS "Permitir leitura pública do estoque" ON public.psl_inventory;
DROP POLICY IF EXISTS "Acesso total admin purchases" ON public.psl_purchases;
DROP POLICY IF EXISTS "Acesso total admin losses" ON public.psl_losses;
DROP POLICY IF EXISTS "Acesso total admin sales" ON public.psl_sales;
DROP POLICY IF EXISTS "Acesso total admin orders" ON public.psl_orders;
DROP POLICY IF EXISTS "Permitir inserção de pedidos pelos clientes" ON public.psl_orders;
DROP POLICY IF EXISTS "Acesso total admin custom_prices" ON public.psl_custom_prices;
DROP POLICY IF EXISTS "Permitir leitura pública de preços" ON public.psl_custom_prices;

DROP POLICY IF EXISTS "Public read products" ON public.psl_products;
DROP POLICY IF EXISTS "Admin all products" ON public.psl_products;
DROP POLICY IF EXISTS "Acesso total admin products" ON public.psl_products;
DROP POLICY IF EXISTS "psl_products_admin_all" ON public.psl_products;
DROP POLICY IF EXISTS "psl_products_public_read" ON public.psl_products;

DROP POLICY IF EXISTS "Admin all batches" ON public.psl_batches;
DROP POLICY IF EXISTS "Acesso total admin batches" ON public.psl_batches;
DROP POLICY IF EXISTS "psl_batches_admin_all" ON public.psl_batches;
DROP POLICY IF EXISTS "psl_batches_public_read" ON public.psl_batches;

DROP POLICY IF EXISTS "Admin all codes" ON public.psl_codes;
DROP POLICY IF EXISTS "Acesso total admin codes" ON public.psl_codes;
DROP POLICY IF EXISTS "psl_codes_admin_all" ON public.psl_codes;
DROP POLICY IF EXISTS "psl_codes_public_read" ON public.psl_codes;

DROP POLICY IF EXISTS "Admin all scans" ON public.psl_scans;
DROP POLICY IF EXISTS "Acesso total admin scans" ON public.psl_scans;
DROP POLICY IF EXISTS "psl_scans_admin_all" ON public.psl_scans;
DROP POLICY IF EXISTS "psl_scans_public_read" ON public.psl_scans;

-- 6. Revogar acesso direto de PUBLIC, anon e authenticated nas tabelas sensiveis
REVOKE ALL ON public.psl_batches FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.psl_codes FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.psl_compras FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.psl_custom_prices FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.psl_inventory FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.psl_loja_pedidos FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.psl_losses FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.psl_orders FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.psl_perdas FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.psl_products FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.psl_purchases FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.psl_sales FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.psl_scans FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.psl_settings FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.psl_stock_overrides FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.psl_tiktok_config FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.psl_vendas FROM PUBLIC, anon, authenticated;

-- Permitir apenas leitura publica do catalogo de produtos ativos
GRANT SELECT ON public.psl_products TO anon, authenticated;
DROP POLICY IF EXISTS "Public read active products only" ON public.psl_products;
CREATE POLICY "Public read active products only"
  ON public.psl_products FOR SELECT
  TO anon, authenticated
  USING (active = true);

-- Garantir privilegios totais apenas para service_role (backend Next.js)
GRANT ALL ON public.psl_batches TO service_role;
GRANT ALL ON public.psl_codes TO service_role;
GRANT ALL ON public.psl_compras TO service_role;
GRANT ALL ON public.psl_custom_prices TO service_role;
GRANT ALL ON public.psl_inventory TO service_role;
GRANT ALL ON public.psl_loja_pedidos TO service_role;
GRANT ALL ON public.psl_losses TO service_role;
GRANT ALL ON public.psl_orders TO service_role;
GRANT ALL ON public.psl_perdas TO service_role;
GRANT ALL ON public.psl_products TO service_role;
GRANT ALL ON public.psl_purchases TO service_role;
GRANT ALL ON public.psl_sales TO service_role;
GRANT ALL ON public.psl_scans TO service_role;
GRANT ALL ON public.psl_settings TO service_role;
GRANT ALL ON public.psl_stock_overrides TO service_role;
GRANT ALL ON public.psl_tiktok_config TO service_role;
GRANT ALL ON public.psl_vendas TO service_role;
