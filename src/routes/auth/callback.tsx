import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
function Page(){const nav=useNavigate();useEffect(()=>{supabase.auth.getSession().then(({data,error})=>{if(error||!data.session)nav({to:'/signin'});else nav({to:'/dashboard'})});},[nav]);return <div className="flex min-h-screen items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent"/></div>}
export const Route = createFileRoute('/auth/callback')({ component: Page });
