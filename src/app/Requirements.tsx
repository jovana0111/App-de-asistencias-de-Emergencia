import React, { useState } from "react";
import { View, StyleSheet, Text, ScrollView, Pressable, TextInput } from "react-native";
import { useApp } from "../context/AppContext";
import { useColors } from "../hooks/useColors";
import { ArrowLeft, ShieldCheck, CheckSquare, Square, Info } from "lucide-react";
import { useNavigate } from "react-router-dom";

const EPP_ITEMS = [
  "Casco de Seguridad (Aluminio/Impacto)",
  "Calzado Punta de Acero",
  "Guantes de Kevlar (Protección Corte)",
  "Lentes de Seguridad",
  "Tapones Auditivos (Zona Estampado)",
  "Protector Lumbar"
];

export default function Requirements() {
  const colors = useColors();
  const navigate = useNavigate();
  const { empleados } = useApp();
  const [search, setSearch] = useState("");
  const [checks, setChecks] = useState<Record<string, string[]>>({});

  const filtered = empleados.filter(e => 
    e.nombre.toLowerCase().includes(search.toLowerCase())
  );

  const toggleCheck = (empId: string, item: string) => {
    setChecks(prev => {
      const current = prev[empId] || [];
      if (current.includes(item)) {
        return { ...prev, [empId]: current.filter(i => i !== item) };
      }
      return { ...prev, [empId]: [...current, item] };
    });
  };

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      backgroundColor: colors.headerBg,
      paddingTop: 16,
      paddingBottom: 20,
      paddingHorizontal: 20,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    backBtn: { padding: 8, marginLeft: -8, borderRadius: 20 },
    headerTitleWrap: { flex: 1 },
    headerTitle: { fontSize: 18, fontWeight: "700", color: colors.headerFg },
    scroll: { flex: 1, padding: 16 },
    searchBox: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 12,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: colors.border,
        fontSize: 14,
    },
    empCard: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 20,
        marginBottom: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        elevation: 2,
    },
    empName: { fontSize: 15, fontWeight: '800', color: colors.foreground, marginBottom: 12 },
    eppGrid: { gap: 8 },
    eppRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
    eppText: { fontSize: 12, color: colors.secondary, fontWeight: '500' },
    checkedText: { color: '#10B981', fontWeight: '700' },
    footerInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: colors.accent,
        padding: 12,
        borderRadius: 12,
        marginTop: 10,
    },
    footerInfoText: { fontSize: 11, color: colors.primary, flex: 1, fontWeight: '600' }
  });

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Pressable style={s.backBtn} onPress={() => navigate(-1)}>
          <ArrowLeft size={22} color={colors.headerFg} />
        </Pressable>
        <View style={s.headerTitleWrap}>
          <Text style={s.headerTitle}>Check-in EPP / Seguridad</Text>
        </View>
        <ShieldCheck size={24} color={colors.primary} />
      </View>

      <ScrollView style={s.scroll}>
        <TextInput 
            placeholder="Buscar operador para inspección..."
            value={search}
            onChangeText={setSearch}
            style={s.searchBox}
        />

        <View style={s.footerInfo}>
             <Info size={16} color={colors.primary} />
             <Text style={s.footerInfoText}>
                 UACJ Standard: El uso de EPP es obligatorio para áreas de Estampado de Aluminio y Soldadura.
             </Text>
        </View>

        <View style={{ height: 20 }} />

        {filtered.map(emp => (
            <View key={emp.id} style={s.empCard}>
                <Text style={s.empName}>{emp.nombre}</Text>
                <View style={s.eppGrid}>
                    {EPP_ITEMS.map(item => {
                        const isChecked = (checks[emp.id] || []).includes(item);
                        return (
                            <Pressable 
                                key={item} 
                                style={s.eppRow} 
                                onPress={() => toggleCheck(emp.id, item)}
                            >
                                {isChecked ? <CheckSquare size={18} color="#10B981" /> : <Square size={18} color={colors.border} />}
                                <Text style={[s.eppText, isChecked && s.checkedText]}>{item}</Text>
                            </Pressable>
                        );
                    })}
                </View>
            </View>
        ))}
      </ScrollView>
    </View>
  );
}
