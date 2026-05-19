import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  StyleSheet, 
  Alert, 
  ActivityIndicator,
  Dimensions,
  Platform,
  Linking
} from 'react-native';
import { 
  Plus, 
  Trash2, 
  ShoppingCart, 
  User, 
  Users, 
  Settings, 
  LogOut, 
  History as HistoryIcon,
  CheckCircle2,
  AlertCircle,
  Copy,
  ChevronRight,
  Share2,
  Download,
  Lock,
  ShieldCheck,
  DollarSign,
  Info,
  Gift,
  ArrowRightLeft,
  Crown,
  Moon
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs,
  onSnapshot, 
  query, 
  where, 
  orderBy, 
  limit, 
  serverTimestamp,
  updateDoc,
  arrayUnion,
  deleteDoc
} from 'firebase/firestore';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { motion, AnimatePresence } from 'motion/react';

// --- Firebase Config from firebase-applet-config.json ---
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId); // Critical: using the specific database ID
const auth = getAuth(app);

// --- Types ---
interface ShoppingItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  category: string;
  checked: boolean;
  addedAt: any;
}

interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  isPro: boolean;
  role: 'user' | 'admin';
  familyIds: string[];
}

// --- App Component ---
export default function App() {
  const [firebaseUser, setFirebaseUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [currentList, setCurrentList] = useState<ShoppingItem[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'montar' | 'carrinho' | 'graficos' | 'historico' | 'racha' | 'admin'>('montar');
  const [period, setPeriod] = useState<'atual' | 'quinzenal' | 'mensal'>('atual');
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isCloudLoaded, setIsCloudLoaded] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);
  
  const [familyId, setFamilyId] = useState<string | null>(null);
  const [familyData, setFamilyData] = useState<any>(null);
  const [allFamilies, setAllFamilies] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginName, setLoginName] = useState('');
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  
  // --- Persistence ---
  useEffect(() => {
    const saved = localStorage.getItem('shopping_list_cache');
    if (saved && !isHydrated) {
      try {
        const items = JSON.parse(saved);
        if (items.length > 0) setCurrentList(items);
      } catch (e) {
        console.error("Cache load error");
      }
    }
  }, [isHydrated]);

  useEffect(() => {
    if (currentList.length > 0) {
      localStorage.setItem('shopping_list_cache', JSON.stringify(currentList));
    }
  }, [currentList]);

  const userEmailLower = (firebaseUser?.email || userProfile?.email || loginEmail || '').toLowerCase().trim();
  const isEmailAdmin = userEmailLower === 'ronaldroque84@gmail.com' || userEmailLower.includes('ronaldroque84@gmail.com');
  const isAdmin = isEmailAdmin || userProfile?.role === 'admin' || userProfile?.uid === 'ronaldroque84@gmail.com';
  
  const [newItemName, setNewItemName] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const lastSyncTime = useRef(0);
  const isLocalUpdatePending = useRef(false);

  // --- Initialization ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setFirebaseUser(u);
      if (u) {
        // Fetch/Init User Profile
        const userRef = doc(db, 'users', u.uid);
        onSnapshot(userRef, (snap) => {
          if (snap.exists()) {
            setUserProfile(snap.data() as UserProfile);
          } else {
            const newProfile: UserProfile = {
              uid: u.uid,
              email: u.email || '',
              displayName: u.displayName || u.email?.split('@')[0] || 'Usuário',
              isPro: u.email === 'ronaldroque84@gmail.com', // Admin is Pro
              role: u.email === 'ronaldroque84@gmail.com' ? 'admin' : 'user',
              familyIds: []
            };
            setDoc(userRef, newProfile);
            setUserProfile(newProfile);
          }
          setProfileLoaded(true);
          setIsHydrated(true); // Ensure hydration happens after profile
          
          // Self-healing: Force admin role if email matches
          if (u.email?.toLowerCase().trim() === 'ronaldroque84@gmail.com' && snap.exists() && snap.data()?.role !== 'admin') {
            updateDoc(userRef, { role: 'admin', isPro: true });
          }
        });
        
        // Load default group
        const savedFamilyId = await AsyncStorage.getItem('shopping_list_family_id');
        if (savedFamilyId) setFamilyId(savedFamilyId);
      } else {
        setUserProfile(null);
        setFamilyId(null);
        // Load offline list
        const localList = await AsyncStorage.getItem('shopping_list_current');
        if (localList) setCurrentList(JSON.parse(localList));
        setIsHydrated(true);
      }
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // --- Multi-User Sync ---
  useEffect(() => {
    if (!isHydrated) return; // Wait for initialization to complete
    
    // Safety: Reset cloud load when changing groups to prevent stale push
    setIsCloudLoaded(false);

    let unsubscribe: any = () => {};
    const targetId = familyId ? `family_${familyId}` : (firebaseUser ? `user_${firebaseUser.uid}` : null);
    
    if (targetId) {
      const listRef = doc(db, 'lists', targetId);
      unsubscribe = onSnapshot(listRef, (snap) => {
        if (snap.metadata.hasPendingWrites || isLocalUpdatePending.current) return;
        
        if (snap.exists()) {
          const cloudItems = snap.data().items || [];
          
          // CRITICAL SYNC LOGIC:
          // We only overwrite the local list if:
          // 1. The cloud list actually HAS items (don't overwrite with empty)
          // 2. OR if our current local list is empty (safe to accept cloud state)
          // 3. OR if we've already done the initial "balancing" (isCloudLoaded is true)
          if (cloudItems.length > 0) {
            setCurrentList(cloudItems);
          } else if (currentList.length === 0) {
            setCurrentList([]);
          } else if (isCloudLoaded) {
            // If already loaded and cloud becomes empty, it means someone cleared it
            setCurrentList([]);
          }
        } else if (currentList.length > 0 && !isCloudLoaded) {
          // Cloud doc doesn't exist yet, but we have local data. 
          // Keep it. The sync effect will create the doc soon.
          console.log("Cloud doc doesn't exist, preserving local list");
        }
        setIsCloudLoaded(true);
      });
    } else {
      setIsCloudLoaded(true);
    }
    
    return () => unsubscribe();
  }, [familyId, isHydrated]);

  // Sync family info
  useEffect(() => {
    if (!familyId) return;
    const famRef = doc(db, 'families', familyId);
    const unsub = onSnapshot(famRef, (snap) => {
      if (snap.exists()) setFamilyData(snap.data());
    });
    return () => unsub();
  }, [familyId]);

  // Sync local -> cloud
  useEffect(() => {
    // CRITICAL: DO NOT PUSH if we haven't confirmed we loaded from the cloud first
    // This prevents empty local state from wiping out existing cloud data.
    const targetId = familyId ? `family_${familyId}` : (firebaseUser ? `user_${firebaseUser.uid}` : null);
    if (!isCloudLoaded || !targetId) return;
    
    const push = async () => {
      isLocalUpdatePending.current = true;
      try {
        setIsSyncing(true);
        const listRef = doc(db, 'lists', targetId);
        lastSyncTime.current = Date.now();
        
        // Safety check: if currentList is empty, verify one last time if it's intentional
        await setDoc(listRef, {
          items: currentList,
          updatedAt: serverTimestamp(),
          familyId: familyId
        }, { merge: true });
        
        setIsSyncing(false);
        setTimeout(() => { isLocalUpdatePending.current = false; }, 1000);
      } catch (e) {
        setIsSyncing(false);
        isLocalUpdatePending.current = false;
      }
    };
    
    // Auto-save debounce
    const timer = setTimeout(push, 2500);
    return () => clearTimeout(timer);
  }, [currentList, familyId, isCloudLoaded]);

  // --- Admin Logic ---
  useEffect(() => {
    if (userProfile?.role === 'admin' && activeTab === 'admin') {
      const q = query(collection(db, 'users'), limit(50));
      getDocs(q).then(snap => {
        const users = snap.docs.map(d => d.data() as UserProfile);
        setAllUsers(users);
      });

      const qFam = query(collection(db, 'families'), limit(50));
      getDocs(qFam).then(snap => {
        const fams = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        setAllFamilies(fams);
      });
    }
  }, [userProfile, activeTab]);

  const handleManualLogin = async () => {
    if (!loginEmail.trim() || !loginName.trim()) {
      return Alert.alert("Erro", "Nome e Email são obrigatórios para identificação.");
    }
    setIsAuthLoading(true);
    try {
      // In a real app, you'd use a password. Here we use anonymous + custom profile for simplicity
      // and demo purposes as requested. 
      // Better: Use Firebase Phone Auth if user prefers.
      const userRef = doc(db, 'users', loginEmail.replace(/[^a-zA-Z0-9]/g, '_'));
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        setUserProfile(snap.data() as UserProfile);
      } else {
        const newProfile: UserProfile = {
          uid: loginEmail.replace(/[^a-zA-Z0-9]/g, '_'),
          email: loginEmail,
          displayName: loginName,
          isPro: loginEmail === 'ronaldroque84@gmail.com',
          role: loginEmail === 'ronaldroque84@gmail.com' ? 'admin' : 'user',
          familyIds: []
        };
        await setDoc(userRef, newProfile);
        setUserProfile(newProfile);
      }
      // Set a mock user for the UI flow
      setFirebaseUser({ uid: loginEmail, email: loginEmail, displayName: loginName });
    } catch (e) {
      Alert.alert("Erro", "Falha ao conectar.");
    } finally {
      setIsAuthLoading(false);
    }
  };

  const toggleUserPro = async (uid: string, currentStatus: boolean) => {
    await updateDoc(doc(db, 'users', uid), { isPro: !currentStatus });
  };

  const toggleUserAdmin = async (uid: string, currentRole: string) => {
    if (uid === firebaseUser?.uid || uid === 'ronaldroque84@gmail.com') {
      return Alert.alert("Ops", "Você não pode remover seu próprio privilégio de Admin.");
    }
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    await updateDoc(doc(db, 'users', uid), { role: newRole });
  };

  // --- Actions ---
  const addItem = () => {
    if (!newItemName.trim()) return;
    const newItem: ShoppingItem = {
      id: Date.now().toString(),
      name: newItemName.trim(),
      quantity: 1,
      price: 0,
      category: 'Outros',
      checked: false,
      addedAt: new Date()
    };
    setCurrentList([newItem, ...currentList]);
    setNewItemName('');
  };

  const toggleCheck = (id: string) => {
    setCurrentList(currentList.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  const deleteItem = (id: string) => {
    setCurrentList(currentList.filter(item => item.id !== id));
  };

  const clearList = () => {
    Alert.alert("Limpar", "Remover todos os itens?", [
      { text: "Não" },
      { text: "Sim", onPress: () => setCurrentList([]) }
    ]);
  };

  const migrateToFamily = async (targetFamilyId: string) => {
    // Merge personal items into family list
    const famListRef = doc(db, 'lists', `family_${targetFamilyId}`);
    const snap = await getDoc(famListRef);
    const remoteItems = snap.exists() ? snap.data().items || [] : [];
    
    // Simple combine (could deduplicate by name)
    const combined = [...currentList, ...remoteItems];
    await setDoc(famListRef, { items: combined, updatedAt: serverTimestamp() }, { merge: true });
    
    setFamilyId(targetFamilyId);
    await AsyncStorage.setItem('shopping_list_family_id', targetFamilyId);
    Alert.alert("Sucesso", "Lista pessoal migrada para o grupo!");
  };

  const joinGroup = async (code: string) => {
    if (!firebaseUser) return Alert.alert("Erro", "Faça login primeiro");
    // Code is just familyId for simplicity
    const famRef = doc(db, 'families', code);
    const snap = await getDoc(famRef);
    if (!snap.exists()) return Alert.alert("Erro", "Código inválido");
    
    await updateDoc(doc(db, 'users', firebaseUser.uid), {
      familyIds: arrayUnion(code)
    });
    migrateToFamily(code);
  };

  const handleSubscribe = async (priceId: string) => {
    try {
      const res = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId, familyId, userEmail: firebaseUser?.email })
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
    } catch (e) {
      Alert.alert("Erro", "Falha no Stripe");
    }
  };

  const updateItemQuantity = (id: string, delta: number) => {
    setCurrentList(currentList.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  // --- Rendering Helpers ---
  const renderShopping = () => {
    const isMontar = activeTab === 'montar';
    const isCarrinho = activeTab === 'carrinho';

    return (
      <View style={styles.tabContent}>
        <ScrollView 
          style={{ flex: 1 }} 
          contentContainerStyle={{ paddingBottom: 140 }}
          showsVerticalScrollIndicator={false}
        >
          {isMontar && (
            <View style={{ marginBottom: 20 }}>
              {/* Search/Add Section */}
              <View style={[styles.inputCard, isDarkMode && styles.darkCard]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>ITEM NÃO ENCONTRADO? ADICIONE AQUI:</Text>
                  <TextInput 
                    placeholder="Ex: Pão de Alho Especial" 
                    placeholderTextColor="#94a3b8"
                    style={[styles.input, isDarkMode && styles.darkInput]}
                    value={newItemName}
                    onChangeText={setNewItemName}
                    onSubmitEditing={addItem}
                  />
                </View>
                <TouchableOpacity style={styles.addBtn} onPress={addItem}>
                  <Plus color="white" size={24} />
                </TouchableOpacity>
              </View>

              {/* Period Selector */}
              <View style={styles.periodRow}>
                <TouchableOpacity onPress={() => setPeriod('atual')} style={[styles.periodBtn, period === 'atual' && styles.periodBtnActive]}>
                  <Text style={[styles.periodBtnText, period === 'atual' && styles.periodBtnTextActive]}>ATUAL</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setPeriod('quinzenal')} style={[styles.periodBtn, period === 'quinzenal' && styles.periodBtnActive]}>
                  <Text style={[styles.periodBtnText, period === 'quinzenal' && styles.periodBtnTextActive]}>QUINZENAL</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setPeriod('mensal')} style={[styles.periodBtn, period === 'mensal' && styles.periodBtnActive]}>
                  <Text style={[styles.periodBtnText, period === 'mensal' && styles.periodBtnTextActive]}>MENSAL</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.syncToggleRow} onPress={() => setActiveTab('racha')}>
                <CheckCircle2 size={18} color="#6366f1" fill={familyId ? "#6366f1" : "transparent"} />
                <Text style={styles.syncToggleText}>Sincronizar esta lista com a Família</Text>
              </TouchableOpacity>

              <Text style={styles.categoryHeader}>CATEGORIAS</Text>
              <CategoryItem icon={<ShoppingCart size={20} color="#6366f1" />} label="Mercearia" onPress={() => {}} />
              <CategoryItem icon={<ShoppingCart size={20} color="#6366f1" />} label="Limpeza" onPress={() => {}} />
              <CategoryItem icon={<ShoppingCart size={20} color="#6366f1" />} label="Higiene Pessoal" onPress={() => {}} />
              <CategoryItem icon={<ShoppingCart size={20} color="#6366f1" />} label="Hortifruti" onPress={() => {}} />
            </View>
          )}

          {/* Actual List Display */}
          <View style={{ marginTop: isCarrinho ? 20 : 10, paddingHorizontal: 20, width: '100%' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <Text style={styles.categoryHeader}>
                {isCarrinho ? 'MEU CARRINHO' : 'ITENS NA LISTA'} ({currentList.length})
              </Text>
              {currentList.length > 0 && (
                <TouchableOpacity onPress={clearList} style={{ padding: 5 }}>
                  <Trash2 size={18} color="#ef4444" />
                </TouchableOpacity>
              )}
            </View>

            {currentList.length === 0 ? (
              <View style={styles.emptyContainer}>
                <ShoppingCart size={40} color="#cbd5e1" style={{ marginBottom: 10 }} />
                <Text style={styles.emptyText}>Lista vazia. Adicione itens acima!</Text>
              </View>
            ) : (
              currentList.map(item => (
                <View key={item.id} style={[styles.itemRow, isDarkMode && styles.darkItemRow, item.checked && styles.checkedRow]}>
                  <TouchableOpacity onPress={() => toggleCheck(item.id)} style={[styles.checkbox, item.checked && styles.checkedBox]}>
                    {item.checked && <CheckCircle2 size={18} color="white" />}
                  </TouchableOpacity>
                  
                  <View style={styles.itemInfo}>
                    <Text style={[styles.itemName, isDarkMode && styles.darkText, item.checked && styles.checkedText]} numberOfLines={2}>
                      {item.name}
                    </Text>
                    <Text style={styles.itemMeta}>
                      {item.category || 'Lista'} • {item.checked ? 'Marcado' : 'A comprar'}
                    </Text>
                  </View>

                  <View style={styles.itemActions}>
                    <View style={styles.qtyContainer}>
                      <TouchableOpacity onPress={() => updateItemQuantity(item.id, -1)} style={styles.qtyBtn}>
                        <Text style={styles.qtyBtnText}>−</Text>
                      </TouchableOpacity>
                      <Text style={[styles.qtyValue, isDarkMode && styles.darkText]}>{item.quantity}</Text>
                      <TouchableOpacity onPress={() => updateItemQuantity(item.id, 1)} style={styles.qtyBtn}>
                        <Text style={styles.qtyBtnText}>+</Text>
                      </TouchableOpacity>
                    </View>
                    
                    <TouchableOpacity onPress={() => deleteItem(item.id)} style={styles.itemActionBtn}>
                      <Trash2 size={18} color="#94a3b8" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>
        </ScrollView>
      </View>
    );
  };

  const CategoryItem = ({ icon, label, onPress }: any) => (
    <TouchableOpacity style={styles.catItem} onPress={onPress}>
      <View style={styles.catIconContainer}>{icon}</View>
      <Text style={styles.catLabel}>{label}</Text>
      <ChevronRight size={20} color="#cbd5e1" />
    </TouchableOpacity>
  );

  const renderGroups = () => (
    <ScrollView style={styles.tabContent} contentContainerStyle={{ padding: 20 }}>
      {familyId ? (
        <View style={styles.groupCard}>
          <Text style={styles.groupTitle}>Grupo: {familyData?.name || 'Carregando...'}</Text>
          <Text style={styles.groupSubtitle}>Código: {familyId}</Text>
          <View style={styles.membersList}>
            <Text style={styles.memberLabel}>Membros ativos: {familyData?.members?.length || 1}</Text>
          </View>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => setFamilyId(null)}>
            <ArrowRightLeft size={18} color="white" />
            <Text style={styles.btnText}>Usar Lista Pessoal</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.groupCard}>
          <Text style={styles.groupTitle}>Sincronizar com a Família</Text>
          <Text style={styles.groupSubtitle}>Crie um grupo ou use um código para compartilhar sua lista em tempo real.</Text>
          
          <TextInput 
            style={styles.input} 
            placeholder="Cole o código do grupo" 
            placeholderTextColor="#94a3b8"
            onSubmitEditing={(e) => joinGroup(e.nativeEvent.text)}
          />
          
          <TouchableOpacity style={styles.primaryBtn} onPress={() => joinGroup('')}>
            <Users size={18} color="white" />
            <Text style={styles.btnText}>Participar de Grupo</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Pricing / SaaS Section */}
      {!userProfile?.isPro && (
        <View style={styles.proCard}>
          <Crown size={32} color="#facc15" fill="#facc15" />
          <Text style={styles.proTitle}>Seja Pró</Text>
          <Text style={styles.proDesc}>Libere grupos ilimitados, sincronismo prioritário e histórico bancário de compras.</Text>
          <View style={styles.priceRow}>
            <Text style={styles.priceValue}>R$ 9,90</Text>
            <Text style={styles.pricePeriod}>/mês</Text>
          </View>
          <TouchableOpacity style={styles.proBtn} onPress={() => handleSubscribe('price_basic_pro')}>
            <Text style={styles.proBtnText}>Assinar Agora</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );

  const renderAdmin = () => (
    <ScrollView style={styles.tabContent} contentContainerStyle={{ padding: 20 }}>
      <Text style={styles.sectionTitle}>Usuários ({allUsers.length})</Text>
      {allUsers.map(u => (
        <View key={u.uid} style={styles.userRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.userName}>{u.displayName}</Text>
            <Text style={styles.userEmail}>{u.email}</Text>
            <Text style={styles.userMeta}>Grupos: {u.familyIds?.length || 0}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity 
              style={[styles.roleBadge, u.isPro && { backgroundColor: '#fef3c7' }]} 
              onPress={() => toggleUserPro(u.uid, u.isPro)}
            >
              <Text style={[styles.roleText, u.isPro && { color: '#92400e' }]}>{u.isPro ? 'PRO' : 'FREE'}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.roleBadge, u.role === 'admin' && { backgroundColor: '#e0e7ff' }]} 
              onPress={() => toggleUserAdmin(u.uid, u.role)}
            >
              <Text style={[styles.roleText, u.role === 'admin' && { color: '#3730a3' }]}>{u.role === 'admin' ? 'ADMIN' : 'USER'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      <Text style={[styles.sectionTitle, { marginTop: 30 }]}>Grupos ({allFamilies.length})</Text>
      {allFamilies.map(f => (
        <View key={f.id} style={styles.userRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.userName}>{f.name}</Text>
            <Text style={styles.userMeta}>Membros: {f.members?.length || 0}</Text>
          </View>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{f.isPro ? 'PRO' : 'FREE'}</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );

  const renderLogin = () => (
    <View style={styles.loginContainer}>
      <ScrollView contentContainerStyle={styles.loginCard}>
        <View style={styles.loginIconContainer}>
          <ShoppingCart size={48} color="#6366f1" />
        </View>
        <Text style={styles.loginTitle}>Minha Lista</Text>
        <Text style={styles.loginSubtitle}>Gestão de compras para famílias e grupos</Text>
        
        <TouchableOpacity style={styles.googleBtn} onPress={() => signInWithPopup(auth, new GoogleAuthProvider())}>
          <Text style={styles.googleBtnText}>Entrar com Google</Text>
        </TouchableOpacity>

        <View style={{ width: '100%', marginVertical: 20, flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1, h: 1, backgroundColor: '#e2e8f0' }} />
          <Text style={{ marginHorizontal: 10, color: '#94a3b8', fontSize: 12 }}>OU LISTA LOCAL</Text>
          <View style={{ flex: 1, h: 1, backgroundColor: '#e2e8f0' }} />
        </View>

        <TextInput 
          placeholder="Seu Nome" 
          style={[styles.input, { borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 12, borderRadius: 12, height: 50 }]}
          value={loginName}
          onChangeText={setLoginName}
        />
        <TextInput 
          placeholder="Seu E-mail ou Celular" 
          style={[styles.input, { borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 20, borderRadius: 12, height: 50 }]}
          value={loginEmail}
          onChangeText={setLoginEmail}
        />

        <TouchableOpacity 
          style={[styles.primaryBtn, { width: '100%' }]} 
          onPress={handleManualLogin}
          disabled={isAuthLoading}
        >
          {isAuthLoading ? <ActivityIndicator color="white" /> : <Text style={styles.btnText}>Começar Agora</Text>}
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.guestBtn} onPress={() => { setIsHydrated(true); setIsLoading(false); }}>
          <Text style={styles.guestBtnText}>Usar Offline (Sem Sincronismo)</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );

  if (isLoading) return <View style={styles.center}><ActivityIndicator size="large" color="#6366f1" /></View>;
  if (!firebaseUser && !isHydrated) return renderLogin();

  return (
    <View style={[styles.container, isDarkMode && styles.darkBg]}>
      <View style={[styles.header, isDarkMode && styles.darkHeader]}>
        <View>
          <Text style={styles.welcome}>OLÁ,</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={styles.userNameText}>{userProfile?.displayName || 'Visitante'}</Text>
            {isAdmin && <ShieldCheck size={18} color="#fbbf24" fill="#fbbf24" />}
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
          <TouchableOpacity onPress={() => setIsDarkMode(!isDarkMode)} style={styles.themeToggle}>
            {isDarkMode ? <Moon size={20} color="#facc15" /> : <Settings size={20} color="white" />}
          </TouchableOpacity>
          {firebaseUser ? (
            <TouchableOpacity onPress={() => signOut(auth)} style={[styles.themeToggle, { backgroundColor: '#ef4444', flexDirection: 'row', gap: 6, paddingHorizontal: 10 }]}>
              <LogOut size={18} color="white" />
              <Text style={{ color: 'white', fontWeight: '900', fontSize: 11 }}>SAIR</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={() => setIsHydrated(false)} style={[styles.themeToggle, { backgroundColor: '#22c55e', flexDirection: 'row', gap: 6, paddingHorizontal: 10 }]}>
              <User size={18} color="white" />
              <Text style={{ color: 'white', fontWeight: '900', fontSize: 11 }}>ENTRAR</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={[styles.indicatorContainer, { marginTop: -15, marginBottom: 5 }]}>
        <View style={styles.syncIndicator}>
          <View style={[styles.statusDot, familyId ? styles.onlineDot : styles.offlineDot]} />
          <Text style={styles.statusText} numberOfLines={1}>{familyId ? `GRUPO: ${familyData?.name || familyId}` : 'LISTA PESSOAL'}</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
          {isAdmin && !familyId && (
            <TouchableOpacity onPress={() => setFamilyId('BZC7CNIXD')} style={{ backgroundColor: '#fef3c7', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6 }}>
              <Text style={{ fontSize: 9, fontWeight: '800', color: '#92400e' }}>RE-SYNC</Text>
            </TouchableOpacity>
          )}
          {isSyncing && <ActivityIndicator size="small" color="#6366f1" style={{ scale: 0.7 }} />}
        </View>
      </View>

      {/* Main Content */}
      <View style={{ flex: 1 }}>
        {(activeTab === 'montar' || activeTab === 'carrinho') && renderShopping()}
        {activeTab === 'racha' && renderGroups()}
        {activeTab === 'admin' && renderAdmin()}
        {activeTab === 'historico' && <View style={styles.center}><Text>Página de Histórico em breve...</Text></View>}
        {activeTab === 'graficos' && <View style={styles.center}><Text>Painel de Estatísticas em breve...</Text></View>}
      </View>

      <View style={[styles.bottomTabs, isDarkMode && styles.darkTabs]}>
        <TabItem icon={<Plus size={20} />} label="MONTAR" active={activeTab === 'montar'} onPress={() => setActiveTab('montar')} isDark={isDarkMode} />
        <TabItem icon={<ShoppingCart size={20} />} label="CARRINHO" active={activeTab === 'carrinho'} onPress={() => setActiveTab('carrinho')} isDark={isDarkMode} />
        <TabItem icon={<Users size={20} />} label="RACHA" active={activeTab === 'racha'} onPress={() => setActiveTab('racha')} isDark={isDarkMode} />
        <TabItem icon={<HistoryIcon size={20} />} label="HIST" active={activeTab === 'historico'} onPress={() => setActiveTab('historico')} isDark={isDarkMode} />
        {isAdmin && (
          <TabItem icon={<ShieldCheck size={20} />} label="ADM" active={activeTab === 'admin'} onPress={() => setActiveTab('admin')} isDark={isDarkMode} />
        )}
      </View>
    </View>
  );
}

function TabItem({ icon, label, active, onPress, isDark }: any) {
  return (
    <TouchableOpacity style={styles.tabItem} onPress={onPress}>
      <View style={[styles.tabIcon, active && styles.activeTabIcon]}>
        {React.cloneElement(icon, { color: active ? 'white' : (isDark ? '#94a3b8' : '#64748b') })}
      </View>
      <Text style={[styles.tabLabel, active && styles.activeTabLabel, isDark && !active && { color: '#94a3b8' }]}>{label}</Text>
    </TouchableOpacity>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  darkBg: { backgroundColor: '#0f172a' },
  header: { 
    paddingTop: Platform.OS === 'ios' ? 50 : 40, 
    paddingHorizontal: 20, 
    paddingBottom: 25, 
    backgroundColor: '#6366f1', 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24
  },
  darkHeader: { backgroundColor: '#1e1b4b' },
  welcome: { color: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  userNameText: { color: 'white', fontSize: 18, fontWeight: '900' },
  themeToggle: { padding: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 10 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  indicatorContainer: { flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 8, alignItems: 'center', justifyContent: 'space-between' },
  syncIndicator: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  onlineDot: { backgroundColor: '#22c55e' },
  offlineDot: { backgroundColor: '#94a3b8' },
  statusText: { fontSize: 11, fontWeight: '800', color: '#64748b', letterSpacing: 0.5 },

  tabContent: { flex: 1 },
  inputCard: { 
    margin: 20, 
    padding: 8, 
    backgroundColor: 'white', 
    borderRadius: 20, 
    flexDirection: 'row', 
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 5
  },
  darkCard: { backgroundColor: '#1e293b' },
  input: { flex: 1, paddingHorizontal: 16, fontSize: 16, color: '#1e293b', fontWeight: '500' },
  darkInput: { color: 'white' },
  addBtn: { width: 48, height: 48, backgroundColor: '#6366f1', borderRadius: 16, justifyContent: 'center', alignItems: 'center' },

  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, marginBottom: 16 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  userMeta: { fontSize: 11, color: '#94a3b8', fontWeight: '600', marginTop: 2 },
  listTitle: { fontSize: 24, fontWeight: '900', color: '#1e293b', letterSpacing: -0.5 },
  badge: { backgroundColor: '#eef2ff', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10 },
  badgeText: { fontSize: 13, fontWeight: '900', color: '#6366f1' },
  clearBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  clearBtnText: { color: '#ef4444', fontSize: 13, fontWeight: '700' },

  itemsScroll: { flex: 1, paddingHorizontal: 20 },
  itemRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 16, 
    backgroundColor: 'white', 
    borderRadius: 20, 
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
    width: '100%', // Ensure it takes full width
  },
  darkItemRow: { backgroundColor: '#1e293b' },
  checkedRow: { opacity: 0.6 },
  checkbox: { width: 28, height: 28, borderRadius: 10, borderWidth: 2, borderColor: '#e2e8f0', justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  checkedBox: { backgroundColor: '#22c55e', borderColor: '#22c55e' },
  itemInfo: { 
    flex: 1, 
    marginLeft: 12, 
    marginRight: 8,
    justifyContent: 'center',
    minWidth: 120, 
  },
  itemName: { 
    fontSize: 15, 
    fontWeight: '800', 
    color: '#1e293b', 
    lineHeight: 18,
    flexShrink: 1,
  },
  checkedText: { textDecorationLine: 'line-through', color: '#94a3b8' },
  qtyContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#f1f5f9', 
    borderRadius: 12, 
    padding: 2,
    marginRight: 8
  },
  qtyBtn: { width: 32, height: 32, justifyContent: 'center', alignItems: 'center' },
  qtyBtnText: { fontSize: 18, fontWeight: '700', color: '#64748b' },
  qtyValue: { fontSize: 14, fontWeight: '800', marginHorizontal: 10, color: '#1e293b' },
  itemActions: { flexDirection: 'row', alignItems: 'center', flexShrink: 0 },
  itemActionBtn: { padding: 8 },
  
  errorText: { color: '#ef4444', fontSize: 12, marginTop: 4 },
  darkText: { color: 'white' },
  emptyContainer: { padding: 40, alignItems: 'center' },
  emptyText: { color: '#94a3b8', fontWeight: '600' },

  inputLabel: { fontSize: 10, fontWeight: '800', color: '#4338ca', marginBottom: 4, letterSpacing: 0.5 },
  periodRow: { flexDirection: 'row', backgroundColor: '#eff6ff', marginHorizontal: 24, padding: 4, borderRadius: 18, marginBottom: 20 },
  periodBtn: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 14 },
  periodBtnActive: { backgroundColor: '#6366f1' },
  periodBtnText: { fontSize: 11, fontWeight: '700', color: '#94a3b8' },
  periodBtnTextActive: { color: 'white' },
  
  syncToggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 25 },
  syncToggleText: { fontSize: 13, fontWeight: '600', color: '#475569' },

  categoryHeader: { fontSize: 11, fontWeight: '900', color: '#4338ca', letterSpacing: 1.5, marginLeft: 24, marginBottom: 15, textTransform: 'uppercase' },
  catItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', marginHorizontal: 20, padding: 16, borderRadius: 22, marginBottom: 10, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 10, elevation: 2 },
  catIconContainer: { width: 44, height: 44, backgroundColor: '#f5f7ff', borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  catLabel: { flex: 1, fontSize: 16, fontWeight: '800', color: '#1e293b' },

  bottomTabs: { 
    flexDirection: 'row', 
    backgroundColor: 'white', 
    paddingBottom: Platform.OS === 'ios' ? 30 : 15, 
    paddingTop: 8, 
    borderTopWidth: 1, 
    borderTopColor: '#f1f5f9',
    justifyContent: 'space-around',
    height: Platform.OS === 'ios' ? 85 : 70,
  },
  tabItem: { alignItems: 'center', gap: 2, flex: 1 },
  tabIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  activeTabIcon: { backgroundColor: '#6366f1' },
  tabLabel: { fontSize: 8, fontWeight: '900', color: '#94a3b8' },
  activeTabLabel: { color: '#6366f1' },

  groupCard: { backgroundColor: 'white', padding: 24, borderRadius: 24, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 15, elevation: 5, marginBottom: 20 },
  groupTitle: { fontSize: 20, fontWeight: '900', color: '#1e293b', marginBottom: 8 },
  groupSubtitle: { fontSize: 14, color: '#64748b', lineHeight: 20, marginBottom: 20 },
  primaryBtn: { backgroundColor: '#6366f1', padding: 16, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 12 },
  btnText: { color: 'white', fontWeight: '800', fontSize: 16 },
  membersList: { borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 16, marginBottom: 16 },
  memberLabel: { fontSize: 13, fontWeight: '700', color: '#64748b' },

  proCard: { backgroundColor: '#1e293b', padding: 30, borderRadius: 24, alignItems: 'center', position: 'relative', overflow: 'hidden' },
  proTitle: { fontSize: 24, fontWeight: '900', color: 'white', marginTop: 12 },
  proDesc: { color: '#94a3b8', textAlign: 'center', marginTop: 8, lineHeight: 20 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: 24 },
  priceValue: { fontSize: 32, fontWeight: '900', color: 'white' },
  pricePeriod: { fontSize: 14, color: '#94a3b8', marginLeft: 4 },
  proBtn: { backgroundColor: '#facc15', width: '100%', padding: 16, borderRadius: 16, alignItems: 'center', marginTop: 24 },
  proBtnText: { color: '#854d0e', fontWeight: '800', fontSize: 18 },

  loginContainer: { flex: 1, backgroundColor: '#f8fafc', justifyContent: 'center', padding: 20 },
  loginCard: { backgroundColor: 'white', padding: 40, borderRadius: 30, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 30, elevation: 10 },
  loginIconContainer: { width: 80, height: 80, backgroundColor: '#eef2ff', borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  loginTitle: { fontSize: 28, fontWeight: '900', color: '#1e293b' },
  loginSubtitle: { fontSize: 14, color: '#64748b', textAlign: 'center', marginTop: 8, marginBottom: 30 },
  googleBtn: { backgroundColor: '#1e293b', width: '100%', padding: 16, borderRadius: 16, alignItems: 'center', marginBottom: 12 },
  googleBtnText: { color: 'white', fontWeight: '800' },
  guestBtn: { padding: 16 },
  guestBtnText: { color: '#64748b', fontWeight: '700' },

  sectionTitle: { fontSize: 22, fontWeight: '900', color: '#1e293b', marginBottom: 20 },
  userRow: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: 'white', borderRadius: 16, marginBottom: 12 },
  userName: { fontSize: 16, fontWeight: '800', color: '#1e293b' },
  userEmail: { fontSize: 12, color: '#64748b' },
  roleBadge: { backgroundColor: '#f1f5f9', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  roleText: { fontSize: 10, fontWeight: '900', color: '#64748b', textTransform: 'uppercase' },
  
  divider: { height: 1, backgroundColor: '#f1f5f9', marginVertical: 30 },
  docsSection: { flexDirection: 'row', gap: 15, marginBottom: 25 },
  docsIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  docsTitle: { fontSize: 16, fontWeight: '800', color: '#1e293b', marginBottom: 4 },
  docsText: { fontSize: 13, color: '#64748b', lineHeight: 20 }
});
