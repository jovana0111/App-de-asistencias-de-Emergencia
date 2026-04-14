import { useState } from "react";
import { View, StyleSheet, Text, ScrollView, Pressable, TextInput } from "react-native";
import { useApp } from "../context/AppContext";
import { useColors } from "../hooks/useColors";
import { ArrowLeft, CheckCircle2, HeartPulse, XCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function HealthChecks() {
  const colors = useColors();
  const navigate = useNavigate();
  const { empleados, areas } = useApp();
  const [busqueda, setBusqueda] = useState("");
  const [estados, setEstados] = useState<Record<string, 'ok' | 'issue'>>({});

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
    backBtn: {
      padding: 8,
      marginLeft: -8,
      borderRadius: 20,
    },
    headerTitleWrap: { flex: 1 },
    headerTitle: {
      fontSize: 18,
      fontWeight: "700",
      color: colors.headerFg,
    },
    scroll: { flex: 1, padding: 16 },
    search: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 15,
      color: colors.foreground,
      marginBottom: 16,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      paddingBottom: 24,
      marginBottom: 12,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    empRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    empInfo: { flex: 1 },
    empName: { fontSize: 15, fontWeight: "600", color: colors.foreground },
    empArea: { fontSize: 12, color: colors.secondary, marginTop: 2 },
    actions: { flexDirection: "row", gap: 8 },
    actionBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.background,
      borderWidth: 1.5,
      borderColor: colors.border,
    },
    btnOkActive: { backgroundColor: "#10B981", borderColor: "#10B981" },
    btnIssueActive: { backgroundColor: "#EF4444", borderColor: "#EF4444" },
  });

  const filtrados = empleados.filter((e) =>
    e.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Pressable style={s.backBtn} onPress={() => navigate(-1)}>
          <ArrowLeft size={22} color={colors.headerFg} />
        </Pressable>
        <View style={s.headerTitleWrap}>
          <Text style={s.headerTitle}>Health Checks</Text>
        </View>
        <HeartPulse size={24} color="#EF4444" />
      </View>
      <ScrollView style={s.scroll} keyboardShouldPersistTaps="handled">
        <TextInput
          style={s.search}
          placeholder="Buscar empleado..."
          placeholderTextColor={colors.mutedForeground}
          value={busqueda}
          onChangeText={setBusqueda}
        />
        <View style={s.card}>
          {filtrados.map((emp) => {
            const area = areas.find((a) => a.id === emp.areaId)?.nombre || "Sin área";
            const status = estados[emp.id];
            return (
              <View key={emp.id} style={s.empRow}>
                <View style={s.empInfo}>
                  <Text style={s.empName}>{emp.nombre}</Text>
                  <Text style={s.empArea}>{area}</Text>
                </View>
                <View style={s.actions}>
                  <Pressable
                    style={[s.actionBtn, status === "ok" && s.btnOkActive]}
                    onPress={() => setEstados(prev => ({ ...prev, [emp.id]: "ok" }))}
                  >
                    <CheckCircle2 size={20} color={status === "ok" ? "#FFF" : "#10B981"} />
                  </Pressable>
                  <Pressable
                    style={[s.actionBtn, status === "issue" && s.btnIssueActive]}
                    onPress={() => setEstados(prev => ({ ...prev, [emp.id]: "issue" }))}
                  >
                    <XCircle size={20} color={status === "issue" ? "#FFF" : "#EF4444"} />
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
