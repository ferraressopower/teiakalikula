-- Limpar todos os trades existentes
DELETE FROM public.herb_trades;

-- Corrigir política RLS para permitir que admins excluam qualquer trade
DROP POLICY IF EXISTS "Users can delete their own trades" ON public.herb_trades;

CREATE POLICY "Users can delete their own trades OR admins can delete any trade" 
ON public.herb_trades 
FOR DELETE 
USING (
  auth.uid() = user_id 
  OR 
  (SELECT role FROM public.profiles WHERE user_id = auth.uid()) = 'admin'::user_role
);