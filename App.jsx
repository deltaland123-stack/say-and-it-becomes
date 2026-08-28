import { useState, useEffect, useRef } from "react";
import {
  Volume2,
  Flame,
  ArrowRight,
  RotateCcw,
  Loader2,
  Mic,
  Keyboard,
  Square,
  Pencil,
  BookOpen,
  ArrowLeft,
  Check,
  X,
  Play,
  Trash2,
  Download,
  CheckCircle2,
  Circle,
  Sparkles,
  Menu,
  Settings,
  LogOut,
  AlertCircle,
  User,
  Mail,
  Lock,
  Home,
  LogIn,
  UserPlus,
  GraduationCap,
  Shuffle,
  FileText,
  FileAudio,
} from "lucide-react";

const ACCENT = "#E8532A";
const INK = "#14181F";
const MUTED = "#8A8F98";

const SUPABASE_URL = "https://krtixudkoojbhypypjqv.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtydGl4dWRrb29qYmh5cHlwanF2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc4NzY4NDUsImV4cCI6MjEwMzQ1Mjg0NX0.3-Bx-JlBjuYDduSyBoXtUvVTfJEyGU1a4dRlOretEWA";

export default function SayAndItBecomes() {
  const [step, setStep] = useState("landing"); // landing | signup | signin | input | loading | declaration | gallery | setup | logout | lessons
  const [belief, setBelief] = useState("");
  const [declaration, setDeclaration] = useState("");
  const [error, setError] = useState("");
  const [streak, setStreak] = useState(0);
  const [saidToday, setSaidToday] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [inputMode, setInputMode] = useState("type");
  const [isListening, setIsListening] = useState(false);
  const [micSupported, setMicSupported] = useState(true);
  const [micError, setMicError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState("");
  const [gallery, setGallery] = useState([]);
  const [cameFrom, setCameFrom] = useState("landing");
  const [menuOpen, setMenuOpen] = useState(false);
  const textareaRef = useRef(null);
  const recognitionRef = useRef(null);

  // Gallery
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [isPlayingSequence, setIsPlayingSequence] = useState(false);
  const [currentPlayingId, setCurrentPlayingId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [galleryEditText, setGalleryEditText] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [shuffleOn, setShuffleOn] = useState(false);
  const [repeatCount, setRepeatCount] = useState(1);
  const [downloadNotice, setDownloadNotice] = useState("");

  // Setup / profile
  const [voicePref, setVoicePref] = useState("coach");
  const [reminderOn, setReminderOn] = useState(true);
  const [reminderTime, setReminderTime] = useState("08:00");
  const [profileName, setProfileName] = useState("");
  const [profileGender, setProfileGender] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [focusAreas, setFocusAreas] = useState(new Set());
  const [aboutText, setAboutText] = useState("");
  const [profileSaved, setProfileSaved] = useState(false);
  const [showPasswordFields, setShowPasswordFields] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwMessage, setPwMessage] = useState("");
  const [availableVoices, setAvailableVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState("");

  // Auth
  const [session, setSession] = useState(null); // { accessToken, refreshToken, userId, email }
  const [authLoading, setAuthLoading] = useState(false);
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");
  const [signupError, setSignupError] = useState("");
  const [signinEmail, setSigninEmail] = useState("");
  const [signinPassword, setSigninPassword] = useState("");
  const [signinError, setSigninError] = useState("");

  const FOCUS_OPTIONS = [
    "Confidence",
    "Career & Money",
    "Relationships",
    "Health & Body",
    "Purpose & Mindset",
  ];

  function sbAuthHeaders() {
    return { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json" };
  }
  function sbDataHeaders(sess) {
    return {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${sess.accessToken}`,
      "Content-Type": "application/json",
    };
  }

  useEffect(() => {
    function loadVoices() {
      const voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
      if (voices.length) setAvailableVoices(voices);
    }
    loadVoices();
    if (window.speechSynthesis) window.speechSynthesis.onvoiceschanged = loadVoices;
  }, []);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMicSupported(false);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) transcript += event.results[i][0].transcript;
      setBelief(transcript);
    };
    recognition.onerror = (event) => {
      setIsListening(false);
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setMicError("Microphone access is blocked for this page. Allow microphone access in your browser's site settings, then try again.");
      } else if (event.error === "no-speech") {
        setMicError("Didn't catch anything — tap the mic and try again.");
      } else if (event.error === "aborted") {
        // user-initiated stop
      } else {
        setMicError("The mic ran into a problem. You can type instead.");
      }
    };
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    return () => {
      try {
        recognition.stop();
      } catch (e) {}
    };
  }, []);

  function toggleListening() {
    if (!recognitionRef.current) {
      setMicError("Speech recognition isn't supported in this browser. Try typing instead.");
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }
    setMicError("");
    setBelief("");
    try {
      recognitionRef.current.start();
      setIsListening(true);
    } catch (e) {
      setMicError("Couldn't start the mic. Try again, or switch to Type.");
      setIsListening(false);
    }
  }

  // ---- Session bootstrap ----
  useEffect(() => {
    async function bootstrap() {
      try {
        const raw = localStorage.getItem("supabase-session");
        if (raw) {
          const sess = JSON.parse(raw);
          setSession(sess);
          await loadUserData(sess);
        }
      } catch (e) {
        // no saved session
      }
    }
    bootstrap();
  }, []);

  async function persistSession(newSession) {
    setSession(newSession);
    try {
      if (newSession) localStorage.setItem("supabase-session", JSON.stringify(newSession));
      else localStorage.removeItem("supabase-session");
    } catch (e) {
      console.error("Could not persist session", e);
    }
  }

  async function loadUserData(sess) {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${sess.userId}&select=*`, {
        headers: sbDataHeaders(sess),
      });
      const rows = await res.json();
      if (Array.isArray(rows) && rows[0]) {
        const p = rows[0];
        setProfileName(p.name || "");
        setProfileGender(p.gender || "");
        setFocusAreas(new Set(p.focus_areas || []));
        setAboutText(p.about || "");
        setSelectedVoiceURI(p.voice_uri || "");
        setReminderOn(p.reminder_on !== undefined && p.reminder_on !== null ? p.reminder_on : true);
        setReminderTime(p.reminder_time || "08:00");
      }
      setProfileEmail(sess.email || "");
    } catch (e) {
      console.error("Could not load profile", e);
    }

    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/affirmations?user_id=eq.${sess.userId}&order=created_at.desc`,
        { headers: sbDataHeaders(sess) }
      );
      const rows = await res.json();
      if (Array.isArray(rows)) {
        setGallery(
          rows.map((r) => ({ id: r.id, text: r.text, createdAt: r.created_at, playCount: r.play_count || 0 }))
        );
      }
    } catch (e) {
      console.error("Could not load gallery", e);
    }

    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/streaks?user_id=eq.${sess.userId}&select=*`, {
        headers: sbDataHeaders(sess),
      });
      const rows = await res.json();
      if (Array.isArray(rows) && rows[0]) {
        setStreak(rows[0].count || 0);
        const today = new Date().toDateString();
        setSaidToday(!!rows[0].last_date && new Date(rows[0].last_date).toDateString() === today);
      }
    } catch (e) {
      console.error("Could not load streak", e);
    }
  }

  // ---- Auth actions ----
  async function signUp() {
    setSignupError("");
    if (!signupEmail.trim() || !signupPassword || !signupConfirmPassword) {
      setSignupError("Fill in all fields.");
      return;
    }
    if (signupPassword.length < 6) {
      setSignupError("Password should be at least 6 characters.");
      return;
    }
    if (signupPassword !== signupConfirmPassword) {
      setSignupError("Passwords don't match.");
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
        method: "POST",
        headers: sbAuthHeaders(),
        body: JSON.stringify({ email: signupEmail.trim(), password: signupPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSignupError(data?.msg || data?.error_description || data?.message || "Couldn't create account.");
        setAuthLoading(false);
        return;
      }
      if (data.access_token) {
        const newSession = {
          accessToken: data.access_token,
          refreshToken: data.refresh_token,
          userId: data.user?.id,
          email: data.user?.email,
        };
        await persistSession(newSession);
        setProfileEmail(newSession.email || "");
        setStep("setup");
      } else {
        setSignupError("Account created — check your email to confirm, then sign in.");
        setStep("signin");
      }
    } catch (e) {
      setSignupError("Something went wrong creating your account.");
    }
    setAuthLoading(false);
  }

  async function signIn() {
    setSigninError("");
    if (!signinEmail.trim() || !signinPassword) {
      setSigninError("Enter both your email and password.");
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: sbAuthHeaders(),
        body: JSON.stringify({ email: signinEmail.trim(), password: signinPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSigninError(data?.error_description || data?.msg || "Incorrect email or password.");
        setAuthLoading(false);
        return;
      }
      const newSession = {
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        userId: data.user?.id,
        email: data.user?.email,
      };
      await persistSession(newSession);
      await loadUserData(newSession);
      setStep("input");
    } catch (e) {
      setSigninError("Something went wrong signing in.");
    }
    setAuthLoading(false);
  }

  async function performLogout() {
    await persistSession(null);
    setProfileName("");
    setProfileGender("");
    setProfileEmail("");
    setFocusAreas(new Set());
    setAboutText("");
    setGallery([]);
    setStreak(0);
    setSaidToday(false);
    setSelectedIds(new Set());
    setStep("landing");
  }

  async function saveStreakRemote(newCount, lastDate) {
    if (!session) return;
    try {
      await fetch(`${SUPABASE_URL}/rest/v1/streaks`, {
        method: "POST",
        headers: { ...sbDataHeaders(session), Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify([{ user_id: session.userId, count: newCount, last_date: lastDate }]),
      });
    } catch (e) {
      console.error("Could not save streak", e);
    }
  }

  async function handleSubmit() {
    if (!belief.trim()) return;
    setError("");
    setStep("loading");
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ belief: belief.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "generation failed");
      const text = data?.content?.find((b) => b.type === "text")?.text?.trim();
      if (!text) throw new Error("empty");
      setDeclaration(text.replace(/^["']|["']$/g, ""));
      setStep("declaration");
    } catch (e) {
      setError("Couldn't generate that one — try rephrasing your belief.");
      setStep("input");
    }
  }

  function speak(text, onEnd) {
    if (!("speechSynthesis" in window)) return;
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.92;
    utter.pitch = 1.0;
    if (selectedVoiceURI) {
      const match = availableVoices.find((v) => v.voiceURI === selectedVoiceURI);
      if (match) utter.voice = match;
    }
    utter.onend = () => onEnd && onEnd();
    window.speechSynthesis.speak(utter);
  }

  function playDeclaration() {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    setSpeaking(true);
    speak(declaration, () => setSpeaking(false));
  }

  async function markSaid() {
    if (saidToday) return;
    const newCount = streak + 1;
    setStreak(newCount);
    setSaidToday(true);
    await saveStreakRemote(newCount, new Date().toISOString().slice(0, 10));
  }

  async function resetStreak() {
    setStreak(0);
    setSaidToday(false);
    await saveStreakRemote(0, null);
  }

  function startEdit() {
    setEditText(declaration);
    setIsEditing(true);
  }
  function confirmEdit() {
    if (editText.trim()) setDeclaration(editText.trim());
    setIsEditing(false);
  }
  function cancelEdit() {
    setIsEditing(false);
    setEditText("");
  }

  async function saveToGallery(text) {
    if (!session) return null;
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/affirmations`, {
        method: "POST",
        headers: { ...sbDataHeaders(session), Prefer: "return=representation" },
        body: JSON.stringify([{ user_id: session.userId, text, play_count: 0 }]),
      });
      const rows = await res.json();
      const row = rows[0];
      const newItem = { id: row.id, text: row.text, createdAt: row.created_at, playCount: row.play_count || 0 };
      setGallery((g) => [newItem, ...g]);
      return newItem.id;
    } catch (e) {
      console.error("Could not save to gallery", e);
      return null;
    }
  }

  async function goToGallery() {
    await saveToGallery(declaration);
    setCameFrom("declaration");
    setStep("gallery");
  }

  function openGallery() {
    setMenuOpen(false);
    setCameFrom(step === "gallery" ? "input" : step);
    stopSequence();
    setStep("gallery");
  }
  function openSetup() {
    setMenuOpen(false);
    setCameFrom(step === "setup" ? "input" : step);
    setStep("setup");
  }
  function openLogout() {
    setMenuOpen(false);
    setCameFrom(step === "logout" ? "input" : step);
    setStep("logout");
  }
  function goHome() {
    setMenuOpen(false);
    setStep("landing");
  }
  function goToSignIn() {
    setSigninError("");
    setCameFrom("landing");
    setStep("signin");
  }
  function goToSignUp() {
    setSignupError("");
    setCameFrom("landing");
    setStep("signup");
  }
  function goToLessons() {
    setCameFrom("landing");
    setStep("lessons");
  }

  function backFromSubpage() {
    stopSequence();
    setSelectedIds(new Set());
    setEditingId(null);
    setStep(cameFrom);
  }

  function startOver() {
    setStep("input");
    setBelief("");
    setDeclaration("");
    setError("");
    setIsEditing(false);
    setMicError("");
  }

  function toggleFocusArea(area) {
    setFocusAreas((prev) => {
      const next = new Set(prev);
      if (next.has(area)) next.delete(area);
      else next.add(area);
      return next;
    });
  }

  async function saveProfile() {
    if (!session) return;
    try {
      await fetch(`${SUPABASE_URL}/rest/v1/profiles`, {
        method: "POST",
        headers: { ...sbDataHeaders(session), Prefer: "resolution=merge-duplicates,return=representation" },
        body: JSON.stringify([
          {
            id: session.userId,
            name: profileName,
            gender: profileGender,
            focus_areas: Array.from(focusAreas),
            about: aboutText,
            voice_uri: selectedVoiceURI,
            reminder_on: reminderOn,
            reminder_time: reminderTime,
          },
        ]),
      });
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2000);
    } catch (e) {
      console.error("Could not save profile", e);
    }
  }

  async function submitPasswordChange() {
    setPwMessage("");
    if (!newPw || !confirmPw) {
      setPwMessage("Enter and confirm your new password.");
      return;
    }
    if (newPw.length < 6) {
      setPwMessage("New password should be at least 6 characters.");
      return;
    }
    if (newPw !== confirmPw) {
      setPwMessage("New password and confirmation don't match.");
      return;
    }
    if (!session) {
      setPwMessage("Sign in to change your password.");
      return;
    }
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
        method: "PUT",
        headers: sbDataHeaders(session),
        body: JSON.stringify({ password: newPw }),
      });
      if (!res.ok) {
        const d = await res.json();
        setPwMessage(d?.msg || "Couldn't update password.");
        return;
      }
      setPwMessage("Password updated.");
      setCurrentPw("");
      setNewPw("");
      setConfirmPw("");
    } catch (e) {
      setPwMessage("Something went wrong updating your password.");
    }
  }

  // ---- Gallery helpers ----
  function toggleSelect(id) {
    if (editingId) return;
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  function orderedSelectedItems() {
    return gallery.filter((g) => selectedIds.has(g.id));
  }
  function stopSequence() {
    window.speechSynthesis.cancel();
    setIsPlayingSequence(false);
    setCurrentPlayingId(null);
  }

  async function playSelected() {
    const items = orderedSelectedItems();
    if (items.length === 0) return;
    if (isPlayingSequence) {
      stopSequence();
      return;
    }

    const updated = gallery.map((g) =>
      selectedIds.has(g.id) ? { ...g, playCount: (g.playCount || 0) + repeatCount } : g
    );
    setGallery(updated);
    if (session) {
      updated
        .filter((g) => selectedIds.has(g.id))
        .forEach((g) => {
          fetch(`${SUPABASE_URL}/rest/v1/affirmations?id=eq.${g.id}`, {
            method: "PATCH",
            headers: sbDataHeaders(session),
            body: JSON.stringify({ play_count: g.playCount }),
          }).catch(() => {});
        });
    }

    let base = [...items];
    if (shuffleOn) {
      for (let i = base.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [base[i], base[j]] = [base[j], base[i]];
      }
    }
    let queue = [];
    for (let r = 0; r < repeatCount; r++) queue = queue.concat(base);

    window.speechSynthesis.cancel();
    setIsPlayingSequence(true);
    let idx = 0;
    function playNext() {
      if (idx >= queue.length) {
        setIsPlayingSequence(false);
        setCurrentPlayingId(null);
        return;
      }
      const item = queue[idx];
      setCurrentPlayingId(item.id);
      const utter = new SpeechSynthesisUtterance(item.text);
      utter.rate = 0.92;
      utter.pitch = 1.0;
      if (selectedVoiceURI) {
        const match = availableVoices.find((v) => v.voiceURI === selectedVoiceURI);
        if (match) utter.voice = match;
      }
      utter.onend = () => {
        idx += 1;
        playNext();
      };
      window.speechSynthesis.speak(utter);
    }
    playNext();
  }

  function startEditItem(item) {
    stopSequence();
    setEditingId(item.id);
    setGalleryEditText(item.text);
  }
  async function saveEditItem() {
    if (!galleryEditText.trim()) return;
    if (session) {
      try {
        await fetch(`${SUPABASE_URL}/rest/v1/affirmations?id=eq.${editingId}`, {
          method: "PATCH",
          headers: sbDataHeaders(session),
          body: JSON.stringify({ text: galleryEditText.trim() }),
        });
      } catch (e) {
        console.error("Could not update affirmation", e);
      }
    }
    setGallery((g) => g.map((it) => (it.id === editingId ? { ...it, text: galleryEditText.trim() } : it)));
    setEditingId(null);
    setGalleryEditText("");
  }
  function cancelEditItem() {
    setEditingId(null);
    setGalleryEditText("");
  }

  async function deleteSelected() {
    const ids = Array.from(selectedIds);
    if (session && ids.length) {
      try {
        await fetch(`${SUPABASE_URL}/rest/v1/affirmations?id=in.(${ids.join(",")})`, {
          method: "DELETE",
          headers: sbDataHeaders(session),
        });
      } catch (e) {
        console.error("Could not delete affirmations", e);
      }
    }
    setGallery((g) => g.filter((it) => !selectedIds.has(it.id)));
    setSelectedIds(new Set());
    setConfirmDelete(false);
  }

  function downloadSelectedText() {
    const items = orderedSelectedItems();
    if (items.length === 0) return;
    const content = items
      .map((it, i) => `${i + 1}. ${new Date(it.createdAt).toLocaleDateString()}\n${it.text}`)
      .join("\n\n");
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = items.length === 1 ? "affirmation.txt" : "affirmations.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function downloadSelectedMp3() {
    const items = orderedSelectedItems();
    if (items.length === 0) return;
    setDownloadNotice(
      "MP3 download needs ElevenLabs, which isn't connected in this preview. In the full app, this button will save real audio files."
    );
    setTimeout(() => setDownloadNotice(""), 4000);
  }

  function dateLabel(iso) {
    const d = new Date(iso);
    const today = new Date();
    const yest = new Date();
    yest.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return "Today";
    if (d.toDateString() === yest.toDateString()) return "Yesterday";
    return d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: d.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
    });
  }
  function dateTimeLabel(iso) {
    const d = new Date(iso);
    const datePart = d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    const timePart = d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
    return `${datePart} · ${timePart}`;
  }
  function groupedGallery() {
    const groups = [];
    gallery.forEach((item) => {
      const label = dateLabel(item.createdAt);
      let group = groups.find((g) => g.label === label);
      if (!group) {
        group = { label, items: [] };
        groups.push(group);
      }
      group.items.push(item);
    });
    return groups;
  }

  const selectedCount = selectedIds.size;
  const firstName = profileName.trim().split(" ")[0] || "";

  return (
    <div
      style={{ backgroundColor: "#FFFFFF", minHeight: "100%", color: INK }}
      className="w-full min-h-screen flex flex-col items-center px-6 py-10 font-sans"
      onClick={() => menuOpen && setMenuOpen(false)}
    >
      {/* Header */}
      <div className="w-full max-w-md flex items-center justify-between mb-10 relative">
        <div>
          <p className="text-xs font-semibold tracking-widest uppercase" style={{ color: ACCENT }}>
            Say &amp; It Becomes
          </p>
          {firstName && (
            <p className="text-sm font-semibold mt-0.5" style={{ color: INK }}>
              Hi, {firstName}
            </p>
          )}
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Flame size={18} style={{ color: streak > 0 ? ACCENT : "#D8D8D8" }} fill={streak > 0 ? ACCENT : "none"} />
            <span className="text-sm font-semibold" style={{ color: INK }}>
              {streak}
            </span>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((o) => !o);
            }}
            aria-label="Menu"
            className="p-1"
          >
            <Menu size={22} style={{ color: INK }} />
          </button>
        </div>

        {menuOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute right-0 top-9 w-48 rounded-2xl py-2 z-20"
            style={{ backgroundColor: "#FFFFFF", boxShadow: "0 8px 24px rgba(0,0,0,0.12)", border: "1px solid #F0F0F0" }}
          >
            <button
              onClick={goHome}
              className="w-full text-left px-4 py-2.5 text-sm font-medium flex items-center gap-2.5"
              style={{ color: INK }}
            >
              <Home size={16} style={{ color: MUTED }} />
              Home
            </button>
            <button
              onClick={openGallery}
              className="w-full text-left px-4 py-2.5 text-sm font-medium flex items-center gap-2.5"
              style={{ color: INK }}
            >
              <BookOpen size={16} style={{ color: MUTED }} />
              Gallery
            </button>
            <button
              onClick={openSetup}
              className="w-full text-left px-4 py-2.5 text-sm font-medium flex items-center gap-2.5"
              style={{ color: INK }}
            >
              <Settings size={16} style={{ color: MUTED }} />
              Setup
            </button>
            <button
              onClick={() => {
                setMenuOpen(false);
                setCameFrom(step === "lessons" ? "input" : step);
                setStep("lessons");
              }}
              className="w-full text-left px-4 py-2.5 text-sm font-medium flex items-center gap-2.5"
              style={{ color: INK }}
            >
              <GraduationCap size={16} style={{ color: MUTED }} />
              Free Lessons
            </button>
            <button
              onClick={openLogout}
              className="w-full text-left px-4 py-2.5 text-sm font-medium flex items-center gap-2.5"
              style={{ color: "#D64545" }}
            >
              <LogOut size={16} style={{ color: "#D64545" }} />
              Logout
            </button>
          </div>
        )}
      </div>

      {/* LANDING */}
      {step === "landing" && (
        <div className="w-full max-w-md flex-1 flex flex-col justify-center items-center text-center">
          <style>{`@import url('https://fonts.googleapis.com/css2?family=Alex+Brush&display=swap');`}</style>
          <h1
            className="text-5xl leading-tight mb-4"
            style={{ color: ACCENT, fontFamily: "'Alex Brush', cursive", fontWeight: 400 }}
          >
            Welcome to<br />
            Say &amp; It Becomes
          </h1>
          <p className="text-sm mb-6 max-w-xs" style={{ color: MUTED }}>
            Speak it, and let it become. Turn your thoughts into powerful, spoken affirmations.
          </p>

          <button onClick={goToLessons} className="text-sm font-semibold underline mb-10" style={{ color: INK }}>
            Free Lessons
          </button>

          <div className="flex flex-col gap-3 w-full">
            <button
              onClick={goToSignIn}
              className="w-full rounded-2xl py-4 flex items-center justify-center gap-2 font-semibold text-base"
              style={{ backgroundColor: "#F7F7F7", color: INK }}
            >
              <LogIn size={18} />
              Sign In
            </button>
            <button
              onClick={goToSignUp}
              className="w-full rounded-2xl py-4 flex items-center justify-center gap-2 font-semibold text-base"
              style={{ backgroundColor: ACCENT, color: "#FFFFFF" }}
            >
              <UserPlus size={18} />
              Sign Up
            </button>
          </div>
        </div>
      )}

      {/* SIGN UP (create account) */}
      {step === "signup" && (
        <div className="w-full max-w-md flex-1 flex flex-col justify-center">
          <button onClick={backFromSubpage} className="flex items-center gap-1.5 mb-8 text-sm font-semibold" style={{ color: MUTED }}>
            <ArrowLeft size={16} />
            Back
          </button>
          <h1 className="text-3xl leading-tight font-semibold mb-2" style={{ color: INK, fontFamily: "Georgia, 'Times New Roman', serif" }}>
            Create your account
          </h1>
          <p className="text-sm mb-6" style={{ color: MUTED }}>
            Just needs an email and password — you'll fill in the rest next.
          </p>
          <div className="flex flex-col gap-3">
            <div>
              <label className="text-sm font-semibold mb-2 flex items-center gap-1.5" style={{ color: INK }}>
                <Mail size={14} style={{ color: MUTED }} />
                Email
              </label>
              <input
                type="email"
                value={signupEmail}
                onChange={(e) => setSignupEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-2xl p-3.5 text-base outline-none border-2"
                style={{ borderColor: "#EAEAEA", color: INK }}
              />
            </div>
            <div>
              <label className="text-sm font-semibold mb-2 flex items-center gap-1.5" style={{ color: INK }}>
                <Lock size={14} style={{ color: MUTED }} />
                Password
              </label>
              <input
                type="password"
                value={signupPassword}
                onChange={(e) => setSignupPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-2xl p-3.5 text-base outline-none border-2"
                style={{ borderColor: "#EAEAEA", color: INK }}
              />
            </div>
            <div>
              <label className="text-sm font-semibold mb-2 flex items-center gap-1.5" style={{ color: INK }}>
                <Lock size={14} style={{ color: MUTED }} />
                Confirm password
              </label>
              <input
                type="password"
                value={signupConfirmPassword}
                onChange={(e) => setSignupConfirmPassword(e.target.value)}
                placeholder="Type it again"
                className="w-full rounded-2xl p-3.5 text-base outline-none border-2"
                style={{ borderColor: "#EAEAEA", color: INK }}
              />
            </div>
            {signupError && (
              <p className="text-sm" style={{ color: "#D64545" }}>
                {signupError}
              </p>
            )}
            <button
              onClick={signUp}
              disabled={authLoading}
              className="w-full rounded-2xl py-4 flex items-center justify-center gap-2 font-semibold text-base mt-2 disabled:opacity-60"
              style={{ backgroundColor: ACCENT, color: "#FFFFFF" }}
            >
              {authLoading ? <Loader2 size={18} className="animate-spin" /> : <UserPlus size={18} />}
              {authLoading ? "Creating account..." : "Create Account"}
            </button>
          </div>
        </div>
      )}

      {/* SIGN IN */}
      {step === "signin" && (
        <div className="w-full max-w-md flex-1 flex flex-col justify-center">
          <button onClick={backFromSubpage} className="flex items-center gap-1.5 mb-8 text-sm font-semibold" style={{ color: MUTED }}>
            <ArrowLeft size={16} />
            Back
          </button>
          <h1 className="text-3xl leading-tight font-semibold mb-2" style={{ color: INK, fontFamily: "Georgia, 'Times New Roman', serif" }}>
            Sign in
          </h1>
          <p className="text-sm mb-6" style={{ color: MUTED }}>
            Welcome back — pick up your affirmation practice where you left off.
          </p>
          <div className="flex flex-col gap-3">
            <div>
              <label className="text-sm font-semibold mb-2 flex items-center gap-1.5" style={{ color: INK }}>
                <Mail size={14} style={{ color: MUTED }} />
                Email
              </label>
              <input
                type="email"
                value={signinEmail}
                onChange={(e) => setSigninEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-2xl p-3.5 text-base outline-none border-2"
                style={{ borderColor: "#EAEAEA", color: INK }}
              />
            </div>
            <div>
              <label className="text-sm font-semibold mb-2 flex items-center gap-1.5" style={{ color: INK }}>
                <Lock size={14} style={{ color: MUTED }} />
                Password
              </label>
              <input
                type="password"
                value={signinPassword}
                onChange={(e) => setSigninPassword(e.target.value)}
                placeholder="Your password"
                className="w-full rounded-2xl p-3.5 text-base outline-none border-2"
                style={{ borderColor: "#EAEAEA", color: INK }}
              />
            </div>
            {signinError && (
              <p className="text-sm" style={{ color: "#D64545" }}>
                {signinError}
              </p>
            )}
            <button
              onClick={signIn}
              disabled={authLoading}
              className="w-full rounded-2xl py-4 flex items-center justify-center gap-2 font-semibold text-base mt-2 disabled:opacity-60"
              style={{ backgroundColor: ACCENT, color: "#FFFFFF" }}
            >
              {authLoading ? <Loader2 size={18} className="animate-spin" /> : <LogIn size={18} />}
              {authLoading ? "Signing in..." : "Sign In"}
            </button>
          </div>
        </div>
      )}

      {/* LESSONS */}
      {step === "lessons" && (
        <div className="w-full max-w-md flex-1 flex flex-col">
          <button onClick={backFromSubpage} className="flex items-center gap-1.5 mb-6 text-sm font-semibold" style={{ color: MUTED }}>
            <ArrowLeft size={16} />
            Back
          </button>
          <p className="text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: ACCENT }}>
            Free Lesson
          </p>
          <h1 className="text-2xl leading-tight font-semibold mb-6" style={{ color: INK, fontFamily: "Georgia, 'Times New Roman', serif" }}>
            Fundamentals of Audio Affirmation
          </h1>
          <div className="flex flex-col gap-4 text-sm leading-relaxed" style={{ color: INK }}>
            <p>
              Reading a positive statement is passive. Speaking it out loud is active — it engages your voice, your
              hearing, and your attention at the same time, which is why spoken affirmations tend to stick where
              silently-read ones fade.
            </p>
            <p>
              The words matter less than the repetition and the tense. Present tense, first person, said
              consistently, works with how the mind treats language as instruction rather than description.
            </p>
            <div className="rounded-2xl p-4" style={{ backgroundColor: "#F7F7F7" }}>
              <p className="font-semibold mb-2" style={{ color: INK }}>
                Three things to keep in mind
              </p>
              <ul className="flex flex-col gap-2" style={{ color: MUTED }}>
                <li>• Say it out loud, not just in your head — the voice is the mechanism.</li>
                <li>• Present tense only. "I am," not "I will be."</li>
                <li>• Consistency beats intensity — daily and short outperforms occasional and long.</li>
              </ul>
            </div>
            <p>
              That's the whole method behind this app: turn what's on your mind into a short, present-tense line,
              and say it out loud, every day.
            </p>
          </div>
          <button
            onClick={goToSignUp}
            className="w-full rounded-2xl py-4 flex items-center justify-center gap-2 font-semibold text-base mt-8"
            style={{ backgroundColor: ACCENT, color: "#FFFFFF" }}
          >
            <UserPlus size={18} />
            Get Started
          </button>
        </div>
      )}

      {/* INPUT */}
      {step === "input" && (
        <div className="w-full max-w-md flex-1 flex flex-col justify-center">
          <h1 className="text-3xl leading-tight font-semibold mb-3" style={{ color: INK, fontFamily: "Georgia, 'Times New Roman', serif" }}>
            What's on your mind?
          </h1>
          <p className="text-sm mb-6" style={{ color: MUTED }}>
            A worry, a doubt, a goal — say it or type it. We'll turn it into a powerful affirmation.
          </p>

          <div className="flex rounded-full p-1 mb-5 w-fit" style={{ backgroundColor: "#F7F7F7" }}>
            <button
              onClick={() => {
                if (isListening) toggleListening();
                setMicError("");
                setInputMode("type");
              }}
              className="flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors"
              style={{
                backgroundColor: inputMode === "type" ? "#FFFFFF" : "transparent",
                color: inputMode === "type" ? INK : MUTED,
                boxShadow: inputMode === "type" ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
              }}
            >
              <Keyboard size={15} />
              Type
            </button>
            <button
              onClick={() => {
                setMicError("");
                setInputMode("mic");
              }}
              disabled={!micSupported}
              className="flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-40"
              style={{
                backgroundColor: inputMode === "mic" ? "#FFFFFF" : "transparent",
                color: inputMode === "mic" ? INK : MUTED,
                boxShadow: inputMode === "mic" ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
              }}
            >
              <Mic size={15} />
              Speak
            </button>
          </div>

          {inputMode === "type" ? (
            <textarea
              ref={textareaRef}
              value={belief}
              onChange={(e) => setBelief(e.target.value)}
              placeholder="I'm never going to be financially secure..."
              rows={4}
              className="w-full rounded-2xl p-4 text-base resize-none outline-none border-2 transition-colors"
              style={{ borderColor: belief ? ACCENT : "#EAEAEA", color: INK }}
            />
          ) : (
            <div className="w-full flex flex-col items-center">
              {!micSupported ? (
                <div className="w-full rounded-2xl p-4 mb-2 text-sm flex items-start gap-2" style={{ backgroundColor: "#FDF3ED", color: "#9A5230" }}>
                  <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                  This browser doesn't support speech recognition. Try Chrome or Edge, or switch to Type.
                </div>
              ) : (
                <>
                  <div
                    className="w-full rounded-2xl p-4 mb-4 text-base border-2 min-h-[104px]"
                    style={{ borderColor: isListening ? ACCENT : "#EAEAEA", color: belief ? INK : MUTED }}
                  >
                    {belief || "Tap the mic and say what's on your mind..."}
                  </div>
                  <button
                    onClick={toggleListening}
                    className="rounded-full w-16 h-16 flex items-center justify-center transition-transform"
                    style={{
                      backgroundColor: isListening ? "#FFFFFF" : ACCENT,
                      border: isListening ? `2px solid ${ACCENT}` : "none",
                      transform: isListening ? "scale(1.05)" : "scale(1)",
                    }}
                  >
                    {isListening ? <Square size={20} style={{ color: ACCENT }} fill={ACCENT} /> : <Mic size={22} color="#FFFFFF" />}
                  </button>
                  <p className="text-xs mt-2" style={{ color: MUTED }}>
                    {isListening ? "Listening — tap to stop" : "Tap to speak"}
                  </p>
                  {micError && (
                    <p className="text-xs mt-3 text-center px-2" style={{ color: "#D64545" }}>
                      {micError}
                    </p>
                  )}
                </>
              )}
            </div>
          )}

          {error && (
            <p className="text-sm mt-3" style={{ color: "#D64545" }}>
              {error}
            </p>
          )}
          <button
            onClick={handleSubmit}
            disabled={!belief.trim()}
            className="w-full mt-5 rounded-2xl py-4 flex items-center justify-center gap-2 font-semibold text-base transition-opacity disabled:opacity-30"
            style={{ backgroundColor: ACCENT, color: "#FFFFFF" }}
          >
            Turn it into an affirmation
            <ArrowRight size={18} />
          </button>
        </div>
      )}

      {/* LOADING */}
      {step === "loading" && (
        <div className="w-full max-w-md flex-1 flex flex-col items-center justify-center gap-4">
          <Loader2 size={28} className="animate-spin" style={{ color: ACCENT }} />
          <p className="text-sm" style={{ color: MUTED }}>
            Finding the words...
          </p>
        </div>
      )}

      {/* DECLARATION */}
      {step === "declaration" && (
        <div className="w-full max-w-md flex-1 flex flex-col">
          <p className="text-xs font-semibold tracking-widest uppercase mb-6" style={{ color: MUTED }}>
            Today's affirmation
          </p>
          <div className="flex-1 flex items-center py-4">
            {isEditing ? (
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                rows={5}
                autoFocus
                className="w-full text-xl leading-relaxed p-4 rounded-2xl border-2 outline-none resize-none"
                style={{ color: INK, fontFamily: "Georgia, 'Times New Roman', serif", fontStyle: "italic", borderColor: ACCENT }}
              />
            ) : (
              <p
                className="text-2xl leading-relaxed"
                style={{
                  color: INK,
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontStyle: "italic",
                  borderLeft: `3px solid ${ACCENT}`,
                  paddingLeft: "16px",
                }}
              >
                {declaration}
              </p>
            )}
          </div>

          {isEditing ? (
            <div className="flex gap-3 mb-3">
              <button onClick={cancelEdit} className="flex-1 rounded-2xl py-4 flex items-center justify-center gap-2 font-semibold text-base" style={{ backgroundColor: "#F7F7F7", color: INK }}>
                <X size={18} />
                Cancel
              </button>
              <button
                onClick={confirmEdit}
                disabled={!editText.trim()}
                className="flex-1 rounded-2xl py-4 flex items-center justify-center gap-2 font-semibold text-base disabled:opacity-30"
                style={{ backgroundColor: ACCENT, color: "#FFFFFF" }}
              >
                <Check size={18} />
                Save
              </button>
            </div>
          ) : (
            <>
              <button
                onClick={playDeclaration}
                className="w-full rounded-2xl py-4 flex items-center justify-center gap-2 font-semibold text-base mb-3"
                style={{ backgroundColor: speaking ? "#F5E4DD" : "#F7F7F7", color: INK }}
              >
                {speaking ? <Square size={16} style={{ color: ACCENT }} fill={ACCENT} /> : <Volume2 size={18} style={{ color: ACCENT }} />}
                {speaking ? "Pause" : "Hear it, then say it out loud"}
              </button>

              <div className="flex gap-3 mb-3">
                <button onClick={startEdit} className="flex-1 rounded-2xl py-4 flex items-center justify-center gap-2 font-semibold text-base" style={{ backgroundColor: "#F7F7F7", color: INK }}>
                  <Pencil size={16} />
                  Edit
                </button>
                <button onClick={goToGallery} className="flex-1 rounded-2xl py-4 flex items-center justify-center gap-2 font-semibold text-base" style={{ backgroundColor: "#F7F7F7", color: INK }}>
                  <BookOpen size={16} />
                  Save it to Gallery
                </button>
              </div>

              <button
                onClick={markSaid}
                disabled={saidToday}
                className="w-full rounded-2xl py-4 flex items-center justify-center gap-2 font-semibold text-base transition-opacity disabled:opacity-50 mb-3"
                style={{ backgroundColor: ACCENT, color: "#FFFFFF" }}
              >
                {saidToday ? `Streak — ${streak} day${streak === 1 ? "" : "s"}` : "I said it"}
              </button>

              <button onClick={startOver} className="w-full py-4 flex items-center justify-center gap-2 text-sm font-medium" style={{ color: MUTED }}>
                <RotateCcw size={14} />
                New affirmation
              </button>
            </>
          )}
        </div>
      )}

      {/* GALLERY */}
      {step === "gallery" && (
        <div className="w-full max-w-md flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <button onClick={backFromSubpage} className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: MUTED }}>
              <ArrowLeft size={16} />
              Back
            </button>
            <button
              onClick={startOver}
              className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold"
              style={{ backgroundColor: "#F7F7F7", color: INK }}
            >
              <Sparkles size={14} style={{ color: ACCENT }} />
              Affirmation page
            </button>
          </div>

          <h1 className="text-2xl font-semibold mb-1" style={{ color: INK, fontFamily: "Georgia, 'Times New Roman', serif" }}>
            Your gallery
          </h1>
          <p className="text-sm mb-4" style={{ color: MUTED }}>
            {gallery.length === 0 ? "Nothing archived yet." : "Tap one or more to select, then play, shuffle, download, or delete."}
          </p>

          {selectedCount > 0 && (
            <div className="w-full rounded-2xl p-3 mb-5 flex items-center gap-2 flex-wrap" style={{ backgroundColor: "#F7F7F7" }}>
              {confirmDelete ? (
                <div className="w-full flex items-center justify-between gap-2">
                  <span className="text-sm font-medium" style={{ color: INK }}>
                    Delete {selectedCount} affirmation{selectedCount === 1 ? "" : "s"}?
                  </span>
                  <div className="flex gap-2">
                    <button onClick={() => setConfirmDelete(false)} className="rounded-full px-3 py-1.5 text-sm font-semibold" style={{ backgroundColor: "#FFFFFF", color: INK }}>
                      Cancel
                    </button>
                    <button onClick={deleteSelected} className="rounded-full px-3 py-1.5 text-sm font-semibold" style={{ backgroundColor: "#D64545", color: "#FFFFFF" }}>
                      Delete
                    </button>
                  </div>
                </div>
              ) : (
                <div className="w-full flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={playSelected}
                      className="flex-1 flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold"
                      style={{ backgroundColor: ACCENT, color: "#FFFFFF" }}
                    >
                      {isPlayingSequence ? <Square size={14} fill="#FFFFFF" /> : <Play size={14} fill="#FFFFFF" />}
                      {isPlayingSequence ? "Stop" : `Play (${selectedCount})`}
                    </button>
                    <button
                      onClick={() => setShuffleOn((s) => !s)}
                      className="flex items-center justify-center rounded-full w-9 h-9 flex-shrink-0"
                      style={{ backgroundColor: shuffleOn ? ACCENT : "#FFFFFF", color: shuffleOn ? "#FFFFFF" : INK }}
                      title="Shuffle order"
                    >
                      <Shuffle size={15} />
                    </button>
                    <select
                      value={repeatCount}
                      onChange={(e) => setRepeatCount(Number(e.target.value))}
                      className="rounded-full px-2.5 py-2 text-sm font-semibold outline-none flex-shrink-0"
                      style={{ backgroundColor: "#FFFFFF", color: INK }}
                      title="Repeat how many times"
                    >
                      {[1, 2, 3, 5, 10].map((n) => (
                        <option key={n} value={n}>
                          ×{n}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button onClick={downloadSelectedText} className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold" style={{ backgroundColor: "#FFFFFF", color: INK }}>
                      <FileText size={14} />
                      Text
                    </button>
                    <button onClick={downloadSelectedMp3} className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold" style={{ backgroundColor: "#FFFFFF", color: INK }}>
                      <FileAudio size={14} />
                      MP3
                    </button>
                    <button onClick={() => setConfirmDelete(true)} className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold" style={{ backgroundColor: "#FFFFFF", color: "#D64545" }}>
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                  {downloadNotice && (
                    <p className="text-xs px-1" style={{ color: MUTED }}>
                      {downloadNotice}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {gallery.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <BookOpen size={32} style={{ color: "#D8D8D8" }} />
              <p className="text-sm mt-3" style={{ color: MUTED }}>
                Affirmations you save will show up here so you can hear them again anytime.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-5 overflow-y-auto pb-6">
              {groupedGallery().map((group) => (
                <div key={group.label}>
                  <p className="text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: MUTED }}>
                    {group.label}
                  </p>
                  <div className="flex flex-col gap-3">
                    {group.items.map((item) => {
                      const isSelected = selectedIds.has(item.id);
                      const isPlaying = currentPlayingId === item.id;
                      const isEditingThis = editingId === item.id;

                      if (isEditingThis) {
                        return (
                          <div key={item.id} className="w-full rounded-2xl p-4" style={{ backgroundColor: "#FDEDE7", border: `2px solid ${ACCENT}` }}>
                            <textarea
                              value={galleryEditText}
                              onChange={(e) => setGalleryEditText(e.target.value)}
                              rows={3}
                              autoFocus
                              className="w-full text-sm leading-relaxed p-2 rounded-xl outline-none resize-none mb-3"
                              style={{ color: INK, fontFamily: "Georgia, 'Times New Roman', serif", fontStyle: "italic", backgroundColor: "#FFFFFF" }}
                            />
                            <div className="flex gap-2 justify-end">
                              <button onClick={cancelEditItem} className="rounded-full px-3 py-1.5 text-sm font-semibold" style={{ backgroundColor: "#FFFFFF", color: INK }}>
                                Cancel
                              </button>
                              <button
                                onClick={saveEditItem}
                                disabled={!galleryEditText.trim()}
                                className="rounded-full px-3 py-1.5 text-sm font-semibold disabled:opacity-40"
                                style={{ backgroundColor: ACCENT, color: "#FFFFFF" }}
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={item.id}
                          onClick={() => toggleSelect(item.id)}
                          className="w-full rounded-2xl p-4 flex items-start gap-3 cursor-pointer transition-colors"
                          style={{
                            backgroundColor: isPlaying ? "#FDEDE7" : isSelected ? "#FBEAE3" : "#F7F7F7",
                            border: isSelected ? `1.5px solid ${ACCENT}` : "1.5px solid transparent",
                          }}
                        >
                          <div className="mt-0.5 flex-shrink-0">
                            {isSelected ? (
                              <CheckCircle2 size={20} style={{ color: ACCENT }} fill={ACCENT} stroke="#FFFFFF" />
                            ) : (
                              <Circle size={20} style={{ color: "#D8D8D8" }} />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p
                              className="text-sm leading-snug"
                              style={{ color: INK, fontFamily: "Georgia, 'Times New Roman', serif", fontStyle: "italic" }}
                            >
                              {item.text}
                            </p>
                            <div className="flex items-center gap-3 mt-2 flex-wrap">
                              <span className="text-xs" style={{ color: MUTED }}>
                                {dateTimeLabel(item.createdAt)}
                              </span>
                              {isPlaying && (
                                <span className="text-xs font-medium" style={{ color: ACCENT }}>
                                  Playing now
                                </span>
                              )}
                              <span className="text-xs flex items-center gap-1" style={{ color: MUTED }}>
                                <Volume2 size={11} />
                                {item.playCount || 0} listen{item.playCount === 1 ? "" : "s"}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              startEditItem(item);
                            }}
                            className="flex-shrink-0 p-1.5 rounded-full"
                            style={{ color: MUTED }}
                          >
                            <Pencil size={14} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SETUP */}
      {step === "setup" && (
        <div className="w-full max-w-md flex-1 flex flex-col pb-10">
          <button onClick={backFromSubpage} className="flex items-center gap-1.5 mb-6 text-sm font-semibold" style={{ color: MUTED }}>
            <ArrowLeft size={16} />
            Back
          </button>
          <h1 className="text-2xl font-semibold mb-1" style={{ color: INK, fontFamily: "Georgia, 'Times New Roman', serif" }}>
            Setup
          </h1>
          <p className="text-sm mb-8" style={{ color: MUTED }}>
            The more we know, the more personal your affirmations become.
          </p>

          <div className="flex flex-col gap-6">
            <div>
              <label className="text-sm font-semibold mb-2 flex items-center gap-1.5" style={{ color: INK }}>
                <User size={14} style={{ color: MUTED }} />
                Name
              </label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-2xl p-3.5 text-base outline-none border-2 transition-colors"
                style={{ borderColor: profileName ? ACCENT : "#EAEAEA", color: INK }}
              />
            </div>

            <div>
              <p className="text-sm font-semibold mb-2" style={{ color: INK }}>
                Gender
              </p>
              <div className="flex rounded-full p-1 w-fit" style={{ backgroundColor: "#F7F7F7" }}>
                {["Male", "Female", "Other"].map((g) => (
                  <button
                    key={g}
                    onClick={() => setProfileGender(g)}
                    className="rounded-full px-4 py-2 text-sm font-semibold"
                    style={{
                      backgroundColor: profileGender === g ? "#FFFFFF" : "transparent",
                      color: profileGender === g ? INK : MUTED,
                      boxShadow: profileGender === g ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
                    }}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold mb-2 flex items-center gap-1.5" style={{ color: INK }}>
                <Mail size={14} style={{ color: MUTED }} />
                Email
              </label>
              <input
                type="email"
                value={profileEmail}
                disabled
                className="w-full rounded-2xl p-3.5 text-base outline-none border-2"
                style={{ borderColor: "#EAEAEA", color: MUTED, backgroundColor: "#FAFAFA" }}
              />
              <p className="text-xs mt-1.5" style={{ color: MUTED }}>
                This is your sign-in email.
              </p>
            </div>

            <div>
              <p className="text-sm font-semibold mb-1" style={{ color: INK }}>
                What are you working on?
              </p>
              <p className="text-xs mb-2" style={{ color: MUTED }}>
                Pick as many as apply — this shapes the affirmations you get.
              </p>
              <div className="flex flex-wrap gap-2">
                {FOCUS_OPTIONS.map((area) => {
                  const active = focusAreas.has(area);
                  return (
                    <button
                      key={area}
                      onClick={() => toggleFocusArea(area)}
                      className="rounded-full px-3.5 py-2 text-sm font-semibold transition-colors"
                      style={{ backgroundColor: active ? ACCENT : "#F7F7F7", color: active ? "#FFFFFF" : INK }}
                    >
                      {area}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold mb-2" style={{ color: INK }}>
                Describe yourself
              </p>
              <textarea
                value={aboutText}
                onChange={(e) => setAboutText(e.target.value)}
                placeholder="Your fears, doubts, concerns, strengths, weaknesses..."
                rows={4}
                className="w-full rounded-2xl p-3.5 text-base outline-none border-2 resize-none transition-colors"
                style={{ borderColor: aboutText ? ACCENT : "#EAEAEA", color: INK }}
              />
            </div>

            <button
              onClick={saveProfile}
              className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2 font-semibold text-sm"
              style={{ backgroundColor: ACCENT, color: "#FFFFFF" }}
            >
              {profileSaved ? (
                <>
                  <Check size={16} />
                  Saved
                </>
              ) : (
                "Save profile"
              )}
            </button>

            <div className="pt-2 border-t" style={{ borderColor: "#F0F0F0" }}>
              <button onClick={() => setShowPasswordFields((s) => !s)} className="flex items-center gap-1.5 text-sm font-semibold mt-4" style={{ color: INK }}>
                <Lock size={14} style={{ color: MUTED }} />
                Change password
              </button>
              {showPasswordFields && (
                <div className="flex flex-col gap-3 mt-3">
                  <input
                    type="password"
                    value={newPw}
                    onChange={(e) => setNewPw(e.target.value)}
                    placeholder="New password"
                    className="w-full rounded-2xl p-3.5 text-base outline-none border-2"
                    style={{ borderColor: "#EAEAEA", color: INK }}
                  />
                  <input
                    type="password"
                    value={confirmPw}
                    onChange={(e) => setConfirmPw(e.target.value)}
                    placeholder="Confirm new password"
                    className="w-full rounded-2xl p-3.5 text-base outline-none border-2"
                    style={{ borderColor: "#EAEAEA", color: INK }}
                  />
                  {pwMessage && (
                    <p className="text-xs" style={{ color: pwMessage === "Password updated." ? ACCENT : "#D64545" }}>
                      {pwMessage}
                    </p>
                  )}
                  <button onClick={submitPasswordChange} className="rounded-2xl py-3 text-sm font-semibold" style={{ backgroundColor: "#F7F7F7", color: INK }}>
                    Update password
                  </button>
                </div>
              )}
            </div>

            <div className="pt-2 border-t" style={{ borderColor: "#F0F0F0" }}>
              <p className="text-sm font-semibold mb-2 mt-4" style={{ color: INK }}>
                Voice
              </p>
              <div className="flex rounded-full p-1 w-fit mb-3" style={{ backgroundColor: "#F7F7F7" }}>
                <button
                  onClick={() => setVoicePref("coach")}
                  className="rounded-full px-4 py-2 text-sm font-semibold"
                  style={{
                    backgroundColor: voicePref === "coach" ? "#FFFFFF" : "transparent",
                    color: voicePref === "coach" ? INK : MUTED,
                    boxShadow: voicePref === "coach" ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
                  }}
                >
                  Preset voice
                </button>
                <button
                  onClick={() => setVoicePref("mine")}
                  className="rounded-full px-4 py-2 text-sm font-semibold"
                  style={{
                    backgroundColor: voicePref === "mine" ? "#FFFFFF" : "transparent",
                    color: voicePref === "mine" ? INK : MUTED,
                    boxShadow: voicePref === "mine" ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
                  }}
                >
                  My voice
                </button>
              </div>

              {voicePref === "coach" ? (
                availableVoices.length > 0 ? (
                  <div className="flex gap-2 items-center">
                    <select
                      value={selectedVoiceURI}
                      onChange={(e) => setSelectedVoiceURI(e.target.value)}
                      className="flex-1 rounded-2xl p-3.5 text-sm outline-none border-2"
                      style={{ borderColor: "#EAEAEA", color: INK, backgroundColor: "#FFFFFF" }}
                    >
                      <option value="">Default voice</option>
                      {availableVoices.map((v) => (
                        <option key={v.voiceURI} value={v.voiceURI}>
                          {v.name} ({v.lang})
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => speak("This is what your affirmations will sound like.")}
                      className="rounded-full w-11 h-11 flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: "#F7F7F7" }}
                      aria-label="Preview voice"
                    >
                      <Volume2 size={16} style={{ color: ACCENT }} />
                    </button>
                  </div>
                ) : (
                  <p className="text-xs" style={{ color: MUTED }}>
                    Loading available voices...
                  </p>
                )
              ) : (
                <div className="rounded-2xl p-3.5 text-sm flex items-start gap-2" style={{ backgroundColor: "#FDF3ED", color: "#9A5230" }}>
                  <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                  Voice cloning uses ElevenLabs and isn't connected in this preview. In the full app, you'll record a
                  short sample once and every affirmation will play back in your own voice.
                </div>
              )}
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold" style={{ color: INK }}>
                  Daily reminder
                </p>
                <p className="text-xs" style={{ color: MUTED }}>
                  A nudge to say your affirmation
                </p>
              </div>
              <button
                onClick={() => setReminderOn((r) => !r)}
                className="w-12 h-7 rounded-full flex items-center px-0.5 transition-colors"
                style={{ backgroundColor: reminderOn ? ACCENT : "#E0E0E0" }}
              >
                <div className="w-6 h-6 rounded-full bg-white transition-transform" style={{ transform: reminderOn ? "translateX(20px)" : "translateX(0)" }} />
              </button>
            </div>

            {reminderOn && (
              <div>
                <label className="text-sm font-semibold mb-2 block" style={{ color: INK }}>
                  Reminder time
                </label>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="rounded-2xl p-3.5 text-base outline-none border-2"
                  style={{ borderColor: "#EAEAEA", color: INK }}
                />
              </div>
            )}

            <div className="pt-2 border-t" style={{ borderColor: "#F0F0F0" }}>
              <p className="text-sm font-semibold mb-2 mt-4" style={{ color: INK }}>
                Streak
              </p>
              <button onClick={resetStreak} className="rounded-2xl px-4 py-3 text-sm font-semibold" style={{ backgroundColor: "#F7F7F7", color: "#D64545" }}>
                Reset streak
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LOGOUT */}
      {step === "logout" && (
        <div className="w-full max-w-md flex-1 flex flex-col">
          <button onClick={backFromSubpage} className="flex items-center gap-1.5 mb-6 text-sm font-semibold" style={{ color: MUTED }}>
            <ArrowLeft size={16} />
            Back
          </button>
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <LogOut size={28} style={{ color: "#D8D8D8" }} />
            <h1 className="text-xl font-semibold mt-4 mb-2" style={{ color: INK, fontFamily: "Georgia, 'Times New Roman', serif" }}>
              Logout
            </h1>
            {session ? (
              <>
                <p className="text-sm max-w-xs mb-6" style={{ color: MUTED }}>
                  You're signed in as <strong style={{ color: INK }}>{session.email}</strong>.
                </p>
                <button
                  onClick={performLogout}
                  className="rounded-2xl px-6 py-3.5 flex items-center gap-2 font-semibold text-sm"
                  style={{ backgroundColor: "#D64545", color: "#FFFFFF" }}
                >
                  <LogOut size={16} />
                  Log out
                </button>
              </>
            ) : (
              <p className="text-sm max-w-xs" style={{ color: MUTED }}>
                You're not signed in.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
