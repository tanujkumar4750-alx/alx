import React, { useState, useMemo } from "react";
import {
  LayoutGrid,
  Users,
  CalendarCheck,
  GraduationCap,
  CalendarDays,
  Wallet,
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";

/* ---------------------------------------------------------
   Trex Studio Institute — Class Management
   Palette: ledger navy + gold, warm paper background
   Signature element: the "register" — rows styled like a
   physical attendance/fee ledger, with rotated ink-stamp
   status marks instead of generic pills.
--------------------------------------------------------- */

const CLASSES = ["10", "11", "12"];
const SUBJECTS = ["Geography", "IT", "English", "Hindi", "History"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SLOTS = ["9:00", "9:50", "10:40", "11:40", "12:30", "1:20"];

const TEACHERS = {
  Geography: "Miss Shivani",
  IT: "Mr. Amit Singh",
  English: "Mrs. Aarohi Singhania",
  Hindi: "Miss Shivani",
  History: "Mr. Rajeev Kaul",
};

const FIRST_NAMES = [
  "Aarav", "Vivaan", "Aditi", "Diya", "Kabir", "Ishaan", "Ananya", "Riya",
  "Arjun", "Sara", "Rohan", "Meera", "Karan", "Priya", "Yash", "Tanya",
  "Dev", "Naina", "Aryan", "Kavya",
];
const LAST_NAMES = [
  "Sharma", "Verma", "Gupta", "Malhotra", "Kapoor", "Chauhan", "Bhatt",
  "Reddy", "Nair", "Joshi", "Mehta", "Rana", "Saxena", "Bedi",
];

function seedStudents() {
  let id = 1;
  const students = [];
  CLASSES.forEach((cls) => {
    const count = 8;
    for (let i = 0; i < count; i++) {
      const first = FIRST_NAMES[(id * 3 + i) % FIRST_NAMES.length];
      const last = LAST_NAMES[(id * 5 + i) % LAST_NAMES.length];
      students.push({
        id: id,
        roll: i + 1,
        name: `${first} ${last}`,
        cls,
        subjects: SUBJECTS,
      });
      id++;
    }
  });
  return students;
}

function seedTimetable() {
  const table = {};
  CLASSES.forEach((cls) => {
    table[cls] = {};
    DAYS.forEach((day, di) => {
      table[cls][day] = SLOTS.map((time, si) => ({
        time,
        subject: SUBJECTS[(di + si) % SUBJECTS.length],
      }));
    });
  });
  return table;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function initials(name) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

const STATUS_META = {
  present: { label: "P", word: "Present", color: "var(--teal)" },
  absent: { label: "A", word: "Absent", color: "var(--rust)" },
  late: { label: "L", word: "Late", color: "var(--amber)" },
};

export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [students, setStudents] = useState(seedStudents);
  const [attendance, setAttendance] = useState({}); // { "cls|date": {studentId: status} }
  const [grades, setGrades] = useState([]); // {id, studentId, subject, exam, marks, max}
  const [timetable, setTimetable] = useState(seedTimetable);
  const [fees, setFees] = useState(() => {
    const months = ["Jun", "Jul", "Aug"];
    const list = [];
    let id = 1;
    seedStudents().forEach((s) => {
      months.forEach((m) => {
        list.push({
          id: id++,
          studentId: s.id,
          month: m,
          amount: 3500,
          status: Math.random() > 0.3 ? "paid" : "due",
        });
      });
    });
    return list;
  });

  return (
    <div style={styles.app}>
      <FontImport />
      <Sidebar tab={tab} setTab={setTab} studentCount={students.length} />
      <main style={styles.main}>
        {tab === "dashboard" && (
          <Dashboard students={students} attendance={attendance} fees={fees} grades={grades} />
        )}
        {tab === "students" && <Students students={students} setStudents={setStudents} />}
        {tab === "attendance" && (
          <Attendance students={students} attendance={attendance} setAttendance={setAttendance} />
        )}
        {tab === "grades" && <Grades students={students} grades={grades} setGrades={setGrades} />}
        {tab === "timetable" && <Timetable timetable={timetable} setTimetable={setTimetable} />}
        {tab === "fees" && <Fees students={students} fees={fees} setFees={setFees} />}
      </main>
    </div>
  );
}

function FontImport() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap');
      * { box-sizing: border-box; }
      ::-webkit-scrollbar { width: 8px; height: 8px; }
      ::-webkit-scrollbar-thumb { background: #d8cfae; border-radius: 4px; }
      button { font-family: inherit; cursor: pointer; }
      input, select { font-family: inherit; }
    `}</style>
  );
}

/* ---------------- Layout ---------------- */

const styles = {
  app: {
    "--navy": "#0B1F3A",
    "--navy-light": "#173463",
    "--gold": "#C9A227",
    "--gold-soft": "#E8D9A0",
    "--paper": "#F7F4EC",
    "--paper-line": "#E3DAC3",
    "--ink": "#1C2333",
    "--ink-soft": "#6B7183",
    "--teal": "#2F6F62",
    "--rust": "#B3492B",
    "--amber": "#B8841F",
    display: "flex",
    minHeight: "600px",
    height: "100%",
    background: "var(--paper)",
    color: "var(--ink)",
    fontFamily: "'Inter', sans-serif",
    fontSize: "14px",
  },
  main: {
    flex: 1,
    padding: "32px 40px",
    overflowY: "auto",
    maxHeight: "900px",
  },
};

function Sidebar({ tab, setTab, studentCount }) {
  const items = [
    { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
    { id: "students", label: "Students", icon: Users },
    { id: "attendance", label: "Attendance", icon: CalendarCheck },
    { id: "grades", label: "Grades", icon: GraduationCap },
    { id: "timetable", label: "Timetable", icon: CalendarDays },
    { id: "fees", label: "Fees", icon: Wallet },
  ];
  return (
    <aside
      style={{
        width: 230,
        background: "var(--navy)",
        color: "#EFEAD9",
        padding: "28px 18px",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ padding: "0 8px 24px", borderBottom: "1px solid rgba(255,255,255,0.12)", marginBottom: 20 }}>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: "50%",
            background: "linear-gradient(145deg, var(--gold-soft), var(--gold))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "'Fraunces', serif",
            fontWeight: 600,
            color: "var(--navy)",
            fontSize: 17,
            marginBottom: 12,
          }}
        >
          TS
        </div>
        <div style={{ fontFamily: "'Fraunces', serif", fontSize: 19, lineHeight: 1.2, fontWeight: 600 }}>
          Trex Studio
        </div>
        <div style={{ fontSize: 11.5, letterSpacing: "0.06em", color: "var(--gold-soft)", textTransform: "uppercase", marginTop: 3 }}>
          Institute Register
        </div>
      </div>

      <nav style={{ display: "flex", flexDirection: "column", gap: 3, flex: 1 }}>
        {items.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 11,
              padding: "10px 12px",
              borderRadius: 8,
              border: "none",
              textAlign: "left",
              background: tab === id ? "rgba(201,162,39,0.16)" : "transparent",
              color: tab === id ? "var(--gold-soft)" : "#CFD3DE",
              fontWeight: tab === id ? 600 : 500,
              fontSize: 13.5,
              transition: "background 0.15s",
            }}
          >
            <Icon size={16} strokeWidth={2} />
            {label}
          </button>
        ))}
      </nav>

      <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.1)" }}>
        {studentCount} students enrolled
        <br />
        Classes 10 · 11 · 12
      </div>
    </aside>
  );
}

function SectionTitle({ eyebrow, title, action }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 22 }}>
      <div>
        <div style={{ fontSize: 11.5, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--gold)", fontWeight: 600, marginBottom: 4 }}>
          {eyebrow}
        </div>
        <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 27, fontWeight: 600, margin: 0, color: "var(--navy)" }}>
          {title}
        </h1>
      </div>
      {action}
    </div>
  );
}

function GoldButton({ children, onClick, style }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        background: "var(--navy)",
        color: "var(--gold-soft)",
        border: "none",
        padding: "9px 16px",
        borderRadius: 7,
        fontSize: 13,
        fontWeight: 600,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

/* ---------------- Dashboard ---------------- */

function Dashboard({ students, attendance, fees, grades }) {
  const dueCount = fees.filter((f) => f.status === "due").length;
  const collected = fees.filter((f) => f.status === "paid").reduce((s, f) => s + f.amount, 0);
  const attendanceKeys = Object.keys(attendance);
  let presentTotal = 0, markedTotal = 0;
  attendanceKeys.forEach((k) => {
    Object.values(attendance[k]).forEach((v) => {
      markedTotal++;
      if (v === "present") presentTotal++;
    });
  });
  const attendanceRate = markedTotal ? Math.round((presentTotal / markedTotal) * 100) : null;

  const stats = [
    { label: "Students enrolled", value: students.length },
    { label: "Attendance today", value: attendanceRate !== null ? `${attendanceRate}%` : "Not marked" },
    { label: "Fees collected", value: `₹${collected.toLocaleString("en-IN")}` },
    { label: "Fees pending", value: dueCount, alert: dueCount > 0 },
  ];

  return (
    <div>
      <SectionTitle eyebrow="Overview" title="Today at Trex Studio" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 32 }}>
        {stats.map((s) => (
          <div
            key={s.label}
            style={{
              background: "#fff",
              border: "1px solid var(--paper-line)",
              borderRadius: 10,
              padding: "18px 18px",
              borderLeft: `3px solid ${s.alert ? "var(--rust)" : "var(--navy)"}`,
            }}
          >
            <div style={{ fontSize: 11.5, color: "var(--ink-soft)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 8 }}>
              {s.label}
            </div>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 24, fontWeight: 500, color: s.alert ? "var(--rust)" : "var(--navy)" }}>
              {s.value}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <RegisterCard title="Classes" rows={CLASSES.map((c) => ({
          left: `Class ${c}`,
          right: `${students.filter((s) => s.cls === c).length} students`,
        }))} />
        <RegisterCard title="Subjects & faculty" rows={SUBJECTS.map((sub) => ({
          left: sub,
          right: TEACHERS[sub],
        }))} />
      </div>
    </div>
  );
}

function RegisterCard({ title, rows }) {
  return (
    <div style={{ background: "#fff", border: "1px solid var(--paper-line)", borderRadius: 10, overflow: "hidden" }}>
      <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--paper-line)", fontFamily: "'Fraunces', serif", fontWeight: 600, fontSize: 15, color: "var(--navy)" }}>
        {title}
      </div>
      {rows.map((r, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "11px 18px",
            borderBottom: i < rows.length - 1 ? "1px dashed var(--paper-line)" : "none",
            fontSize: 13.5,
          }}
        >
          <span>{r.left}</span>
          <span style={{ color: "var(--ink-soft)", fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5 }}>{r.right}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Students ---------------- */

function Students({ students, setStudents }) {
  const [filterCls, setFilterCls] = useState("all");
  const [query, setQuery] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", cls: "10", roll: "" });

  const filtered = students.filter(
    (s) =>
      (filterCls === "all" || s.cls === filterCls) &&
      s.name.toLowerCase().includes(query.toLowerCase())
  );

  function addStudent() {
    if (!form.name.trim()) return;
    const nextId = Math.max(0, ...students.map((s) => s.id)) + 1;
    setStudents([
      ...students,
      { id: nextId, name: form.name.trim(), cls: form.cls, roll: Number(form.roll) || students.length + 1, subjects: SUBJECTS },
    ]);
    setForm({ name: "", cls: "10", roll: "" });
    setShowAdd(false);
  }

  function removeStudent(id) {
    setStudents(students.filter((s) => s.id !== id));
  }

  return (
    <div>
      <SectionTitle
        eyebrow="Roster"
        title="Students"
        action={<GoldButton onClick={() => setShowAdd(true)}><Plus size={15} /> Add student</GoldButton>}
      />

      <div style={{ display: "flex", gap: 10, marginBottom: 18 }}>
        <div style={{ position: "relative", flex: 1, maxWidth: 280 }}>
          <Search size={14} style={{ position: "absolute", left: 11, top: 10, color: "var(--ink-soft)" }} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name..."
            style={{ width: "100%", padding: "8px 10px 8px 32px", borderRadius: 7, border: "1px solid var(--paper-line)", fontSize: 13 }}
          />
        </div>
        <select value={filterCls} onChange={(e) => setFilterCls(e.target.value)} style={selectStyle}>
          <option value="all">All classes</option>
          {CLASSES.map((c) => <option key={c} value={c}>Class {c}</option>)}
        </select>
      </div>

      <div style={{ background: "#fff", border: "1px solid var(--paper-line)", borderRadius: 10, overflow: "hidden" }}>
        <div style={{ ...regRow, fontWeight: 600, color: "var(--ink-soft)", fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.04em" }}>
          <span style={{ width: 40 }}>Roll</span>
          <span style={{ flex: 1 }}>Name</span>
          <span style={{ width: 80 }}>Class</span>
          <span style={{ width: 40 }}></span>
        </div>
        {filtered.map((s) => (
          <div key={s.id} style={regRow}>
            <span style={{ width: 40, fontFamily: "'IBM Plex Mono', monospace", color: "var(--ink-soft)" }}>{s.roll}</span>
            <span style={{ flex: 1, display: "flex", alignItems: "center", gap: 10 }}>
              <span style={avatarStyle}>{initials(s.name)}</span>
              {s.name}
            </span>
            <span style={{ width: 80, color: "var(--ink-soft)" }}>Class {s.cls}</span>
            <button onClick={() => removeStudent(s.id)} style={{ width: 40, border: "none", background: "none", color: "var(--rust)" }}>
              <X size={15} />
            </button>
          </div>
        ))}
        {filtered.length === 0 && <div style={{ padding: 24, textAlign: "center", color: "var(--ink-soft)" }}>No students match.</div>}
      </div>

      {showAdd && (
        <Modal onClose={() => setShowAdd(false)} title="Add student">
          <FieldLabel>Full name</FieldLabel>
          <input style={inputStyle} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Riya Kapoor" />
          <FieldLabel>Class</FieldLabel>
          <select style={selectStyle} value={form.cls} onChange={(e) => setForm({ ...form, cls: e.target.value })}>
            {CLASSES.map((c) => <option key={c} value={c}>Class {c}</option>)}
          </select>
          <FieldLabel>Roll number</FieldLabel>
          <input style={inputStyle} value={form.roll} onChange={(e) => setForm({ ...form, roll: e.target.value })} placeholder="e.g. 12" />
          <GoldButton onClick={addStudent} style={{ marginTop: 14, width: "100%", justifyContent: "center" }}>Save student</GoldButton>
        </Modal>
      )}
    </div>
  );
}

const regRow = {
  display: "flex",
  alignItems: "center",
  padding: "11px 18px",
  borderBottom: "1px dashed var(--paper-line)",
  fontSize: 13.5,
};

const avatarStyle = {
  width: 26,
  height: 26,
  borderRadius: "50%",
  background: "var(--navy)",
  color: "var(--gold-soft)",
  fontSize: 10.5,
  fontWeight: 700,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
};

const selectStyle = {
  padding: "8px 10px",
  borderRadius: 7,
  border: "1px solid var(--paper-line)",
  fontSize: 13,
  background: "#fff",
};

const inputStyle = {
  width: "100%",
  padding: "9px 11px",
  borderRadius: 7,
  border: "1px solid var(--paper-line)",
  fontSize: 13.5,
  marginBottom: 4,
};

function FieldLabel({ children }) {
  return <div style={{ fontSize: 12, color: "var(--ink-soft)", margin: "12px 0 6px", fontWeight: 600 }}>{children}</div>;
}

function Modal({ title, onClose, children }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(11,31,58,0.35)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 50,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ background: "#fff", borderRadius: 12, padding: 24, width: 340, boxShadow: "0 20px 50px rgba(0,0,0,0.2)" }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <h3 style={{ fontFamily: "'Fraunces', serif", margin: 0, fontSize: 18, color: "var(--navy)" }}>{title}</h3>
          <button onClick={onClose} style={{ border: "none", background: "none", color: "var(--ink-soft)" }}><X size={17} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------------- Attendance ---------------- */

function Attendance({ students, attendance, setAttendance }) {
  const [cls, setCls] = useState("10");
  const [date, setDate] = useState(todayISO());
  const key = `${cls}|${date}`;
  const roster = students.filter((s) => s.cls === cls);
  const dayRecord = attendance[key] || {};

  function setStatus(studentId, status) {
    setAttendance({
      ...attendance,
      [key]: { ...dayRecord, [studentId]: dayRecord[studentId] === status ? undefined : status },
    });
  }

  function markAll(status) {
    const record = {};
    roster.forEach((s) => (record[s.id] = status));
    setAttendance({ ...attendance, [key]: record });
  }

  const present = Object.values(dayRecord).filter((v) => v === "present").length;

  return (
    <div>
      <SectionTitle eyebrow="Register" title="Attendance" />

      <div style={{ display: "flex", gap: 10, marginBottom: 18, alignItems: "center" }}>
        <select style={selectStyle} value={cls} onChange={(e) => setCls(e.target.value)}>
          {CLASSES.map((c) => <option key={c} value={c}>Class {c}</option>)}
        </select>
        <input type="date" style={selectStyle} value={date} onChange={(e) => setDate(e.target.value)} />
        <div style={{ flex: 1 }} />
        <button style={ghostBtn} onClick={() => markAll("present")}>Mark all present</button>
        <button style={ghostBtn} onClick={() => markAll("absent")}>Mark all absent</button>
        <div style={{ fontSize: 12.5, color: "var(--ink-soft)", fontFamily: "'IBM Plex Mono', monospace" }}>
          {present}/{roster.length} present
        </div>
      </div>

      <div style={{ background: "#fff", border: "1px solid var(--paper-line)", borderRadius: 10, overflow: "hidden" }}>
        <div style={{ ...regRow, fontWeight: 600, color: "var(--ink-soft)", fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.04em" }}>
          <span style={{ width: 40 }}>Roll</span>
          <span style={{ flex: 1 }}>Name</span>
          <span style={{ width: 220 }}>Mark</span>
        </div>
        {roster.map((s) => {
          const status = dayRecord[s.id];
          return (
            <div key={s.id} style={regRow}>
              <span style={{ width: 40, fontFamily: "'IBM Plex Mono', monospace", color: "var(--ink-soft)" }}>{s.roll}</span>
              <span style={{ flex: 1, display: "flex", alignItems: "center", gap: 10 }}>
                <span style={avatarStyle}>{initials(s.name)}</span>
                {s.name}
              </span>
              <span style={{ width: 220, display: "flex", gap: 8 }}>
                {Object.entries(STATUS_META).map(([key2, meta]) => (
                  <button
                    key={key2}
                    onClick={() => setStatus(s.id, key2)}
                    title={meta.word}
                    style={{
                      width: 34,
                      height: 30,
                      borderRadius: 6,
                      border: `1.5px solid ${status === key2 ? meta.color : "var(--paper-line)"}`,
                      background: status === key2 ? meta.color : "#fff",
                      color: status === key2 ? "#fff" : meta.color,
                      fontWeight: 700,
                      fontSize: 12.5,
                      fontFamily: "'IBM Plex Mono', monospace",
                      transform: status === key2 ? "rotate(-4deg)" : "none",
                      transition: "all 0.1s",
                    }}
                  >
                    {meta.label}
                  </button>
                ))}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const ghostBtn = {
  border: "1px solid var(--paper-line)",
  background: "#fff",
  padding: "7px 12px",
  borderRadius: 7,
  fontSize: 12.5,
  color: "var(--navy)",
  fontWeight: 600,
};

/* ---------------- Grades ---------------- */

function Grades({ students, grades, setGrades }) {
  const [cls, setCls] = useState("10");
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [exam, setExam] = useState("Term 1");
  const roster = students.filter((s) => s.cls === cls);

  function setMarks(studentId, marks) {
    const existingIdx = grades.findIndex(
      (g) => g.studentId === studentId && g.subject === subject && g.exam === exam
    );
    const value = marks === "" ? null : Math.max(0, Math.min(100, Number(marks)));
    if (existingIdx >= 0) {
      const copy = [...grades];
      if (value === null) copy.splice(existingIdx, 1);
      else copy[existingIdx] = { ...copy[existingIdx], marks: value };
      setGrades(copy);
    } else if (value !== null) {
      setGrades([...grades, { id: Date.now() + studentId, studentId, subject, exam, marks: value, max: 100 }]);
    }
  }

  function gradeLetter(m) {
    if (m >= 90) return "A1";
    if (m >= 80) return "A2";
    if (m >= 70) return "B1";
    if (m >= 60) return "B2";
    if (m >= 50) return "C1";
    if (m >= 33) return "C2";
    return "D";
  }

  const classAvg = useMemo(() => {
    const marksList = roster
      .map((s) => grades.find((g) => g.studentId === s.id && g.subject === subject && g.exam === exam)?.marks)
      .filter((m) => m !== undefined);
    if (!marksList.length) return null;
    return (marksList.reduce((a, b) => a + b, 0) / marksList.length).toFixed(1);
  }, [grades, roster, subject, exam]);

  return (
    <div>
      <SectionTitle eyebrow="Marks book" title="Grades" />
      <div style={{ display: "flex", gap: 10, marginBottom: 18, alignItems: "center" }}>
        <select style={selectStyle} value={cls} onChange={(e) => setCls(e.target.value)}>
          {CLASSES.map((c) => <option key={c} value={c}>Class {c}</option>)}
        </select>
        <select style={selectStyle} value={subject} onChange={(e) => setSubject(e.target.value)}>
          {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select style={selectStyle} value={exam} onChange={(e) => setExam(e.target.value)}>
          {["Term 1", "Term 2", "Final"].map((e) => <option key={e} value={e}>{e}</option>)}
        </select>
        <div style={{ flex: 1 }} />
        {classAvg && (
          <div style={{ fontSize: 12.5, color: "var(--ink-soft)", fontFamily: "'IBM Plex Mono', monospace" }}>
            Class average: {classAvg}
          </div>
        )}
      </div>

      <div style={{ background: "#fff", border: "1px solid var(--paper-line)", borderRadius: 10, overflow: "hidden" }}>
        <div style={{ ...regRow, fontWeight: 600, color: "var(--ink-soft)", fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.04em" }}>
          <span style={{ width: 40 }}>Roll</span>
          <span style={{ flex: 1 }}>Name</span>
          <span style={{ width: 100 }}>Marks /100</span>
          <span style={{ width: 60 }}>Grade</span>
        </div>
        {roster.map((s) => {
          const rec = grades.find((g) => g.studentId === s.id && g.subject === subject && g.exam === exam);
          return (
            <div key={s.id} style={regRow}>
              <span style={{ width: 40, fontFamily: "'IBM Plex Mono', monospace", color: "var(--ink-soft)" }}>{s.roll}</span>
              <span style={{ flex: 1, display: "flex", alignItems: "center", gap: 10 }}>
                <span style={avatarStyle}>{initials(s.name)}</span>
                {s.name}
              </span>
              <span style={{ width: 100 }}>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={rec?.marks ?? ""}
                  onChange={(e) => setMarks(s.id, e.target.value)}
                  style={{ width: 60, padding: "5px 7px", borderRadius: 6, border: "1px solid var(--paper-line)", fontFamily: "'IBM Plex Mono', monospace" }}
                />
              </span>
              <span style={{ width: 60, fontFamily: "'IBM Plex Mono', monospace", fontWeight: 700, color: rec ? "var(--navy)" : "var(--ink-soft)" }}>
                {rec ? gradeLetter(rec.marks) : "—"}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- Timetable ---------------- */

function Timetable({ timetable, setTimetable }) {
  const [cls, setCls] = useState("10");

  function updateSlot(day, idx, subject) {
    const copy = { ...timetable, [cls]: { ...timetable[cls], [day]: [...timetable[cls][day]] } };
    copy[cls][day][idx] = { ...copy[cls][day][idx], subject };
    setTimetable(copy);
  }

  return (
    <div>
      <SectionTitle eyebrow="Weekly schedule" title="Timetable" />
      <div style={{ marginBottom: 18 }}>
        <select style={selectStyle} value={cls} onChange={(e) => setCls(e.target.value)}>
          {CLASSES.map((c) => <option key={c} value={c}>Class {c}</option>)}
        </select>
      </div>

      <div style={{ background: "#fff", border: "1px solid var(--paper-line)", borderRadius: 10, overflow: "auto" }}>
        <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 12.5 }}>
          <thead>
            <tr>
              <th style={ttHeadCell}>Time</th>
              {DAYS.map((d) => <th key={d} style={ttHeadCell}>{d}</th>)}
            </tr>
          </thead>
          <tbody>
            {SLOTS.map((slot, idx) => (
              <tr key={slot}>
                <td style={{ ...ttCell, fontFamily: "'IBM Plex Mono', monospace", color: "var(--ink-soft)", background: "#FBF9F3" }}>{slot}</td>
                {DAYS.map((day) => (
                  <td key={day} style={ttCell}>
                    <select
                      value={timetable[cls][day][idx].subject}
                      onChange={(e) => updateSlot(day, idx, e.target.value)}
                      style={{ border: "none", background: "transparent", width: "100%", fontSize: 12.5, color: "var(--navy)", fontWeight: 500 }}
                    >
                      {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <div style={{ fontSize: 10.5, color: "var(--ink-soft)" }}>{TEACHERS[timetable[cls][day][idx].subject]}</div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const ttHeadCell = {
  padding: "10px 14px",
  textAlign: "left",
  borderBottom: "1px solid var(--paper-line)",
  color: "var(--ink-soft)",
  textTransform: "uppercase",
  fontSize: 11,
  letterSpacing: "0.04em",
};

const ttCell = {
  padding: "9px 14px",
  borderBottom: "1px dashed var(--paper-line)",
  borderRight: "1px dashed var(--paper-line)",
  minWidth: 110,
};

/* ---------------- Fees ---------------- */

function Fees({ students, fees, setFees }) {
  const [cls, setCls] = useState("all");
  const roster = students.filter((s) => cls === "all" || s.cls === cls);
  const rosterIds = new Set(roster.map((s) => s.id));
  const visibleFees = fees.filter((f) => rosterIds.has(f.studentId));

  function toggleStatus(feeId) {
    setFees(fees.map((f) => (f.id === feeId ? { ...f, status: f.status === "paid" ? "due" : "paid" } : f)));
  }

  const totalDue = visibleFees.filter((f) => f.status === "due").reduce((s, f) => s + f.amount, 0);
  const totalPaid = visibleFees.filter((f) => f.status === "paid").reduce((s, f) => s + f.amount, 0);

  return (
    <div>
      <SectionTitle eyebrow="Ledger" title="Fees" />
      <div style={{ display: "flex", gap: 10, marginBottom: 18, alignItems: "center" }}>
        <select style={selectStyle} value={cls} onChange={(e) => setCls(e.target.value)}>
          <option value="all">All classes</option>
          {CLASSES.map((c) => <option key={c} value={c}>Class {c}</option>)}
        </select>
        <div style={{ flex: 1 }} />
        <div style={{ fontSize: 12.5, fontFamily: "'IBM Plex Mono', monospace", color: "var(--teal)" }}>Collected ₹{totalPaid.toLocaleString("en-IN")}</div>
        <div style={{ fontSize: 12.5, fontFamily: "'IBM Plex Mono', monospace", color: "var(--rust)" }}>Pending ₹{totalDue.toLocaleString("en-IN")}</div>
      </div>

      <div style={{ background: "#fff", border: "1px solid var(--paper-line)", borderRadius: 10, overflow: "hidden" }}>
        <div style={{ ...regRow, fontWeight: 600, color: "var(--ink-soft)", fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.04em" }}>
          <span style={{ flex: 1 }}>Name</span>
          <span style={{ width: 70 }}>Class</span>
          <span style={{ width: 70 }}>Month</span>
          <span style={{ width: 90 }}>Amount</span>
          <span style={{ width: 110 }}>Status</span>
        </div>
        {visibleFees.map((f) => {
          const s = students.find((st) => st.id === f.studentId);
          if (!s) return null;
          return (
            <div key={f.id} style={regRow}>
              <span style={{ flex: 1, display: "flex", alignItems: "center", gap: 10 }}>
                <span style={avatarStyle}>{initials(s.name)}</span>
                {s.name}
              </span>
              <span style={{ width: 70, color: "var(--ink-soft)" }}>Class {s.cls}</span>
              <span style={{ width: 70, color: "var(--ink-soft)" }}>{f.month}</span>
              <span style={{ width: 90, fontFamily: "'IBM Plex Mono', monospace" }}>₹{f.amount.toLocaleString("en-IN")}</span>
              <span style={{ width: 110 }}>
                <button
                  onClick={() => toggleStatus(f.id)}
                  style={{
                    border: `1.5px solid ${f.status === "paid" ? "var(--teal)" : "var(--rust)"}`,
                    background: f.status === "paid" ? "var(--teal)" : "#fff",
                    color: f.status === "paid" ? "#fff" : "var(--rust)",
                    borderRadius: 6,
                    padding: "5px 10px",
                    fontSize: 11.5,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.03em",
                    transform: f.status === "paid" ? "rotate(-3deg)" : "none",
                  }}
                >
                  {f.status === "paid" ? "Paid" : "Due"}
                </button>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}