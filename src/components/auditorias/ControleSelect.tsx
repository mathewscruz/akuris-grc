import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from "@/contexts/LanguageContext";
import { IconShield } from '@/components/icons';
import { shortControleId } from '@/lib/controle-id';

interface Controle {
  id: string;
  codigo: string | null;
  nome: string;
  descricao: string | null;
  tipo: string;
  status: string;
}

interface ControleSelectProps {
  value?: string;
  onValueChange: (value: string, controle?: Controle, controleAnterior?: Controle) => void;
  placeholder?: string;
}

export function ControleSelect({
  value,
  onValueChange,
  placeholder,
}: ControleSelectProps) {
  const { t } = useLanguage();
  const { empresaId } = useEmpresaId();
  const [controles, setControles] = useState<Controle[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (empresaId) {
      fetchControles();
    }
  }, [empresaId]);

  const fetchControles = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("controles")
        .select("id, codigo, nome, descricao, tipo, status")
        .eq("empresa_id", empresaId!)
        .order("nome");

      if (error) throw error;
      setControles(data || []);
    } catch (error) {
      console.error("Erro ao buscar controles:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (newValue: string) => {
    const actualValue = newValue === "_none" ? "" : newValue;
    const controle = controles.find((c) => c.id === actualValue);
    const controleAnterior = controles.find((c) => c.id === (value || ""));
    onValueChange(actualValue, controle, controleAnterior);
  };

  return (
    <Select value={value || "_none"} onValueChange={handleChange}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder={placeholder ?? t('controlesAuditorias.csPlaceholder')}>
          {value && (() => {
            const controle = controles.find((c) => c.id === value);
            return controle
              ? `${shortControleId(controle.id, controle.codigo)} · ${controle.nome}`
              : undefined;
          })()}
        </SelectValue>
      </SelectTrigger>
      <SelectContent
        position="popper"
        className="max-h-72 w-[var(--radix-select-trigger-width)] max-w-[calc(100vw-2rem)]"
      >
        <SelectItem value="_none">
          <span className="text-muted-foreground">{t('controlesAuditorias.csNenhum')}</span>
        </SelectItem>
        {loading ? (
          <SelectItem value="_loading" disabled>
            {t('controlesAuditorias.csLoading')}
          </SelectItem>
        ) : (
          controles.map((controle) => (
            <SelectItem key={controle.id} value={controle.id} className="max-w-full">
              <div className="flex min-w-0 items-center gap-2">
                <IconShield className="h-3 w-3 shrink-0 text-muted-foreground" />
                <span className="truncate">
                  {shortControleId(controle.id, controle.codigo)} · {controle.nome}
                </span>
              </div>
            </SelectItem>
          ))
        )}
      </SelectContent>
    </Select>
  );
}
