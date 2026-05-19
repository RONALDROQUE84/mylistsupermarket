import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  TextInput, 
  Image,
  Modal, 
  Alert, 
  Linking,
  SafeAreaView,
  StatusBar,
  Platform,
  KeyboardAvoidingView,
  StyleSheet,
  Dimensions
} from 'react-native';
import { cssInterop } from 'react-native-css-interop';

// Ensure NativeWind works with standard components on web
if (Platform.OS === 'web') {
  cssInterop(View, { className: 'style' });
  cssInterop(Text, { className: 'style' });
  cssInterop(TouchableOpacity, { className: 'style' });
  cssInterop(TextInput, { className: 'style' });
  cssInterop(ScrollView, { className: 'style' });
  cssInterop(SafeAreaView, { className: 'style' });
}

import { 
  Plus, 
  Minus,
  ShoppingCart, 
  History as HistoryIcon, 
  Share2, 
  CheckCircle2, 
  ChevronRight, 
  ChevronDown, 
  X, 
  Trash2, 
  Send, 
  Copy, 
  Download,
  Store,
  Milk,
  Apple,
  Beef,
  Coffee,
  Clock,
  Package,
  User,
  LogOut,
  Wallet,
  CreditCard,
  Banknote,
  QrCode,
  ArrowRight,
  RotateCcw,
  BarChart2 as BarChartIcon,
  PlusCircle,
  Users,
  Flame,
  Receipt,
  Bath,
  Lightbulb,
  Mail,
  Phone,
  HelpCircle,
  ExternalLink,
  Info,
  Camera,
  Moon,
  Sun,
  BookOpen,
  DollarSign,
  ShieldCheck,
  Smartphone,
  Lock
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { decode as atob, encode as btoa } from 'base-64';

// Firebase imports
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  onSnapshot, 
  serverTimestamp,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  arrayUnion,
  addDoc
} from 'firebase/firestore';
import firebaseConfig from './firebase-applet-config.json';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app, (firebaseConfig as any).firestoreDatabaseId);
const googleProvider = new GoogleAuthProvider();
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts';
import { CATALOG } from './src/data/catalog';
import { Category, Product, Variation, ListItem, ShoppingList, Event, EventExpense, EventMember } from './src/types';

const IconMap: Record<string, any> = {
  Store,
  Milk,
  Apple,
  Beef,
  Coffee,
  Package,
  Bath,
  Lightbulb
};

const PAYMENT_METHODS = [
  { id: 'pix', name: 'PIX', icon: QrCode, color: 'text-teal-600', bg: 'bg-teal-50' },
  { id: 'dinheiro', name: 'Dinheiro', icon: Banknote, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { id: 'alimentacao', name: 'Vale Alimentação', icon: Wallet, color: 'text-orange-600', bg: 'bg-orange-50' },
  { id: 'refeicao', name: 'Vale Refeição', icon: Wallet, color: 'text-rose-600', bg: 'bg-rose-50' },
  { id: 'credito', name: 'Cartão de Crédito', icon: CreditCard, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { id: 'debito', name: 'Cartão de Débito', icon: CreditCard, color: 'text-blue-600', bg: 'bg-blue-50' },
];

export default function App() {
  const [user, setUser] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [sharedListId, setSharedListId] = useState<string | null>(null);
  const [familyId, setFamilyId] = useState<string | null>(null);
  const [familyIds, setFamilyIds] = useState<string[]>([]);
  const [familyData, setFamilyData] = useState<any | null>(null);
  const [allFamiliesData, setAllFamiliesData] = useState<Record<string, any>>({});
  const [isSyncing, setIsSyncing] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'build' | 'shop' | 'history' | 'reports' | 'racha'>('build');
  const [events, setEvents] = useState<Event[]>([]);
  const [activeEvent, setActiveEvent] = useState<Event | null>(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [isJoiningEvent, setIsJoiningEvent] = useState(false);
  const [eventName, setEventName] = useState('');
  const [expenseName, setExpenseName] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseQuantity, setExpenseQuantity] = useState('');
  const [userPix, setUserPix] = useState('');
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddItemNeeded, setShowAddItemNeeded] = useState(false);
  const [itemNeededName, setItemNeededName] = useState('');
  const [currentList, setCurrentList] = useState<ListItem[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [history, setHistory] = useState<ShoppingList[]>([]);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [listType, setListType] = useState<'monthly' | 'biweekly' | 'custom'>('custom');
  const [syncWithFamily, setSyncWithFamily] = useState(true);
  const lastSyncTime = useRef<number>(0);
  const isLocalUpdatePending = useRef<boolean>(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showFamilyModal, setShowFamilyModal] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState<{title: string, onConfirm: () => void} | null>(null);
  const [showPromptModal, setShowPromptModal] = useState<{title: string, onConfirm: (val: string) => void} | null>(null);
  const [promptValue, setPromptValue] = useState('');
  
  // Family Invite states
  const [inviteIdentifier, setInviteIdentifier] = useState('');
  const [inviteName, setInviteName] = useState('');
  
  // Checkout states
  const [totalValue, setTotalValue] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [tempQuantity, setTempQuantity] = useState(1);
  const [selectedVariation, setSelectedVariation] = useState<Variation | null>(null);
  const [userNameInput, setUserNameInput] = useState('');
  const [userEmailInput, setUserEmailInput] = useState('');
  const [userPhoneInput, setUserPhoneInput] = useState('');
  const [loginMode, setLoginMode] = useState<'email' | 'phone'>('email');
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [helpTab, setHelpTab] = useState('docs');
  // Load theme preference
  useEffect(() => {
    AsyncStorage.getItem('shopping_list_dark_mode').then(val => {
      if (val !== null) setIsDarkMode(val === 'true');
    });
  }, []);

  const toggleDarkMode = async () => {
    const nextValue = !isDarkMode;
    setIsDarkMode(nextValue);
    await AsyncStorage.setItem('shopping_list_dark_mode', String(nextValue));
  };

  const shareGuideWhatsApp = () => {
    const text = `*Guia Completo: Minha Lista Inteligente* 🛒🔥

*1. Lista Pessoal vs. Grupos:*
• Use a "Lista Pessoal" para itens privados (salvos apenas no seu celular).
• Crie "Grupos Familiares" para compartilhar listas em tempo real com outras pessoas.
• Alternar entre listas é fácil pelo menu de Família (ícone no topo).

*2. Migração de Itens:*
• Ao entrar em um novo grupo, o sistema perguntará se você deseja levar seus itens atuais para lá. Assim você nunca perde nada!

*3. Racha & Churras:*
• Aba de Chama (🔥): Divida gastos de churrascos e viagens de forma justa.
• Gere relatórios de quem deve para quem e use o PIX integrado.

*4. Como Instalar:*
• Android: Chrome > menu 3 pontos > Adicionar à Tela de Início.
• iPhone: Safari > Compartilhar > Adicionar à Tela de Início.

Acesse agora: ${window.location.origin}`;
    
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    Linking.openURL(url);
  };

  const printGuidePDF = () => {
    if (Platform.OS === 'web') {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Manual do Usuário - Minha Lista</title>
              <style>
                body { font-family: sans-serif; padding: 40px; color: #1e293b; line-height: 1.6; }
                h1 { color: #4f46e5; border-bottom: 2px solid #eef2ff; padding-bottom: 10px; }
                h2 { color: #1e293b; margin-top: 30px; display: flex; align-items: center; gap: 10px; }
                .card { background: #f8fafc; padding: 20px; borderRadius: 12px; margin-bottom: 20px; border: 1px solid #e2e8f0; }
                .feature { margin-bottom: 15px; }
                .badge { background: #4f46e5; color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px; }
              </style>
            </head>
            <body>
              <h1>🛒 Minha Lista - Manual Completo</h1>
              <p>O seu ecossistema completo para compras, família e eventos.</p>
              
              <div class="card">
                <h2>📦 1. Gestão de Listas (Pessoal vs. Grupo)</h2>
                <div class="feature">
                  <strong>Lista Pessoal:</strong> Seus dados ficam salvos localmente. Ideal para compras rápidas ou privadas.
                </div>
                <div class="feature">
                  <strong>Grupos Familiares:</strong> Sincronize tudo com sua família em tempo real. Você pode estar em vários grupos ao mesmo tempo.
                </div>
                <div class="feature">
                  <strong>Migração Inteligente:</strong> Quando você entra em um grupo, o sistema oferece migrar seus itens locais para o grupo, garantindo que você nunca perca o que já cadastrou.
                </div>
              </div>

              <div class="card">
                <h2>👨‍👩‍👧‍👦 2. Sincronização Familiar</h2>
                <div class="feature">
                  <strong>Tempo Real:</strong> Várias pessoas podem editar a mesma lista. Se alguém marcar um item no mercado, o celular de todos atualiza na hora.
                </div>
                <div class="feature">
                  <strong>Indicador Ativo:</strong> Uma barra no topo do app sempre mostra em qual lista você está trabalhando no momento.
                </div>
              </div>

              <div class="card">
                <h2>🔥 3. Racha & Churras</h2>
                <div class="feature">
                  <strong>Divisão Automática:</strong> Lance os gastos e deixe o app calcular o balanço.
                </div>
                <div class="feature">
                  <strong>Chaves PIX:</strong> Facilite o acerto de contas copiando as chaves dos amigos com um toque.
                </div>
              </div>

              <div class="card">
                <h2>📱 4. Modo Offline e Instalação</h2>
                <div class="feature">
                  <strong>Web App (PWA):</strong> Instale no seu celular para usar como um aplicativo nativo, sem ocupar espaço na memória.
                </div>
              </div>
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
      }
    } else {
      Alert.alert('PDF', 'Para salvar como PDF, utilize a versão Web do aplicativo.');
    }
  };

  // Load from AsyncStorage and URL
  useEffect(() => {
    const loadData = async () => {
      try {
        let listIdFromUrl = null;
        let familyIdFromUrl = null;

        if (Platform.OS === 'web') {
          const params = new URLSearchParams(window.location.search);
          listIdFromUrl = params.get('listId');
          familyIdFromUrl = params.get('familyId');
        }

        const savedUser = await AsyncStorage.getItem('shopping_list_user');
        const savedList = await AsyncStorage.getItem('shopping_list_current');
        const savedHistory = await AsyncStorage.getItem('shopping_list_history');
        const savedSharedId = await AsyncStorage.getItem('shopping_list_shared_id');
        const savedFamilyId = await AsyncStorage.getItem('shopping_list_family_id');
        const savedFamilyIdsStr = await AsyncStorage.getItem('shopping_list_family_ids');
        const savedFamilyIds = savedFamilyIdsStr ? JSON.parse(savedFamilyIdsStr) : [];
        const savedUserId = await AsyncStorage.getItem('shopping_list_user_id');

        if (savedUser) setUser(savedUser);
        if (savedUserId) setCurrentUserId(savedUserId);
        if (savedHistory) setHistory(JSON.parse(savedHistory || '[]'));
        
        const effectiveSharedId = listIdFromUrl || savedSharedId;
        const effectiveFamilyId = familyIdFromUrl || savedFamilyId;

        if (effectiveSharedId) setSharedListId(effectiveSharedId);
        if (effectiveFamilyId) setFamilyId(effectiveFamilyId);

        // Merge URL ID into family IDs list if present
        let initialFamilyIds = [...savedFamilyIds];
        if (familyIdFromUrl && !initialFamilyIds.includes(familyIdFromUrl)) {
          initialFamilyIds.push(familyIdFromUrl);
        }
        if (savedFamilyId && !initialFamilyIds.includes(savedFamilyId)) {
          initialFamilyIds.push(savedFamilyId);
        }
        
        setFamilyIds(initialFamilyIds);
        await AsyncStorage.setItem('shopping_list_family_ids', JSON.stringify(initialFamilyIds));

        // If no remote ID, we can consider it hydrated (local only)
        if (!effectiveSharedId && !effectiveFamilyId) {
          if (savedList) setCurrentList(JSON.parse(savedList || '[]'));
          setIsHydrated(true);
        }

        // Check for other URL params (web)
        if (Platform.OS === 'web') {
          const params = new URLSearchParams(window.location.search);
          if (listIdFromUrl) await AsyncStorage.setItem('shopping_list_shared_id', listIdFromUrl);
          if (familyIdFromUrl) await AsyncStorage.setItem('shopping_list_family_id', familyIdFromUrl);
          
          const jeId = params.get('joinEvent');
          if (jeId) {
            // Delay a bit to ensure session is active or user is logged in
            setTimeout(() => {
              joinEvent(jeId);
              setActiveTab('racha');
            }, 1500);
          }
        }
      } catch (e) {
        console.error('Failed to load data', e);
      }
    };
    loadData();

    const unsubscribeAuth = onAuthStateChanged(auth, async (u) => {
      const uId = u?.uid || currentUserId;
      try {
        setFirebaseUser(u);
        if (u && u.displayName && !user) setUser(u.displayName);

        if (uId) {
          // Sync user profile
          const userRef = doc(db, 'users', uId);
          const uDoc = await getDoc(userRef);
          if (uDoc.exists()) {
            const data = uDoc.data();
            const remoteFIds = data.familyIds || (data.familyId ? [data.familyId] : []);
            
            // Merge remote with local to avoid losing groups
            setFamilyIds(prev => {
              const merged = Array.from(new Set([...prev, ...remoteFIds]));
              AsyncStorage.setItem('shopping_list_family_ids', JSON.stringify(merged));
              return merged;
            });

            if (remoteFIds.length > 0 && !familyId) {
              const activeFid = remoteFIds[0];
              setFamilyId(activeFid);
              AsyncStorage.setItem('shopping_list_family_id', activeFid);
            }
          }
        }
      } catch (err) {
        console.error("Auth Init Error:", err);
      } finally {
        setIsLoading(false);
      }
    });

    const fallbackTimer = setTimeout(() => setIsLoading(false), 3000);

    return () => {
      unsubscribeAuth();
      clearTimeout(fallbackTimer);
    };
  }, []);

  // Family Sync Logic
  useEffect(() => {
    if (!familyIds || familyIds.length === 0) {
      setAllFamiliesData({});
      return;
    }

    const unsubscribes = familyIds.map(fid => {
      return onSnapshot(doc(db, 'families', fid), (snapshot) => {
        if (snapshot.exists()) {
          setAllFamiliesData(prev => ({
            ...prev,
            [fid]: { id: fid, ...snapshot.data() }
          }));
        }
      });
    });

    return () => unsubscribes.forEach(unsub => unsub());
  }, [familyIds]);

  useEffect(() => {
    if (!familyId) {
      setFamilyData(null);
      return;
    }
    setFamilyData(allFamiliesData[familyId] || null);
  }, [familyId, allFamiliesData]);

  // Firebase Sync Logic
  useEffect(() => {
    if (!sharedListId && !familyId) return;

    let isMounted = true;
    const targetId = sharedListId || `family_${familyId}`;
    const listRef = doc(db, 'lists', targetId);

    const unsubscribe = onSnapshot(listRef, (snapshot) => {
      if (!isMounted) return;
      
      // Safety: If it's a local update we just pushed, don't revert to old state
      if (snapshot.metadata.hasPendingWrites || isLocalUpdatePending.current) return;
      
      // Debounce sync to avoid flickering
      if (Date.now() - lastSyncTime.current < 1500) return;
      
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data.items) {
          setCurrentList(data.items);
        }
      } else {
        // If doc doesn't exist, this is a fresh list for this ID
        setCurrentList([]);
        if (sharedListId) {
          setSharedListId(null);
          AsyncStorage.removeItem('shopping_list_shared_id');
        }
      }
      
      // Data is now confirmed from the cloud for this specific targetId
      setIsHydrated(true);
    }, (error) => {
      console.error("Firestore sync error:", error);
      // Even on error, we mark as hydrated to allow local interaction (offline mode)
      if (isMounted) setIsHydrated(true);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [sharedListId, familyId]);

  // Load history from Firebase
  useEffect(() => {
    if (!familyId && !currentUserId && !firebaseUser) return;
    
    const historyRef = collection(db, 'history');
    const q = familyId 
      ? query(historyRef, where('familyId', '==', familyId))
      : query(historyRef, where('creatorId', '==', currentUserId || firebaseUser?.uid));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const historyData: ShoppingList[] = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        historyData.push({
          id: doc.id,
          items: data.items || [],
          type: data.type || 'custom',
          createdAt: data.localCreatedAt || data.createdAt?.toMillis() || Date.now(),
          totalValue: data.totalValue || 0,
          paymentMethod: data.paymentMethod || 'Não informado'
        });
      });
      setHistory(historyData.sort((a, b) => b.createdAt - a.createdAt));
    });

    return () => unsubscribe();
  }, [familyId, currentUserId, firebaseUser]);

  // Load Racha Festa Events
  useEffect(() => {
    if (!currentUserId && !firebaseUser) return;
    
    const eventsRef = collection(db, 'events');
    const q = query(eventsRef, where('members', 'array-contains', currentUserId || firebaseUser?.uid));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const eventsData: Event[] = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        eventsData.push({
          id: doc.id,
          name: data.name,
          type: data.type,
          creatorId: data.creatorId,
          creatorName: data.creatorName,
          members: data.members_details || [], // We'll store richer member data in members_details
          itemsNeeded: data.itemsNeeded || [],
          expenses: data.expenses || [],
          totalAmount: data.totalAmount || 0,
          createdAt: data.createdAt?.toMillis() || Date.now(),
        } as Event);
      });
      setEvents(eventsData.sort((a, b) => b.createdAt - a.createdAt));
      
      // Update active event if it's currently selected
      if (activeEvent) {
        const updated = eventsData.find(e => e.id === activeEvent.id);
        if (updated) setActiveEvent(updated);
      }
    });

    return () => unsubscribe();
  }, [currentUserId, firebaseUser, activeEvent?.id]);

  // Push local changes to Firebase
  useEffect(() => {
    if (!isHydrated || isLoading) return;
    if (!sharedListId && !familyId) return;
    
    // Don't push if we just cleared the list for a transition
    if (currentList.length === 0 && !isHydrated) return;

    const pushUpdate = async () => {
      if (!familyId && !sharedListId) return;
      
      isLocalUpdatePending.current = true;
      try {
        setIsSyncing(true);
        const targetId = sharedListId || `family_${familyId}`;
        const listRef = doc(db, 'lists', targetId);
        lastSyncTime.current = Date.now();
        
        await setDoc(listRef, {
          items: currentList,
          updatedAt: serverTimestamp(),
          ownerName: user || 'Anônimo',
          familyId: familyId || null,
          // SaaS Constraint example
          isProSession: isUserPro
        }, { merge: true });
        
        setIsSyncing(false);
        setTimeout(() => {
          isLocalUpdatePending.current = false;
        }, 1000);
      } catch (e) {
        console.error("Failed to push update:", e);
        setIsSyncing(false);
        isLocalUpdatePending.current = false;
      }
    };

    const timeoutId = setTimeout(pushUpdate, 1500); 
    return () => clearTimeout(timeoutId);
  }, [currentList, sharedListId, familyId, isHydrated, isLoading]);

  // Persist Local List
  useEffect(() => {
    if (!isHydrated || isLoading) return;
    if (familyId || sharedListId) return;

    AsyncStorage.setItem('shopping_list_current', JSON.stringify(currentList));
  }, [currentList, isHydrated, familyId, sharedListId, isLoading]);

  const handleCustomLogin = async () => {
    if (!userNameInput.trim()) return;
    const identifier = loginMode === 'email' ? userEmailInput.trim() : userPhoneInput.trim();
    if (!identifier) {
      Alert.alert('Erro', `Por favor, insira seu ${loginMode === 'email' ? 'e-mail' : 'telefone'}.`);
      return;
    }

    setIsLoading(true);
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where(loginMode === 'email' ? 'email' : 'phoneNumber', '==', identifier));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        // User exists
        const userData = querySnapshot.docs[0].data();
        setUser(userData.name);
        if (userData.familyId) {
          setFamilyId(userData.familyId);
          await AsyncStorage.setItem('shopping_list_family_id', userData.familyId);
        }
        setCurrentUserId(querySnapshot.docs[0].id);
      } else {
        // New user
        const newUserId = Math.random().toString(36).substr(2, 9);
        await setDoc(doc(db, 'users', newUserId), {
          name: userNameInput.trim(),
          email: loginMode === 'email' ? identifier : null,
          phoneNumber: loginMode === 'phone' ? identifier : null,
          joinedAt: serverTimestamp()
        });
        setUser(userNameInput.trim());
        setCurrentUserId(newUserId);
        await AsyncStorage.setItem('shopping_list_user_id', newUserId);
      }
      await AsyncStorage.setItem('shopping_list_user', userNameInput.trim());
    } catch (e) {
      console.error(e);
      Alert.alert('Erro', 'Falha ao realizar login. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async () => {
    if (Platform.OS === 'web') {
      try {
        // Popups are often blocked in iframes (AI Studio Preview)
        // If popup fails, we recommend using the input field or opening in a new tab
        const result = await signInWithPopup(auth, googleProvider);
        setUser(result.user.displayName);
      } catch (e: any) {
        if (e.code === 'auth/popup-blocked') {
          Alert.alert(
            'Login Bloqueado', 
            'O Google Login foi bloqueado pelo seu navegador. Tente digitar seu nome abaixo ou abra o app em uma nova aba para usar o Google.'
          );
        }
        if (userNameInput.trim()) setUser(userNameInput);
      }
    } else {
      if (userNameInput.trim()) setUser(userNameInput);
    }
  };

  const createFamily = async (name: string) => {
    const creatorId = firebaseUser?.uid || currentUserId;
    if (!creatorId) {
      Alert.alert('Erro', 'Você precisa estar identificado para criar um grupo familiar.');
      return;
    }
    const newFId = Math.random().toString(36).substr(2, 9).toUpperCase();
    try {
      await setDoc(doc(db, 'families', newFId), {
        name,
        creatorId,
        members: [creatorId], // Use UID for rules validation
        createdAt: serverTimestamp()
      });
      await setDoc(doc(db, 'users', creatorId), { 
        familyIds: arrayUnion(newFId) 
      }, { merge: true });
      
      const updatedFIds = Array.from(new Set([...familyIds, newFId]));
      setFamilyIds(updatedFIds);
      setFamilyId(newFId);
      await AsyncStorage.setItem('shopping_list_family_id', newFId);
      await AsyncStorage.setItem('shopping_list_family_ids', JSON.stringify(updatedFIds));
      Alert.alert('Sucesso', 'Grupo familiar criado! Compartilhe o código com sua família.');
    } catch (e) {
      console.error(e);
      Alert.alert('Erro', 'Falha ao criar grupo.');
    }
  };

  const joinFamily = async (code: string) => {
    if (!code.trim()) return;
    const cleanCode = code.trim().toUpperCase();
    try {
      const familyRef = doc(db, 'families', cleanCode);
      const fDoc = await getDoc(familyRef);
      if (fDoc.exists()) {
        const creatorId = firebaseUser?.uid || currentUserId;
        
        // CHECK MIGRATION: If user has items, ask to migrate
        if (currentList.length > 0) {
          Alert.alert(
            'Migrar Itens?',
            `Você tem ${currentList.length} itens na sua lista atual. Deseja enviá-los para o grupo "${fDoc.data().name}"?`,
            [
              { 
                text: 'Não, manter lista do grupo', 
                onPress: () => finalizeJoin(cleanCode, false) 
              },
              { 
                text: 'Sim, migrar meus itens', 
                onPress: () => finalizeJoin(cleanCode, true) 
              }
            ]
          );
        } else {
          finalizeJoin(cleanCode, false);
        }
      } else {
        Alert.alert('Erro', 'Código de grupo não encontrado.');
      }
    } catch (e) {
      Alert.alert('Erro', 'Falha ao entrar no grupo.');
    }
  };

  const finalizeJoin = async (cleanCode: string, migrate: boolean) => {
    try {
      const creatorId = firebaseUser?.uid || currentUserId;
      if (creatorId) {
        await updateDoc(doc(db, 'families', cleanCode), {
          members: arrayUnion(creatorId)
        });
        
        await setDoc(doc(db, 'users', creatorId), { 
          familyIds: arrayUnion(cleanCode) 
        }, { merge: true });
      }

      if (!familyIds.includes(cleanCode)) {
        const newFIds = [...familyIds, cleanCode];
        setFamilyIds(newFIds);
        await AsyncStorage.setItem('shopping_list_family_ids', JSON.stringify(newFIds));
      }
      
      if (migrate) {
        // Force manual push of current items skiping the fetch delay
        const listRef = doc(db, 'lists', `family_${cleanCode}`);
        await setDoc(listRef, {
          items: currentList,
          updatedAt: serverTimestamp(),
          ownerName: user || 'Anônimo'
        }, { merge: true });
      }

      await switchFamily(cleanCode);
      setPromptValue('');
      setShowFamilyModal(false);
      Alert.alert('Sucesso', 'Você entrou no grupo!');
    } catch (e) {
      console.error(e);
    }
  };

  const inviteToFamily = () => {
    if (!familyId || !inviteIdentifier.trim()) return;
    
    // Send WhatsApp invite
    const link = `${window.location.origin}${window.location.pathname}?familyId=${familyId}`;
    const text = `Olá ${inviteName || 'querido(a)'}! Te convidei para participar do meu grupo familiar de compras no app "Minha Lista".\n\nClique no link abaixo para aceitar:\n${link}`;
    
    const url = `https://wa.me/${inviteIdentifier.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Link Gerado', 'O WhatsApp não abriu, use o link abaixo:\n' + link);
    });
    
    // We update the members list in firestore too (using email if possible)
    const familyRef = doc(db, 'families', familyId);
    setDoc(familyRef, {
      members: [...(familyData?.members || []), inviteIdentifier]
    }, { merge: true });

    setInviteIdentifier('');
    setInviteName('');
    setShowFamilyModal(false);
  };

  const leaveFamily = () => {
    setShowConfirmModal({
      title: 'Sair do grupo familiar?',
      onConfirm: async () => {
        try {
          const creatorId = firebaseUser?.uid || currentUserId;
          if (creatorId && familyId) {
            const newFIds = familyIds.filter(id => id !== familyId);
            
            await setDoc(doc(db, 'users', creatorId), { 
              familyIds: newFIds.length > 0 ? newFIds : null,
              familyId: null // Clear legacy
            }, { merge: true });
            
            setFamilyIds(newFIds);
            await AsyncStorage.setItem('shopping_list_family_ids', JSON.stringify(newFIds));
            
            if (newFIds.length > 0) {
              switchFamily(newFIds[0]);
            } else {
              setFamilyId(null);
              await AsyncStorage.removeItem('shopping_list_family_id');
            }
            Alert.alert('Sucesso', 'Você saiu do grupo.');
          }
        } catch (e) {
          Alert.alert('Erro', 'Falha ao sair do grupo.');
        }
      }
    });
  };

  const switchFamily = async (id: string | null) => {
    // 1. Immediately block any auto-sync
    setIsHydrated(false);
    
    // 2. Clear current view
    setCurrentList([]); 

    // 3. Update the mode
    setFamilyId(id);
    
    // 4. Persistence
    if (id) {
      await AsyncStorage.setItem('shopping_list_family_id', id);
    } else {
      await AsyncStorage.removeItem('shopping_list_family_id');
      // If switching to local, load local data immediately
      const savedList = await AsyncStorage.getItem('shopping_list_current');
      if (savedList) {
        setCurrentList(JSON.parse(savedList));
      } else {
        setCurrentList([]);
      }
      // Since local is immediate, we are hydrated
      setIsHydrated(true);
    }
  };

  // Check for Pro access (Mocking logic for SaaS)
  const isProGroup = familyData?.isPro || false;
  const isUserPro = firebaseUser?.email === 'ronaldroque84@gmail.com' || isProGroup; // Granting pro to the developer/owner for testing

  const updateFamilyPhoto = async () => {
    if (!familyId) return;
    setShowPromptModal({
      title: 'Link da Foto',
      onConfirm: async (val) => {
        if (!val.trim()) return;
        try {
          await updateDoc(doc(db, 'families', familyId), {
            image: val.trim()
          });
          Alert.alert('Sucesso', 'Foto atualizada!');
        } catch (e) {
          console.error(e);
          Alert.alert('Erro', 'Não foi possível atualizar a foto.');
        }
      }
    });
  };
  const createSharedList = async () => {
    if (!firebaseUser && Platform.OS === 'web') {
      try {
        await signInWithPopup(auth, googleProvider);
      } catch (e) {
        Alert.alert('Erro', 'Você precisa estar logado para criar uma lista compartilhada online.');
        return;
      }
    }

    const newId = Math.random().toString(36).substr(2, 9);
    try {
      await setDoc(doc(db, 'lists', newId), {
        items: currentList,
        name: `${user}'s List`,
        ownerName: user,
        updatedAt: serverTimestamp()
      });
      setSharedListId(newId);
      await AsyncStorage.setItem('shopping_list_shared_id', newId);
      Alert.alert('Sucesso', 'Lista compartilhada criada! Agora todos podem ver as alterações em tempo real.');
    } catch (e) {
      Alert.alert('Erro', 'Falha ao criar lista no servidor.');
    }
  };

  const copyShareLink = () => {
    if (!sharedListId) return;
    const link = `${window.location.origin}${window.location.pathname}?listId=${sharedListId}`;
    if (Platform.OS === 'web') {
      navigator.clipboard.writeText(link);
      Alert.alert('Link Copiado', 'Envie este link para quem você deseja compartilhar a lista.');
    } else {
      Alert.alert('ID da Lista', `O código da sua lista é: ${sharedListId}`);
    }
  };

  const stopSharing = () => {
    setShowConfirmModal({
      title: 'Parar de sincronizar online?',
      onConfirm: () => {
        setSharedListId(null);
        AsyncStorage.removeItem('shopping_list_shared_id');
      }
    });
  };

  const handleLogout = () => {
    setShowConfirmModal({
      title: 'Deseja realmente sair?',
      onConfirm: () => {
        setUser(null);
        setUserNameInput('');
        AsyncStorage.removeItem('shopping_list_user');
      }
    });
  };

  const [customItemName, setCustomItemName] = useState('');

  const addCustomItem = () => {
    if (!customItemName.trim()) return;
    
    const newItem: ListItem = {
      id: Math.random().toString(36).substr(2, 9),
      productId: 'custom',
      variationId: 'custom',
      productName: customItemName,
      variationName: 'Item Avulso',
      categoryName: 'Outros',
      checked: false,
      addedAt: Date.now(),
      quantity: 1,
    };
    setCurrentList(prev => [...prev, newItem]);
    setCustomItemName('');
  };

  const addItem = (product: Product, variation: Variation, categoryName: string, quantity: number = 1) => {
    const newItem: ListItem = {
      id: Math.random().toString(36).substr(2, 9),
      productId: product.id,
      variationId: variation.id,
      productName: product.name,
      variationName: variation.name,
      categoryName,
      checked: false,
      addedAt: Date.now(),
      quantity,
    };
    setCurrentList(prev => [...prev, newItem]);
    setSelectedProduct(null);
    setSelectedVariation(null);
    setTempQuantity(1);
  };

  const removeItem = (id: string) => {
    setCurrentList(prev => prev.filter(item => item.id !== id));
  };

  const clearCheckedItems = () => {
    setCurrentList(prev => prev.filter(item => !item.checked));
  };

  const clearFullList = () => {
    Alert.alert(
      "Confirmar",
      "Deseja realmente limpar toda a lista?",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Limpar Tudo", style: "destructive", onPress: () => setCurrentList([]) }
      ]
    );
  };

  const toggleItem = (id: string) => {
    setCurrentList(prev => prev.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  const updateQuantity = (id: string, delta: number) => {
    setCurrentList(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const finishList = async () => {
    if (currentList.length === 0) return;
    const newListId = Math.random().toString(36).substr(2, 9);
    const newList: ShoppingList = {
      id: newListId,
      items: [...currentList],
      type: listType,
      createdAt: Date.now(),
      totalValue: parseFloat(totalValue) || 0,
      paymentMethod: paymentMethod || 'Não informado',
    };
    
    try {
      setIsSyncing(true);
      // Save locally first
      setHistory(prev => [newList, ...prev]);
      
      // Save to history collection in Firestore
      const targetFamilyId = familyId;
      const historyRef = collection(db, 'history');
      await addDoc(historyRef, {
        ...newList,
        creatorId: currentUserId || firebaseUser?.uid || 'anon',
        familyId: targetFamilyId || null,
        createdAt: serverTimestamp(), // Use server timestamp for sorting consistency
        localCreatedAt: newList.createdAt // Keep original for local reference
      });

      // Clear current list in shared list or family list
      const targetId = sharedListId || (syncWithFamily && familyId ? `family_${familyId}` : null);
      if (targetId) {
        const listRef = doc(db, 'lists', targetId);
        await updateDoc(listRef, {
          items: [],
          updatedAt: serverTimestamp()
        });
      }

      setCurrentList([]);
      setShowCheckoutModal(false);
      setTotalValue('');
      setPaymentMethod('');
      setActiveTab('reports'); // Go to reports to see the new data
    } catch (e) {
      console.error("Failed to finish list:", e);
      Alert.alert('Erro', 'Falha ao salvar no histórico.');
    } finally {
      setIsSyncing(false);
    }
  };

  const createEvent = async () => {
    if (!eventName.trim() || !user) {
      Alert.alert('Atenção', 'Digite o nome do evento e certifique-se de estar logado.');
      return;
    }
    try {
      setIsSyncing(true);
      const eventId = Math.random().toString(36).substr(2, 9).toUpperCase();
      const uid = currentUserId || firebaseUser?.uid;
      const newEvent = {
        name: eventName,
        type: 'churras',
        creatorId: uid,
        creatorName: user,
        members: [uid],
        members_details: [{ id: uid, name: user, pixKey: userPix }],
        itemsNeeded: [],
        expenses: [],
        totalAmount: 0,
        createdAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'events', eventId), newEvent);
      setEventName('');
      setShowEventModal(false);
      // Automatically select the new event
      setActiveEvent({ ...newEvent, id: eventId, createdAt: Date.now() } as any);
      Alert.alert('Tudo certo!', `Evento "${eventName}" criado com o código: ${eventId}`);
    } catch (e) {
      console.error(e);
      Alert.alert('Erro', 'Falha ao criar evento.');
    } finally {
      setIsSyncing(false);
    }
  };

  const joinEvent = async (code: string) => {
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode || !user) {
      Alert.alert('Erro', 'Código inválido ou usuário não identificado.');
      return;
    }
    try {
      setIsSyncing(true);
      const eventRef = doc(db, 'events', cleanCode);
      const docSnap = await getDoc(eventRef);
      
      if (!docSnap.exists()) {
        Alert.alert('Erro', 'Evento não encontrado. Verifique o código.');
        return;
      }

      const uid = currentUserId || firebaseUser?.uid;
      const data = docSnap.data();
      if (data.members.includes(uid)) {
        Alert.alert('Aviso', 'Você já participa deste evento.');
        setActiveEvent({ ...data, id: cleanCode, createdAt: data.createdAt?.toMillis() || Date.now() } as any);
        setShowEventModal(false);
        return;
      }

      await updateDoc(eventRef, {
        members: arrayUnion(uid),
        members_details: arrayUnion({ id: uid, name: user, pixKey: userPix })
      });

      setPromptValue('');
      setShowEventModal(false);
      setActiveEvent({ ...data, id: cleanCode, createdAt: data.createdAt?.toMillis() || Date.now() } as any);
      Alert.alert('Boas-vindas!', 'Você entrou no evento.');
    } catch (e) {
      console.error(e);
      Alert.alert('Erro', 'Falha ao entrar no grupo.');
    } finally {
      setIsSyncing(false);
    }
  };

  const addEventExpense = async () => {
    if (!activeEvent || !expenseName || !expenseAmount || !user) {
      Alert.alert('Atenção', 'Preencha o item e o valor.');
      return;
    }
    const amountNum = parseFloat(expenseAmount.replace(',', '.'));
    if (isNaN(amountNum)) {
      Alert.alert('Erro', 'Valor inválido.');
      return;
    }

    try {
      setIsSyncing(true);
      const uid = currentUserId || firebaseUser?.uid;
      const expense: EventExpense = {
        id: Math.random().toString(36).substr(2, 9),
        payerId: uid || 'anon',
        payerName: user,
        itemName: expenseName,
        amount: amountNum,
        quantity: expenseQuantity,
        createdAt: Date.now()
      };

      const updatedExpenses = [...(activeEvent.expenses || []), expense];
      const newTotal = updatedExpenses.reduce((acc, curr) => acc + curr.amount, 0);

      const eventRef = doc(db, 'events', activeEvent.id);
      await updateDoc(eventRef, {
        expenses: updatedExpenses,
        totalAmount: newTotal
      });

      setExpenseName('');
      setExpenseAmount('');
      setExpenseQuantity('');
      setShowAddExpense(false);
    } catch (e) {
      console.error(e);
      Alert.alert('Erro', 'Falha ao salvar gasto.');
    } finally {
      setIsSyncing(false);
    }
  };

  const addItemNeeded = async () => {
    if (!activeEvent || !itemNeededName.trim()) return;
    try {
      setIsSyncing(true);
      const eventRef = doc(db, 'events', activeEvent.id);
      await updateDoc(eventRef, {
        itemsNeeded: arrayUnion(itemNeededName.trim())
      });
      setItemNeededName('');
      setShowAddItemNeeded(false);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSyncing(false);
    }
  };

  const deleteExpense = async (expenseId: string) => {
    if (!activeEvent) return;
    try {
      setIsSyncing(true);
      const updatedExpenses = activeEvent.expenses.filter(e => e.id !== expenseId);
      const newTotal = updatedExpenses.reduce((acc, curr) => acc + curr.amount, 0);
      const eventRef = doc(db, 'events', activeEvent.id);
      await updateDoc(eventRef, {
        expenses: updatedExpenses,
        totalAmount: newTotal
      });
    } catch (e) {
      console.error(e);
    } finally {
      setIsSyncing(false);
    }
  };

  const reportsData = useMemo(() => {
    if (history.length < 2) return null;

    // 1. Most Purchased Items
    const itemMap: Record<string, number> = {};
    history.forEach(lh => {
      lh.items.forEach(item => {
        const key = `${item.productName} (${item.variationName})`;
        itemMap[key] = (itemMap[key] || 0) + item.quantity;
      });
    });
    const mostPurchased = Object.entries(itemMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);

    // 2. Department Distribution (Current Month)
    const catMap: Record<string, number> = {};
    const now = new Date();
    const currentMonthHistory = history.filter(h => {
      const d = new Date(h.createdAt);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });

    currentMonthHistory.forEach(lh => {
      lh.items.forEach(item => {
        catMap[item.categoryName] = (catMap[item.categoryName] || 0) + item.quantity;
      });
    });
    const categoryDistribution = Object.entries(catMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    // 3. Department History (Last 6 Months)
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const monthlyHistory: any[] = [];
    
    // Get unique categories for keys
    const allCats = Array.from(new Set(history.flatMap(h => h.items.map(i => i.categoryName))));

    for (let i = 5; i >= 0; i--) {
      const target = new Date();
      target.setMonth(target.getMonth() - i);
      const mLabel = `${months[target.getMonth()]}`;
      const mData: any = { month: mLabel };
      
      const monthLists = history.filter(h => {
        const d = new Date(h.createdAt);
        return d.getMonth() === target.getMonth() && d.getFullYear() === target.getFullYear();
      });

      allCats.forEach(cat => {
        const catKey = cat as string;
        mData[catKey] = monthLists.reduce((acc, curr) => {
          return acc + curr.items.filter(item => item.categoryName === catKey).reduce((a, b) => a + b.quantity, 0);
        }, 0);
      });
      monthlyHistory.push(mData);
    }

    return { mostPurchased, categoryDistribution, monthlyHistory, allCats };
  }, [history]);

  const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#f97316'];

  const renderReports = () => {
    if (history.length < 2) {
      return (
        <View style={[styles.emptyContainer, { padding: 40 }]}>
          <BarChartIcon size={64} color="#94a3b8" />
          <Text style={[styles.emptyTitle, { marginTop: 16 }]}>Gráficos Indisponíveis</Text>
          <Text style={[styles.emptyText, { textAlign: 'center' }]}>
            Finalize pelo menos 2 compras para que possamos gerar relatórios inteligentes de consumo.
          </Text>
        </View>
      );
    }

    if (!reportsData) return null;

    return (
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 100 }}>
        <Text style={styles.sectionTitle}>Análise de Consumo</Text>
        
        {/* Most Purchased Chart */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Itens Mais Comprados (Top 10)</Text>
          <View style={{ height: 300, width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={reportsData.mostPurchased} layout="vertical" margin={{ left: 20, right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={100} fontSize={10} />
                <Tooltip />
                <Bar dataKey="value" fill="#4f46e5" radius={[0, 4, 4, 0]} label={{ position: 'right', fontSize: 10 }} />
              </BarChart>
            </ResponsiveContainer>
          </View>
        </View>

        {/* Category Distribution Chart */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Departamentos mais ativos este mês</Text>
          <View style={{ height: 300, width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={reportsData.categoryDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {reportsData.categoryDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ fontSize: 10, paddingTop: 20 }} />
              </PieChart>
            </ResponsiveContainer>
          </View>
        </View>

        {/* Monthly Trend Chart */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Evolução Histórica por Departamento</Text>
          <View style={{ height: 300, width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={reportsData.monthlyHistory}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ fontSize: 10, paddingTop: 20 }} />
                {reportsData.allCats.slice(0, 5).map((cat, index) => (
                  <Line 
                    key={cat} 
                    type="monotone" 
                    dataKey={cat} 
                    stroke={COLORS[index % COLORS.length]} 
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }} 
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </View>
          <Text style={{ fontSize: 10, color: '#64748b', marginTop: 10, textAlign: 'center' }}>
            * Exibindo as 5 categorias mais frequentes
          </Text>
        </View>
      </ScrollView>
    );
  };

  const renderRacha = () => {
    if (activeEvent) {
      return (
        <View style={{ flex: 1 }}>
          <TouchableOpacity 
            onPress={() => setActiveEvent(null)}
            style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 8 }}
          >
            <RotateCcw size={18} color="#64748b" />
            <Text style={{ color: '#64748b', fontWeight: '700' }}>Voltar para Meus Eventos</Text>
          </TouchableOpacity>
          
          {/* Header Resumo */}
          <View style={styles.eventInfoCard}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <View>
                <Text style={styles.eventBadgeText}>{activeEvent.type.toUpperCase()}</Text>
                <Text style={styles.eventViewTitle}>{activeEvent.name}</Text>
              </View>
              <View style={styles.priceContainer}>
                <Text style={styles.totalLabel}>TOTAL DO RACHA</Text>
                <Text style={styles.totalPrice}>R$ {(activeEvent.totalAmount || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 }}>
              <View>
                <Text style={styles.subStatLabel}>POR PESSOA</Text>
                <Text style={styles.subStatValue}>
                  R$ {((activeEvent.totalAmount || 0) / (activeEvent.members?.length || 1)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.subStatLabel}>MEMBROS</Text>
                <Text style={styles.subStatValue}>{activeEvent.members?.length || 0}</Text>
              </View>
            </View>
          </View>

          {/* Members List */}
          <Text style={styles.sectionTitle}>Quem está no racha</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingBottom: 16 }}>
            {activeEvent.members?.map((m: any, i: number) => {
              const personalSpend = activeEvent.expenses?.filter(e => e.payerId === m.id).reduce((acc, curr) => acc + curr.amount, 0) || 0;
              const perPerson = (activeEvent.totalAmount || 0) / (activeEvent.members?.length || 1);
              const balance = personalSpend - perPerson;

              return (
                <View key={i} style={styles.memberCard}>
                  <View style={styles.memberAvatar}>
                    <Text style={styles.avatarText}>{m.name?.substring(0, 1).toUpperCase()}</Text>
                  </View>
                  <Text style={styles.memberName}>{m.name || 'Membro'}</Text>
                  <Text style={styles.memberSpend}>Gastou: R$ {personalSpend.toFixed(2)}</Text>
                  
                  {balance > 0 ? (
                    <Text style={{ fontSize: 10, color: '#059669', fontWeight: '800' }}>RECEBE: R$ {balance.toFixed(2)}</Text>
                  ) : balance < 0 ? (
                    <Text style={{ fontSize: 10, color: '#dc2626', fontWeight: '800' }}>DEVE: R$ {Math.abs(balance).toFixed(2)}</Text>
                  ) : (
                    <Text style={{ fontSize: 10, color: '#64748b', fontWeight: '800' }}>QUITADO</Text>
                  )}
                  
                  {m.pixKey && (
                    <TouchableOpacity 
                      onPress={() => {
                        if (Platform.OS === 'web') {
                          navigator.clipboard.writeText(m.pixKey);
                          Alert.alert('PIX Copiado', `Chave PIX de ${m.name} copiada!`);
                        } else {
                          Alert.alert('PIX de ' + m.name, m.pixKey);
                        }
                      }}
                      style={styles.pixBadge}
                    >
                      <QrCode size={10} color="#0d9488" />
                      <Text style={styles.pixText}>PIX</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}
            <TouchableOpacity 
              onPress={() => {
                const link = `${window.location.origin}${window.location.pathname}?joinEvent=${activeEvent.id}`;
                const message = `Ei! Entre no nosso racha "${activeEvent.name}" para dividirmos as compras: ${link}`;
                const url = `whatsapp://send?text=${encodeURIComponent(message)}`;
                Linking.openURL(url).catch(() => {
                  if (Platform.OS === 'web') {
                    navigator.clipboard.writeText(activeEvent.id);
                    Alert.alert('Código Copiado', `Compartilhe o código: ${activeEvent.id}`);
                  }
                });
              }}
              style={[styles.memberCard, { borderStyle: 'dashed', backgroundColor: 'transparent' }]}
            >
              <PlusCircle size={24} color="#4f46e5" />
              <Text style={[styles.memberName, { color: '#4f46e5' }]}>Convidar</Text>
            </TouchableOpacity>
          </ScrollView>

          {/* Expenses List */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
            <Text style={styles.sectionTitle}>Destaques da Compras</Text>
            <TouchableOpacity 
              onPress={() => setShowAddExpense(true)}
              style={styles.addMiniBtn}
            >
              <Plus size={16} color="white" />
              <Text style={{ color: 'white', fontWeight: '800', fontSize: 11 }}>POSTAR COMPRA</Text>
            </TouchableOpacity>
          </View>

          {activeEvent.expenses?.length === 0 ? (
            <View style={styles.emptySmall}>
              <Receipt size={32} color="#cbd5e1" />
              <Text style={styles.emptySmallText}>Ninguém postou nada ainda.</Text>
            </View>
          ) : (
            <View style={{ gap: 12, marginTop: 12 }}>
              {activeEvent.expenses?.map((e: any) => (
                <View key={e.id} style={styles.expenseRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.expenseItem}>{e.itemName}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={styles.expensePayer}>Postado por {e.payerName}</Text>
                      <Text style={{ color: '#cbd5e1' }}>•</Text>
                      <Text style={styles.expensePayer}>{e.quantity || 'Quant. não inf.'}</Text>
                    </View>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.expenseAmount}>R$ {e.amount.toFixed(2)}</Text>
                    {(e.payerId === (currentUserId || firebaseUser?.uid)) && (
                      <TouchableOpacity onPress={() => deleteExpense(e.id)}>
                        <Trash2 size={14} color="#f87171" />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Needs List */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 32 }}>
            <Text style={[styles.sectionTitle, { color: '#f97316' }]}>O que ainda falta</Text>
            <TouchableOpacity 
              onPress={() => setShowAddItemNeeded(true)}
              style={[styles.addMiniBtn, { backgroundColor: '#f97316' }]}
            >
              <Plus size={16} color="white" />
              <Text style={{ color: 'white', fontWeight: '800', fontSize: 11 }}>FALTANTE</Text>
            </TouchableOpacity>
          </View>

          {activeEvent.itemsNeeded?.length === 0 ? (
            <View style={styles.emptySmall}>
              <Package size={32} color="#cbd5e1" />
              <Text style={styles.emptySmallText}>Não há itens na lista de desejos.</Text>
            </View>
          ) : (
            <View style={styles.needsContainer}>
              {activeEvent.itemsNeeded?.map((item: string, i: number) => (
                <View key={i} style={styles.needCard}>
                  <Text style={styles.needText}>{item}</Text>
                </View>
              ))}
            </View>
          )}

          <TouchableOpacity 
            onPress={() => {
              Alert.alert('Encerrar Racha', 'Isso removerá o evento para todos. Confirmar?', [
                { text: 'Cancelar', style: 'cancel' },
                { 
                  text: 'Confirmar', 
                  onPress: async () => {
                    await updateDoc(doc(db, 'events', activeEvent.id), { status: 'closed' });
                    setActiveEvent(null);
                  }
                }
              ]);
            }}
            style={{ marginTop: 40, padding: 20, backgroundColor: '#f1f5f9', borderRadius: 20, alignItems: 'center' }}
          >
            <Text style={{ color: '#64748b', fontWeight: 'bold' }}>Finalizar Evento</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={{ flex: 1 }}>
        <View style={styles.rachaHeader}>
          <View>
            <Text style={styles.rachaTitle}>Racha & Churras</Text>
            <Text style={styles.rachaSubtitle}>Divida as compras da turma sem dor de cabeça.</Text>
          </View>
          <Flame size={40} color="#f97316" />
        </View>

        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 24 }}>
          <TouchableOpacity 
            onPress={() => setShowEventModal(true)}
            style={styles.rachaMainBtn}
          >
            <PlusCircle size={24} color="white" />
            <Text style={styles.rachaMainBtnText}>Novo Racha</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => {
              setShowEventModal(true);
              setIsJoiningEvent(true);
            }}
            style={[styles.rachaMainBtn, { backgroundColor: '#f1f5f9' }]}
          >
            <Users size={24} color="#1e293b" />
            <Text style={[styles.rachaMainBtnText, { color: '#1e293b' }]}>Entrar em um</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Seus rachas ativos</Text>
        
        {events.length === 0 ? (
          <View style={styles.emptyRacha}>
            <Flame size={48} color="#fed7aa" />
            <Text style={styles.emptyRachaTitle}>Nada rolando por aqui...</Text>
            <Text style={styles.emptyRachaText}>Crie um grupo para começar a dividir as despesas do seu próximo evento.</Text>
          </View>
        ) : (
          <View style={{ gap: 16 }}>
            {events.map(event => (
              <TouchableOpacity 
                key={event.id}
                onPress={() => setActiveEvent(event)}
                style={styles.eventCardItem}
              >
                <View style={styles.eventCardIcon}>
                  <Flame size={24} color="white" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.eventCardName}>{event.name}</Text>
                  <Text style={styles.eventCardMeta}>
                    {event.members?.length} participantes • R$ {(event.totalAmount || 0).toFixed(2)} total
                  </Text>
                </View>
                <ChevronRight size={20} color="#cbd5e1" />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    );
  };

  const sortedList = useMemo(() => {
    return [...currentList].sort((a, b) => {
      if (a.checked === b.checked) return b.addedAt - a.addedAt;
      return a.checked ? 1 : -1;
    });
  }, [currentList]);

  const recentlyBought = useMemo(() => {
    const allItems = history.flatMap(h => h.items);
    const counts: Record<string, { item: ListItem, count: number }> = {};
    
    allItems.forEach(item => {
      const key = `${item.productId}-${item.variationId}`;
      if (!counts[key]) {
        counts[key] = { item, count: 0 };
      }
      counts[key].count++;
    });

    return Object.values(counts)
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)
      .map(c => c.item);
  }, [history]);

  const exportToWhatsApp = () => {
    const unchecked = currentList.filter(i => !i.checked);
    if (unchecked.length === 0) return;

    let text = `*Minha Lista de Compras (${listType === 'monthly' ? 'Mensal' : listType === 'biweekly' ? 'Quinzenal' : 'Atual'})*\n\n`;
    
    const byCategory: Record<string, ListItem[]> = {};
    unchecked.forEach(item => {
      if (!byCategory[item.categoryName]) byCategory[item.categoryName] = [];
      byCategory[item.categoryName].push(item);
    });

    Object.entries(byCategory).forEach(([cat, items]) => {
      text += `🛒 *${cat.toUpperCase()}*\n`;
      items.forEach(item => {
        text += `✅ ${item.productName} ${item.variationName !== 'Item Avulso' ? `(${item.variationName})` : ''} — *${item.quantity}un*\n`;
      });
      text += `\n`;
    });

    text += `_Gerado por: Seu Inglês Online App (Lista de Compras)_`;

    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Erro', 'WhatsApp não está instalado.');
    });
  };

  const generateSyncCode = async () => {
    const code = btoa(JSON.stringify(currentList));
    Alert.alert('Código Gerado', 'O código de sincronização foi gerado com sucesso.');
  };

  const importSyncCode = () => {
    setPromptValue('');
    setShowPromptModal({
      title: 'Cole o código de sincronização aqui:',
      onConfirm: (code) => {
        try {
          const imported = JSON.parse(atob(code));
          setCurrentList(imported);
        } catch (e) {
          Alert.alert('Erro', 'Código inválido.');
        }
      }
    });
  };

  const getThemedStyles = () => ({
    mainContainer: [styles.mainContainer, isDarkMode && { backgroundColor: '#0f172a' }],
    mainHeader: [styles.mainHeader, isDarkMode && { backgroundColor: '#1e293b', borderBottomColor: '#334155' }],
    userGreeting: [styles.userGreeting, isDarkMode && { color: '#94a3b8' }],
    userName: [styles.userName, isDarkMode && { color: '#f1f5f9' }],
    scrollContent: [styles.scrollContent, isDarkMode && { backgroundColor: '#0f172a' }],
    sectionTitle: [styles.sectionTitle, isDarkMode && { color: '#f1f5f9' }],
    customItemCard: [styles.customItemCard, isDarkMode && { backgroundColor: '#1e293b', borderColor: '#334155' }],
    customInput: [styles.customInput, isDarkMode && { backgroundColor: '#0f172a', borderColor: '#334155', color: 'white' }],
    categoryCard: [styles.categoryCard, isDarkMode && { backgroundColor: '#1e293b', borderColor: '#334155' }],
    categoryName: [styles.categoryName, isDarkMode && { color: '#f1f5f9' }],
    productName: [styles.productName, isDarkMode && { color: '#f1f5f9' }],
    recentItem: [styles.recentItem, isDarkMode && { backgroundColor: '#1e293b' }],
    recentItemName: [styles.recentItemName, isDarkMode && { color: '#f1f5f9' }],
    customItemRow: { flexDirection: 'row', gap: 12 },
    toggleContainer: [styles.toggleContainer, isDarkMode && { backgroundColor: '#1e293b' }],
    toggleBtn: [styles.toggleBtn, isDarkMode && { backgroundColor: 'transparent' }],
    toggleText: [styles.toggleText, isDarkMode && { color: '#94a3b8' }],
    listIndicator: { backgroundColor: isDarkMode ? '#1e293b' : '#f8fafc', paddingHorizontal: 20, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: isDarkMode ? '#334155' : '#f1f5f9', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    listIndicatorText: { fontSize: 12, fontWeight: '700', color: isDarkMode ? '#94a3b8' : '#64748b', textTransform: 'uppercase', letterSpacing: 0.5 },
    pageTitle: [styles.pageTitle, isDarkMode && { color: '#f1f5f9' }],
    productItem: [styles.productItem, isDarkMode && { backgroundColor: '#1e293b' }],
    productNameShop: [styles.productName, isDarkMode && { color: '#f1f5f9' }],
    emptyText: [styles.emptyText, isDarkMode && { color: '#94a3b8' }],
    actionBtnSmall: [styles.actionBtnSmall, isDarkMode && { backgroundColor: '#1e293b', borderColor: '#334155' }],
    badge: [styles.badge, isDarkMode && { backgroundColor: '#312e81' }],
    badgeText: [styles.badgeText, isDarkMode && { color: '#e0e7ff' }],
    checkoutBtn: [styles.checkoutBtn, isDarkMode && { backgroundColor: '#4338ca' }],
    historyCard: [styles.historyCard, isDarkMode && { backgroundColor: '#1e293b', borderColor: '#334155' }],
    historyDate: [styles.historyDate, isDarkMode && { color: '#f1f5f9' }],
    historyTotal: [styles.historyTotal, isDarkMode && { color: '#f1f5f9' }],
    typeBadge: [styles.typeBadge, isDarkMode && { backgroundColor: '#0f172a' }],
    typeBadgeText: [styles.typeBadgeText, isDarkMode && { color: '#94a3b8' }],
    modalContent: [styles.modalContent, isDarkMode && { backgroundColor: '#0f172a' }],
    modalTitle: [styles.modalTitle, isDarkMode && { color: '#f1f5f9' }],
    modalSubtitle: [styles.modalSubtitle, isDarkMode && { color: '#94a3b8' }],
    tabBar: [styles.tabBar, isDarkMode && { backgroundColor: '#1e293b', borderTopColor: '#334155' }],
    tabLabel: [styles.tabLabel, isDarkMode && { color: '#475569' }],
  });

  const themed = getThemedStyles();

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: '#4f46e5', alignItems: 'center', justifyContent: 'center' }]}>
        <ShoppingCart size={64} color="white" />
        <Text style={{ color: 'white', marginTop: 24, fontSize: 18, fontWeight: '700' }}>Carregando...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={[styles.mainContainer, { backgroundColor: '#4f46e5' }]}>
        <StatusBar barStyle="light-content" />
        <View style={styles.headerBg} />
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView 
            contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingVertical: 60 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={true}
          >
            <View style={styles.card}>
              <View style={styles.iconContainer}>
                <ShoppingCart size={48} color="white" />
              </View>
              
              <Text style={styles.title}>
                Minha Lista
              </Text>
              <Text style={styles.subtitle}>
                Organize suas compras em família de forma simples e rápida.
              </Text>
              
              <View style={{ gap: 16 }}>
                {Platform.OS === 'web' && (
                  <TouchableOpacity 
                    onPress={handleLogin}
                    activeOpacity={0.8}
                    style={[styles.button, { backgroundColor: 'white', borderWidth: 2, borderColor: '#e2e8f0', shadowColor: '#000' }]}
                    accessibilityRole="button"
                    accessibilityLabel="Entrar com Google"
                  >
                    <Text style={[styles.buttonText, { color: '#0f172a' }]}>Entrar com Google</Text>
                  </TouchableOpacity>
                )}

                <View style={styles.divider} />

                <View style={{ gap: 12 }}>
                  <View>
                    <Text style={styles.inputLabel}>Qual seu nome?</Text>
                    <TextInput 
                      value={userNameInput}
                      onChangeText={setUserNameInput}
                      placeholder="Ex: Vovô João"
                      placeholderTextColor="#94a3b8"
                      style={styles.input}
                    />
                  </View>

                  <View style={styles.loginTabs}>
                    <TouchableOpacity 
                      onPress={() => setLoginMode('email')}
                      style={[styles.loginTab, loginMode === 'email' && styles.loginTabActive]}
                    >
                      <Mail size={16} color={loginMode === 'email' ? 'white' : '#64748b'} />
                      <Text style={[styles.loginTabText, loginMode === 'email' && styles.loginTabTextActive]}>E-mail</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      onPress={() => setLoginMode('phone')}
                      style={[styles.loginTab, loginMode === 'phone' && styles.loginTabActive]}
                    >
                      <Phone size={16} color={loginMode === 'phone' ? 'white' : '#64748b'} />
                      <Text style={[styles.loginTabText, loginMode === 'phone' && styles.loginTabTextActive]}>WhatsApp</Text>
                    </TouchableOpacity>
                  </View>

                  {loginMode === 'email' ? (
                    <View>
                      <Text style={styles.inputLabel}>Seu E-mail</Text>
                      <TextInput 
                        value={userEmailInput}
                        onChangeText={setUserEmailInput}
                        placeholder="exemplo@email.com"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        placeholderTextColor="#94a3b8"
                        style={styles.input}
                      />
                    </View>
                  ) : (
                    <View>
                      <Text style={styles.inputLabel}>Seu WhatsApp</Text>
                      <TextInput 
                        value={userPhoneInput}
                        onChangeText={setUserPhoneInput}
                        placeholder="(00) 00000-0000"
                        keyboardType="phone-pad"
                        placeholderTextColor="#94a3b8"
                        style={styles.input}
                      />
                    </View>
                  )}
                </View>
                
                <TouchableOpacity 
                  onPress={handleCustomLogin}
                  activeOpacity={0.8}
                  style={[styles.button, (!userNameInput.trim() || (loginMode === 'email' ? !userEmailInput : !userPhoneInput)) && styles.buttonDisabled]}
                  disabled={!userNameInput.trim() || (loginMode === 'email' ? !userEmailInput : !userPhoneInput)}
                  accessibilityRole="button"
                  accessibilityLabel="Começar Agora"
                >
                  <Text style={styles.buttonText}>Acessar Minha Lista</Text>
                  <ArrowRight size={24} color="white" />
                </TouchableOpacity>
              </View>
            </View>
            
            <View style={styles.footer}>
              <View style={styles.footerBadge}>
                <Text style={styles.footerText}>
                  Sua lista sincronizada em todos os aparelhos
                </Text>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    );
  }

  return (
    <View style={themed.mainContainer}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />
      
      {/* Header */}
      <View style={themed.mainHeader}>
        <View style={styles.headerRow}>
          <View style={styles.userInfo}>
            <View style={styles.userIconBg}>
              <User size={20} color="white" />
            </View>
            <View>
              <Text style={themed.userGreeting}>Olá,</Text>
              <Text style={themed.userName}>{user}</Text>
            </View>
          </View>
            <View style={styles.headerActions}>
              <TouchableOpacity onPress={toggleDarkMode} style={styles.headerActionBtn}>
                {isDarkMode ? <Sun size={20} color="#facc15" /> : <Moon size={20} color="white" />}
              </TouchableOpacity>
              {(sharedListId || familyId) && (
                <View style={styles.syncBadge}>
                  <View style={[styles.syncDot, isSyncing && styles.syncDotActive]} />
                  <Text style={styles.syncText}>{familyId ? 'Família' : 'Online'}</Text>
                </View>
              )}
              <TouchableOpacity 
                onPress={() => setShowShareModal(true)}
              style={styles.headerActionBtn}
              accessibilityRole="button"
              accessibilityLabel="Compartilhar lista"
            >
              <Share2 size={20} color="white" />
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => setShowFamilyModal(true)}
              style={styles.headerActionBtn}
              accessibilityRole="button"
              accessibilityLabel="Grupo familiar"
            >
              <User size={20} color="white" />
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => setShowHelpModal(true)}
              style={[styles.headerActionBtn, { backgroundColor: '#f1f5f9' }]}
              accessibilityRole="button"
              accessibilityLabel="Ajuda e guia"
            >
              <HelpCircle size={20} color="#4f46e5" />
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={handleLogout}
              style={styles.headerActionBtn}
              accessibilityRole="button"
              accessibilityLabel="Sair do aplicativo"
            >
              <LogOut size={20} color="#fecaca" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Active List Indicator */}
      <View style={themed.listIndicator}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: (familyId || sharedListId) ? '#22c55e' : '#94a3b8' }} />
          <Text style={themed.listIndicatorText}>
            {familyId ? `Lista: ${familyData?.name || 'Carregando...'}` : sharedListId ? 'Lista Compartilhada' : 'Lista Pessoal'}
          </Text>
          {isUserPro && familyId && (
            <View style={{ backgroundColor: '#facc15', paddingHorizontal: 6, paddingVertical: 1, borderRadius: 4 }}>
              <Text style={{ fontSize: 9, fontWeight: '900', color: '#854d0e' }}>PRO</Text>
            </View>
          )}
        </View>
        {(familyId || sharedListId) && (
          <TouchableOpacity onPress={() => switchFamily(null)}>
            <Text style={{ fontSize: 11, color: '#4f46e5', fontWeight: '600' }}>Voltar para Pessoal</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Main Content */}
      <ScrollView 
        style={themed.scrollContent} 
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 60 }}
        showsVerticalScrollIndicator={true}
        keyboardShouldPersistTaps="handled"
      >
        {activeTab === 'build' && (
          <View style={{ gap: 24 }}>
            {/* Custom Item Addition */}
            <View style={themed.customItemCard}>
              <Text style={themed.sectionTitle}>Item não encontrado? Adicione aqui:</Text>
              <View style={themed.customItemRow}>
                <TextInput
                  value={customItemName}
                  onChangeText={setCustomItemName}
                  placeholder="Ex: Pão de Alho Especial"
                  placeholderTextColor="#94a3b8"
                  style={themed.customInput}
                />
                <TouchableOpacity 
                  onPress={addCustomItem}
                  disabled={!customItemName.trim()}
                  style={[styles.customAddBtn, !customItemName.trim() && styles.customAddBtnDisabled]}
                >
                  <Plus size={24} color="white" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Recurrence Section */}
            {recentlyBought.length > 0 && (
              <View>
                <View style={styles.sectionHeader}>
                  <Clock size={14} color="#4f46e5" />
                  <Text style={themed.sectionTitle}>Comprados Recentemente</Text>
                </View>
                <View style={styles.recentGrid}>
                  {recentlyBought.map((item) => (
                    <TouchableOpacity
                      key={`${item.productId}-${item.variationId}`}
                      onPress={() => {
                        const product = CATALOG.flatMap(c => c.products).find(p => p.id === item.productId);
                        const variation = product?.variations.find(v => v.id === item.variationId);
                        if (product && variation) addItem(product, variation, item.categoryName);
                      }}
                      style={themed.recentItem}
                    >
                      <Text style={themed.recentItemName} numberOfLines={1}>{item.productName}</Text>
                      <Text style={styles.recentItemVar} numberOfLines={1}>{item.variationName}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* List Type Toggle */}
            <View>
              <View style={themed.toggleContainer}>
                {(['custom', 'biweekly', 'monthly'] as const).map((type) => (
                  <TouchableOpacity
                    key={type}
                    onPress={() => setListType(type)}
                    style={[
                      themed.toggleBtn,
                      listType === type && styles.toggleBtnActive
                    ]}
                  >
                    <Text style={[
                      themed.toggleText,
                      listType === type && styles.toggleTextActive
                    ]}>
                      {type === 'custom' ? 'Atual' : type === 'biweekly' ? 'Quinzenal' : 'Mensal'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {familyId && (
                <TouchableOpacity 
                  onPress={() => setSyncWithFamily(!syncWithFamily)}
                  style={styles.familySyncToggle}
                >
                  <View style={[styles.customCheckbox, syncWithFamily && styles.customCheckboxActive]}>
                    {syncWithFamily && <CheckCircle2 size={14} color="white" />}
                  </View>
                  <Text style={styles.familySyncText}>Sincronizar esta lista com a Família</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Catalog */}
            <View style={{ gap: 16 }}>
              <Text style={themed.sectionTitle}>Categorias</Text>
              {CATALOG.map((category) => {
                const Icon = IconMap[category.icon] || Package;
                const isExpanded = expandedCategory === category.id;
                
                return (
                  <View key={category.id} style={themed.categoryCard}>
                    <TouchableOpacity 
                      onPress={() => setExpandedCategory(isExpanded ? null : category.id)}
                      style={styles.categoryHeader}
                      accessibilityRole="button"
                      accessibilityLabel={`Categoria ${category.name}`}
                      accessibilityHint="Toque para ver os produtos"
                    >
                      <View style={styles.categoryInfo}>
                        <View style={[styles.categoryIcon, isExpanded && styles.categoryIconActive]}>
                          <Icon size={24} color={isExpanded ? 'white' : '#4f46e5'} />
                        </View>
                        <Text style={themed.categoryName}>{category.name}</Text>
                      </View>
                      {isExpanded ? <ChevronDown size={24} color="#cbd5e1" /> : <ChevronRight size={24} color="#cbd5e1" />}
                    </TouchableOpacity>
                    
                    {isExpanded && (
                      <View style={styles.productList}>
                        {category.products.map((product) => (
                          <TouchableOpacity
                            key={product.id}
                            onPress={() => setSelectedProduct(product)}
                            style={themed.productItem}
                          >
                            <Text style={themed.productName}>{product.name}</Text>
                            <View style={styles.productAddIcon}>
                              <Plus size={20} color="#4f46e5" />
                            </View>
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {activeTab === 'shop' && (
          <View style={{ gap: 16 }}>
            <View style={styles.shopHeader}>
              <View>
                <Text style={themed.pageTitle}>Carrinho</Text>
                <View style={[styles.badge, { alignSelf: 'flex-start' }]}>
                  <Text style={styles.badgeText}>
                    {currentList.filter(i => i.checked).length} / {currentList.length}
                  </Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity 
                  onPress={clearCheckedItems}
                  style={themed.actionBtnSmall}
                  accessibilityLabel="Limpar itens marcados"
                >
                  <RotateCcw size={16} color="#4f46e5" />
                  <Text style={styles.actionBtnTextSmall}>Marcados</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={clearFullList}
                  style={[styles.actionBtnSmall, { borderColor: '#ef4444' }]}
                  accessibilityLabel="Limpar tudo"
                >
                  <Trash2 size={16} color="#ef4444" />
                  <Text style={[styles.actionBtnTextSmall, { color: '#ef4444' }]}>Tudo</Text>
                </TouchableOpacity>
              </View>
            </View>

            {currentList.length === 0 ? (
              <View style={styles.emptyContainer}>
                <View style={styles.emptyIcon}>
                  <ShoppingCart size={40} color="#cbd5e1" />
                </View>
                <Text style={themed.emptyText}>Lista vazia</Text>
                <TouchableOpacity 
                  onPress={() => setActiveTab('build')}
                  style={styles.emptyBtn}
                >
                  <Text style={styles.emptyBtnText}>Montar agora</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={{ gap: 12 }}>
                {sortedList.map((item) => (
                  <View
                    key={item.id}
                    style={[
                      styles.cartItem,
                      item.checked && styles.cartItemChecked
                    ]}
                  >
                    <TouchableOpacity 
                      onPress={() => toggleItem(item.id)}
                      style={[
                        styles.checkbox,
                        item.checked && styles.checkboxChecked
                      ]}
                    >
                      {item.checked && <CheckCircle2 size={20} color="white" />}
                    </TouchableOpacity>
                    
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.cartItemName, item.checked && styles.cartItemTextChecked]}>
                        {item.productName}
                      </Text>
                      <Text style={styles.cartItemSub}>{item.variationName} • {item.categoryName}</Text>
                    </View>
                    
                    <View style={styles.qtyControl}>
                      <TouchableOpacity 
                        onPress={() => updateQuantity(item.id, -1)}
                        style={styles.qtyBtn}
                      >
                        <Minus size={16} color="#475569" />
                      </TouchableOpacity>
                      <Text style={styles.qtyText}>{item.quantity}</Text>
                      <TouchableOpacity 
                        onPress={() => updateQuantity(item.id, 1)}
                        style={styles.qtyBtn}
                      >
                        <Plus size={16} color="#475569" />
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity 
                      onPress={() => removeItem(item.id)}
                      style={{ padding: 8 }}
                      accessibilityLabel="Remover item"
                    >
                      <Trash2 size={24} color="#cbd5e1" />
                    </TouchableOpacity>
                  </View>
                ))}
                
                <TouchableOpacity
                  onPress={() => setShowCheckoutModal(true)}
                  style={styles.checkoutBtn}
                >
                  <CheckCircle2 size={24} color="white" />
                  <Text style={styles.checkoutBtnText}>Finalizar Compra</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {activeTab === 'history' && (
          <View style={{ gap: 16 }}>
            <Text style={styles.pageTitle}>Histórico</Text>
            {history.length === 0 ? (
              <View style={styles.emptyContainer}>
                <HistoryIcon size={64} color="#f1f5f9" />
                <Text style={styles.emptyHintText}>Nenhuma compra registrada</Text>
              </View>
            ) : (
              history.map((list) => (
                <View key={list.id} style={styles.historyCard}>
                  <View style={styles.historyCardHeader}>
                    <View>
                      <Text style={styles.historyDate}>
                        {new Date(list.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}
                      </Text>
                      <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                        <View style={styles.typeBadge}>
                          <Text style={styles.typeBadgeText}>
                            {list.type === 'monthly' ? 'Mensal' : list.type === 'biweekly' ? 'Quinzenal' : 'Avulsa'}
                          </Text>
                        </View>
                        <View style={styles.countBadge}>
                          <Text style={styles.countBadgeText}>
                            {list.items.length} itens
                          </Text>
                        </View>
                      </View>
                    </View>
                    {list.totalValue ? (
                      <Text style={styles.historyTotal}>R$ {list.totalValue.toFixed(2)}</Text>
                    ) : null}
                  </View>
                  
                  {list.paymentMethod && (
                    <View style={styles.paymentInfo}>
                      <Wallet size={16} color="#94a3b8" />
                      <Text style={styles.paymentText}>{list.paymentMethod}</Text>
                    </View>
                  )}

                  <TouchableOpacity 
                    onPress={() => {
                      setShowConfirmModal({
                        title: 'Deseja carregar esta lista para o carrinho atual?',
                        onConfirm: () => {
                          setCurrentList(list.items.map(i => ({ ...i, checked: false, id: Math.random().toString(36).substr(2, 9) })));
                          setActiveTab('shop');
                        }
                      });
                    }}
                    style={styles.repeatBtn}
                  >
                    <Text style={styles.repeatBtnText}>Repetir esta lista</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        )}
        {activeTab === 'reports' && renderReports()}
        {activeTab === 'racha' && renderRacha()}
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.tabBar}>
        <TouchableOpacity 
          onPress={() => setActiveTab('build')}
          style={[styles.tabItem, activeTab === 'build' && styles.tabItemActive]}
          accessibilityRole="tab"
          accessibilityLabel="Aba de montagem da lista"
        >
          <PlusCircle size={28} color={activeTab === 'build' ? '#4f46e5' : '#cbd5e1'} />
          <Text style={[styles.tabLabel, activeTab === 'build' && styles.tabLabelActive]}>Montar</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          onPress={() => setActiveTab('shop')}
          style={[styles.tabItem, activeTab === 'shop' && styles.tabItemActive]}
          accessibilityRole="tab"
          accessibilityLabel="Aba do carrinho de compras"
        >
          <View>
            <ShoppingCart size={28} color={activeTab === 'shop' ? '#4f46e5' : '#cbd5e1'} />
            {currentList.length > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{currentList.length}</Text>
              </View>
            )}
          </View>
          <Text style={[styles.tabLabel, activeTab === 'shop' && styles.tabLabelActive]}>Carrinho</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={() => setActiveTab('reports')}
          style={[styles.tabItem, activeTab === 'reports' && styles.tabItemActive]}
          accessibilityRole="tab"
          accessibilityLabel="Aba de relatórios e estatísticas"
        >
          <BarChartIcon size={28} color={activeTab === 'reports' ? '#4f46e5' : '#cbd5e1'} />
          <Text style={[styles.tabLabel, activeTab === 'reports' && styles.tabLabelActive]}>Gráficos</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          onPress={() => setActiveTab('history')}
          style={[styles.tabItem, activeTab === 'history' && styles.tabItemActive]}
          accessibilityRole="tab"
          accessibilityLabel="Aba de histórico de compras"
        >
          <HistoryIcon size={28} color={activeTab === 'history' ? '#4f46e5' : '#cbd5e1'} />
          <Text style={[styles.tabLabel, activeTab === 'history' && styles.tabLabelActive]}>Histórico</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={() => setActiveTab('racha')}
          style={[styles.tabItem, activeTab === 'racha' && styles.tabItemActive]}
          accessibilityRole="tab"
          accessibilityLabel="Aba de racha e churrasco"
        >
          <Flame size={28} color={activeTab === 'racha' ? '#f97316' : '#cbd5e1'} />
          <Text style={[styles.tabLabel, activeTab === 'racha' && styles.tabLabelActive]}>Racha</Text>
        </TouchableOpacity>
      </View>

      {/* Family Modal */}
      <Modal visible={showFamilyModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Grupo Familiar</Text>
              <TouchableOpacity onPress={() => setShowFamilyModal(false)}>
                <X size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 500 }}>
              {/* Family Selector */}
              <View style={{ marginBottom: 24 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <Text style={styles.modalSubtitle}>Seus Grupos</Text>
                  <TouchableOpacity onPress={() => setShowPromptModal({ title: 'Criar Novo Grupo', onConfirm: (val) => createFamily(val) })}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <PlusCircle size={16} color="#4f46e5" />
                      <Text style={{ fontSize: 13, color: '#4f46e5', fontWeight: '600' }}>Criar</Text>
                    </View>
                  </TouchableOpacity>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingVertical: 8 }}>
                  <TouchableOpacity 
                    onPress={() => switchFamily(null)}
                    style={[styles.familyTab, !familyId && styles.familyTabActive, !familyId && { backgroundColor: '#4f46e5' }]}
                  >
                    <User size={14} color={!familyId ? 'white' : '#64748b'} />
                    <Text style={[styles.familyTabText, !familyId && styles.familyTabTextActive, !familyId && { color: 'white' }]}>Pessoal (Local)</Text>
                  </TouchableOpacity>
                  {familyIds.map(fid => {
                    const data = allFamiliesData[fid];
                    const isActive = familyId === fid;
                    return (
                      <TouchableOpacity 
                        key={fid}
                        onPress={() => switchFamily(fid)}
                        style={[
                          styles.familyTab, 
                          isActive && styles.familyTabActive
                        ]}
                      >
                        {data?.image ? (
                          <Image source={{ uri: data.image }} style={{ width: 16, height: 16, borderRadius: 8, marginRight: 4 }} />
                        ) : (
                          <Users size={14} color={isActive ? 'white' : '#64748b'} />
                        )}
                        <Text style={[styles.familyTabText, isActive && styles.familyTabTextActive]}>
                          {data?.name || 'Carregando...'}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              {familyId ? (
                <View>
                  <View style={[styles.familyInfoCard, isDarkMode && { backgroundColor: '#312e81' }]}>
                    <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
                      <TouchableOpacity onPress={updateFamilyPhoto}>
                        {familyData?.image ? (
                          <Image source={{ uri: familyData.image }} style={{ width: 64, height: 64, borderRadius: 32 }} />
                        ) : (
                          <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}>
                            <Camera size={30} color="white" />
                          </View>
                        )}
                      </TouchableOpacity>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.familyGroupName, { fontSize: 22 }]}>{familyData?.name || 'Sua Família'}</Text>
                        <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13 }}>{familyData?.members?.length || 0} membros</Text>
                      </View>
                    </View>
                    
                    <View style={{ marginTop: 24, padding: 16, backgroundColor: isDarkMode ? 'rgba(0,0,0,0.2)' : '#f1f5f9', borderRadius: 20 }}>
                      <Text style={{ fontSize: 13, color: '#64748b', fontWeight: '800', marginBottom: 8, textAlign: 'center' }}>CÓDIGO DE ACESSO:</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                        <View style={styles.codeBadge}>
                          <Text style={styles.codeText}>{familyId}</Text>
                        </View>
                        <TouchableOpacity 
                          onPress={() => {
                            if (Platform.OS === 'web') {
                              navigator.clipboard.writeText(familyId || '');
                              Alert.alert('Copiado', 'Código copiado para a área de transferência!');
                            } else {
                              Alert.alert('Código para Família', familyId || '');
                            }
                          }}
                          style={styles.copyBtn}
                        >
                          <Copy size={18} color="#4f46e5" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>

                  <Text style={styles.modalSubtitle}>Convidar Membro</Text>
                  <View style={{ gap: 12, marginBottom: 24 }}>
                    <TextInput
                      placeholder="Nome do membro"
                      value={inviteName}
                      onChangeText={setInviteName}
                      style={styles.input}
                    />
                    <TextInput
                      placeholder="WhatsApp (com DDD)"
                      keyboardType="phone-pad"
                      value={inviteIdentifier}
                      onChangeText={setInviteIdentifier}
                      style={styles.input}
                    />
                    <TouchableOpacity 
                      onPress={inviteToFamily}
                      style={styles.confirmBtn}
                    >
                      <Send size={20} color="white" />
                      <Text style={styles.confirmBtnText}>Convidar via WhatsApp</Text>
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.modalSubtitle}>Membros no app</Text>
                  <View style={{ gap: 8 }}>
                    {familyData?.members?.map((m: string, i: number) => (
                      <View key={i} style={styles.memberRow}>
                        <User size={16} color="#4f46e5" />
                        <Text style={styles.memberText}>{m}</Text>
                      </View>
                    ))}
                  </View>

                  <TouchableOpacity 
                    onPress={leaveFamily}
                    style={[styles.shareBtn, { backgroundColor: '#fee2e2', marginTop: 32 }]}
                  >
                    <LogOut size={20} color="#dc2626" />
                    <Text style={[styles.shareBtnText, { color: '#991b1b' }]}>Sair do Grupo Ativo</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={{ gap: 24 }}>
                  <View>
                    <Text style={styles.modalSubtitle}>Criar Novo Grupo</Text>
                    <TextInput
                      placeholder="Ex: Família Silva"
                      value={promptValue}
                      onChangeText={setPromptValue}
                      style={styles.input}
                    />
                    <TouchableOpacity 
                      onPress={() => createFamily(promptValue)}
                      style={[styles.confirmBtn, { marginTop: 12 }]}
                    >
                      <Plus size={20} color="white" />
                      <Text style={styles.confirmBtnText}>Criar Grupo</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.divider} />

                  <View>
                    <Text style={styles.modalSubtitle}>Entrar em Grupo Existente</Text>
                    <TextInput
                      placeholder="Cole o código aqui"
                      value={promptValue}
                      onChangeText={setPromptValue}
                      style={[styles.input, { textTransform: 'uppercase' }]}
                      autoCapitalize="characters"
                    />
                    <TouchableOpacity 
                      onPress={() => joinFamily(promptValue)}
                      style={[styles.shareBtn, { marginTop: 12, backgroundColor: '#f0f9ff' }]}
                    >
                      <Text style={{ color: '#0369a1', fontWeight: 'bold' }}>Entrar via Código</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
      <Modal visible={!!selectedProduct} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selectedProduct?.name}</Text>
              <TouchableOpacity 
                onPress={() => { 
                  setSelectedProduct(null); 
                  setSelectedVariation(null);
                  setTempQuantity(1); 
                }} 
                style={styles.modalCloseBtn}
                accessibilityRole="button"
                accessibilityLabel="Fechar"
              >
                <X size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            <View style={[styles.qtyPanel, { marginBottom: 20 }]}>
              <Text style={styles.qtyPanelLabel}>Quantidade:</Text>
              <View style={styles.qtyPanelControl}>
                <TouchableOpacity 
                  onPress={() => setTempQuantity(prev => Math.max(1, prev - 1))}
                  style={styles.qtyPanelBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Diminuir quantidade"
                >
                  <Minus size={24} color="#4f46e5" />
                </TouchableOpacity>
                <Text style={styles.qtyPanelText}>{tempQuantity}</Text>
                <TouchableOpacity 
                  onPress={() => setTempQuantity(prev => prev + 1)}
                  style={styles.qtyPanelBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Aumentar quantidade"
                >
                  <Plus size={24} color="#4f46e5" />
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.modalSubtitle}>Escolha o tipo:</Text>
            <ScrollView style={{ maxHeight: 200, marginBottom: 20 }}>
              <View style={{ gap: 8 }}>
                {selectedProduct?.variations.map((v) => {
                  const isSelected = selectedVariation?.id === v.id;
                  return (
                    <TouchableOpacity
                      key={v.id}
                      onPress={() => setSelectedVariation(v)}
                      style={[
                        styles.variationBtn,
                        isSelected && { borderColor: '#4f46e5', backgroundColor: '#f5f3ff', borderWidth: 2 }
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={`Selecionar ${v.name}`}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={[
                          styles.variationBtnText,
                          isSelected && { color: '#4f46e5', fontWeight: 'bold' }
                        ]}>{v.name}</Text>
                      </View>
                      {isSelected ? (
                        <CheckCircle2 size={24} color="#4f46e5" />
                      ) : (
                        <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#cbd5e1' }} />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <TouchableOpacity
              onPress={() => {
                if (!selectedVariation) {
                  Alert.alert('Atenção', 'Selecione um tipo antes de adicionar.');
                  return;
                }
                const category = CATALOG.find(c => c.products.some(p => p.id === selectedProduct?.id));
                if (category && selectedProduct && selectedVariation) {
                  addItem(selectedProduct, selectedVariation, category.name, tempQuantity);
                }
              }}
              style={[
                styles.shareBtn,
                { paddingVertical: 14, backgroundColor: selectedVariation ? '#4f46e5' : '#cbd5e1' }
              ]}
              disabled={!selectedVariation}
            >
              <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>Adicionar à Lista</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Checkout Modal */}
      <Modal visible={showCheckoutModal} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContentFull}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Resumo da Compra</Text>
                <TouchableOpacity 
                  onPress={() => setShowCheckoutModal(false)} 
                  style={styles.modalCloseBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Fechar"
                >
                  <X size={24} color="#64748b" />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={{ marginBottom: 24 }}>
                  <Text style={styles.modalSubtitle}>Valor Total (R$)</Text>
                  <TextInput 
                    keyboardType="numeric"
                    value={totalValue}
                    onChangeText={setTotalValue}
                    placeholder="0,00"
                    style={styles.totalInput}
                    accessibilityLabel="Valor total da compra"
                  />
                </View>

                <View style={{ marginBottom: 32 }}>
                  <Text style={styles.modalSubtitle}>Forma de Pagamento</Text>
                  <View style={styles.paymentGrid}>
                    {PAYMENT_METHODS.map((method) => {
                      const Icon = method.icon;
                      const isSelected = paymentMethod === method.name;
                      return (
                        <TouchableOpacity
                          key={method.id}
                          onPress={() => setPaymentMethod(method.name)}
                          style={[
                            styles.paymentBtn,
                            isSelected && styles.paymentBtnActive
                          ]}
                          accessibilityRole="radio"
                          accessibilityState={{ selected: isSelected }}
                        >
                          <Icon size={24} color={isSelected ? '#4f46e5' : '#94a3b8'} />
                          <Text style={[
                            styles.paymentBtnLabel,
                            isSelected && styles.paymentBtnLabelActive
                          ]}>
                            {method.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                <TouchableOpacity
                  onPress={finishList}
                  disabled={!paymentMethod}
                  style={[
                    styles.confirmBtn,
                    !paymentMethod && styles.confirmBtnDisabled
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Confirmar e Salvar compra"
                >
                  <Text style={[
                    styles.confirmBtnText,
                    !paymentMethod && styles.confirmBtnTextDisabled
                  ]}>
                    Confirmar e Salvar
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Share Modal */}
      <Modal visible={showShareModal} transparent animationType="fade">
        <View style={styles.centerOverlay}>
          <View style={styles.promptCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitleSmall}>Compartilhar</Text>
              <TouchableOpacity 
                onPress={() => setShowShareModal(false)}
                accessibilityRole="button"
                accessibilityLabel="Fechar"
              >
                <X size={24} color="#cbd5e1" />
              </TouchableOpacity>
            </View>
            <View style={{ gap: 16 }}>
              {sharedListId ? (
                <>
                  <TouchableOpacity 
                    onPress={() => { copyShareLink(); setShowShareModal(false); }}
                    style={[styles.shareBtn, { backgroundColor: '#e0f2fe' }]}
                    accessibilityRole="button"
                    accessibilityLabel="Copiar link da lista"
                  >
                    <Copy size={24} color="#0284c7" />
                    <Text style={[styles.shareBtnText, { color: '#0369a1' }]}>Copiar Link (Web)</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    onPress={() => { stopSharing(); setShowShareModal(false); }}
                    style={[styles.shareBtn, { backgroundColor: '#fee2e2' }]}
                    accessibilityRole="button"
                    accessibilityLabel="Parar compartilhamento"
                  >
                    <LogOut size={24} color="#dc2626" />
                    <Text style={[styles.shareBtnText, { color: '#991b1b' }]}>Parar Sincronização</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity 
                  onPress={() => { createSharedList(); setShowShareModal(false); }}
                  style={[styles.shareBtn, { backgroundColor: '#f0f9ff' }]}
                  accessibilityRole="button"
                  accessibilityLabel="Ativar sincronização online"
                >
                  <Share2 size={24} color="#0ea5e9" />
                  <Text style={[styles.shareBtnText, { color: '#0369a1' }]}>Ativar Sincronização Online</Text>
                </TouchableOpacity>
              )}
              
              <TouchableOpacity 
                onPress={() => { exportToWhatsApp(); setShowShareModal(false); }}
                style={[styles.shareBtn, { backgroundColor: '#ecfdf5' }]}
                accessibilityRole="button"
                accessibilityLabel="Exportar para WhatsApp"
              >
                <Send size={24} color="#059669" />
                <Text style={[styles.shareBtnText, { color: '#047857' }]}>WhatsApp</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => { generateSyncCode(); setShowShareModal(false); }}
                style={[styles.shareBtn, { backgroundColor: '#eef2ff' }]}
                accessibilityRole="button"
                accessibilityLabel="Gerar código de sincronização"
              >
                <Copy size={24} color="#4f46e5" />
                <Text style={[styles.shareBtnText, { color: '#4338ca' }]}>Gerar Código</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => { importSyncCode(); setShowShareModal(false); }}
                style={[styles.shareBtn, { backgroundColor: '#f8fafc' }]}
                accessibilityRole="button"
                accessibilityLabel="Importar código de sincronização"
              >
                <Download size={24} color="#475569" />
                <Text style={[styles.shareBtnText, { color: '#334155' }]}>Importar Código</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Help & Guide Modal */}
      <Modal
        visible={showHelpModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowHelpModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '85%' }]}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={[styles.iconContainer, { width: 40, height: 40, marginBottom: 0, shadowOpacity: 0 }]}>
                  <HelpCircle size={24} color="white" />
                </View>
                <Text style={styles.modalTitle}>Guia e Ajuda</Text>
              </View>
              <TouchableOpacity 
                onPress={() => setShowHelpModal(false)}
                style={styles.closeBtn}
              >
                <X size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            <View style={[styles.loginTabs, { paddingHorizontal: 20 }]}>
              <TouchableOpacity 
                onPress={() => setHelpTab('docs')}
                style={[styles.loginTab, helpTab === 'docs' && styles.loginTabActive]}
              >
                <BookOpen size={16} color={helpTab === 'docs' ? 'white' : '#64748b'} />
                <Text style={[styles.loginTabText, helpTab === 'docs' && styles.loginTabTextActive]}>Guia</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => setHelpTab('biz')}
                style={[styles.loginTab, helpTab === 'biz' && styles.loginTabActive]}
              >
                <DollarSign size={16} color={helpTab === 'biz' ? 'white' : '#64748b'} />
                <Text style={[styles.loginTabText, helpTab === 'biz' && styles.loginTabTextActive]}>Negócio</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => setHelpTab('family')}
                style={[styles.loginTab, helpTab === 'family' && styles.loginTabActive]}
              >
                <Lock size={16} color={helpTab === 'family' ? 'white' : '#64748b'} />
                <Text style={[styles.loginTabText, helpTab === 'family' && styles.loginTabTextActive]}>Segurança</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => setHelpTab('install')}
                style={[styles.loginTab, helpTab === 'install' && styles.loginTabActive]}
              >
                <Download size={16} color={helpTab === 'install' ? 'white' : '#64748b'} />
                <Text style={[styles.loginTabText, helpTab === 'install' && styles.loginTabTextActive]}>App</Text>
              </TouchableOpacity>
            </View>

            {!isUserPro && familyId && (
              <View style={{ margin: 20, padding: 16, backgroundColor: '#fff7ed', borderRadius: 12, borderLevel: 1, borderColor: '#ffedd5', borderWidth: 1, flexDirection: 'row', gap: 12 }}>
                <DollarSign size={20} color="#c2410c" />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: '#9a3412' }}>Plano Profissional Pendente</Text>
                  <Text style={{ fontSize: 12, color: '#c2410c', marginTop: 2 }}>Este grupo está no modo gratuito. Algumas funções de sincronização avançada podem estar limitadas.</Text>
                </View>
              </View>
            )}
            
            <ScrollView style={{ padding: 20 }}>
              {helpTab === 'docs' && (
                <View style={{ gap: 24, paddingBottom: 20 }}>
                  <View style={{ gap: 8 }}>
                    <Text style={{ fontSize: 22, fontWeight: '900', color: '#1e293b', letterSpacing: -0.5 }}>O que o sistema faz?</Text>
                    <Text style={{ fontSize: 14, color: '#64748b', lineHeight: 22 }}>
                      Uma plataforma para gestão de compras, divisão de custos e controle familiar.
                    </Text>
                  </View>

                  <View style={styles.docsSection}>
                    <View style={[styles.docsIcon, { backgroundColor: '#e0f2fe' }]}>
                      <User size={22} color="#0369a1" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.docsTitle}>Lista Pessoal vs. Grupos</Text>
                      <Text style={styles.docsText}>Você pode manter uma lista privada (Pessoal) ou participar de vários grupos sincronizados. O sistema indica no topo qual lista está ativa.</Text>
                    </View>
                  </View>

                  <View style={styles.docsSection}>
                    <View style={[styles.docsIcon, { backgroundColor: '#eef2ff' }]}>
                      <Users size={22} color="#4338ca" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.docsTitle}>Migração de Dados</Text>
                      <Text style={styles.docsText}>Ao entrar em um grupo, você pode escolher migrar todos os seus itens atuais. Ideal para quem começou sozinho e agora quer compartilhar com a família.</Text>
                    </View>
                  </View>

                  <View style={styles.docsSection}>
                    <View style={[styles.docsIcon, { backgroundColor: '#fff7ed' }]}>
                      <Flame size={22} color="#ea580c" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.docsTitle}>Racha & Churras</Text>
                      <Text style={styles.docsText}>Divida custos de eventos com precisão. Veja quem gastou, quem deve e facilite o pagamento via PIX integrado.</Text>
                    </View>
                  </View>

                  <View style={{ height: 1, backgroundColor: '#f1f5f9', marginVertical: 10 }} />
                  
                  <View style={{ gap: 12 }}>
                    <Text style={{ fontSize: 16, fontWeight: '800', color: '#1e293b' }}>Gestão de Itens</Text>
                    <Text style={{ fontSize: 13, color: '#64748b', lineHeight: 20 }}>
                      • Categorias automáticas por ícone.{'\n'}
                      • Histórico de preços inteligente.{'\n'}
                      • Modo Loja para marcar itens no carrinho.
                    </Text>
                  </View>

                  <TouchableOpacity 
                    onPress={printGuidePDF}
                    style={{ backgroundColor: '#f8fafc', padding: 16, borderRadius: 12, borderLevel: 1, borderColor: '#e2e8f0', borderStyle: 'dashed', borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                  >
                    <Download size={18} color="#4f46e5" />
                    <Text style={{ color: '#4f46e5', fontWeight: '700' }}>Baixar Manual Completo (PDF)</Text>
                  </TouchableOpacity>
                </View>
              )}
              {helpTab === 'biz' && (
                <View style={{ padding: 20, gap: 20 }}>
                  <View style={{ gap: 8 }}>
                    <Text style={{ fontSize: 22, fontWeight: '900', color: '#1e293b', letterSpacing: -0.5 }}>Como Profissionalizar?</Text>
                    <Text style={{ fontSize: 14, color: '#64748b', lineHeight: 22 }}>
                      Transforme seu app em um negócio lucrativo e seguro com estas estratégias:
                    </Text>
                  </View>

                  <View style={styles.docsSection}>
                    <View style={[styles.docsIcon, { backgroundColor: '#f0fdf4' }]}>
                      <DollarSign size={22} color="#15803d" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.docsTitle}>SaaS (Assinatura)</Text>
                      <Text style={styles.docsText}>Cobre mensalidade para liberar Grupos Ilimitados ou relatórios em PDF. Integre com Stripe para pagamentos recorrentes automáticos.</Text>
                    </View>
                  </View>

                  <View style={styles.docsSection}>
                    <View style={[styles.docsIcon, { backgroundColor: '#fdf2f8' }]}>
                      <ShieldCheck size={22} color="#be185d" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.docsTitle}>Segurança Blindada</Text>
                      <Text style={styles.docsText}>Utilize Firebase Security Rules para garantir que apenas membros autenticados de um grupo possam ver os dados. Nunca use IDs fáceis de adivinhar.</Text>
                    </View>
                  </View>

                  <View style={styles.docsSection}>
                    <View style={[styles.docsIcon, { backgroundColor: '#fff7ed' }]}>
                      <Smartphone size={22} color="#c2410c" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.docsTitle}>Whitelist de Acesso</Text>
                      <Text style={styles.docsText}>Você pode configurar o sistema para só abrir após o usuário validar o CPF ou e-mail de pagamento ativo.</Text>
                    </View>
                  </View>

                  <TouchableOpacity 
                    onPress={() => Linking.openURL('https://stripe.com')}
                    style={{ backgroundColor: '#6366f1', padding: 16, borderRadius: 12, alignItems: 'center' }}
                  >
                    <Text style={{ color: 'white', fontWeight: '800' }}>Configurar Checkout Stripe</Text>
                  </TouchableOpacity>
                </View>
              )}

              {helpTab === 'install' && (
                <View style={{ gap: 20 }}>
                  <View style={{ gap: 8 }}>
                    <Text style={{ fontSize: 18, fontWeight: '800', color: '#1e293b' }}>📱 No seu Celular</Text>
                    <Text style={{ fontSize: 14, color: '#64748b', lineHeight: 20 }}>
                      Este aplicativo foi feito para ser leve e rápido. Você não precisa baixar na loja, 
                      basta adicionar à tela inicial.
                    </Text>
                  </View>

                  <View style={styles.helpItem}>
                    <View style={styles.helpIconBg}><Text style={{color: 'white', fontWeight: 'bold'}}>1</Text></View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.helpTextBold}>iPhone (Safari)</Text>
                      <Text style={styles.helpText}>Toque no ícone de "Compartilhar" (quadrado com seta) e escolha "Adicionar à Tela de Início".</Text>
                    </View>
                  </View>

                  <View style={styles.helpItem}>
                    <View style={[styles.helpIconBg, { backgroundColor: '#ea580c' }]}><Text style={{color: 'white', fontWeight: 'bold'}}>2</Text></View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.helpTextBold}>Android (Chrome)</Text>
                      <Text style={styles.helpText}>Toque nos 3 pontinhos no canto superior e escolha "Adicionar à Tela de Início".</Text>
                    </View>
                  </View>
                </View>
              )}

              {helpTab === 'family' && (
                <View style={{ gap: 24, paddingBottom: 20 }}>
                  <View style={{ gap: 8 }}>
                    <Text style={{ fontSize: 22, fontWeight: '900', color: '#1e293b', letterSpacing: -0.5 }}>Segurança & Privacidade</Text>
                    <Text style={{ fontSize: 14, color: '#64748b', lineHeight: 22 }}>
                      Seus dados são protegidos por arquitetura de nuvem profissional:
                    </Text>
                  </View>

                  <View style={styles.docsSection}>
                    <View style={[styles.docsIcon, { backgroundColor: '#e0f2fe' }]}>
                      <Lock size={22} color="#0369a1" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.docsTitle}>Isolamento por Grupo</Text>
                      <Text style={styles.docsText}>Cada família possui um ID único e aleatório. O sistema garante que os dados do Grupo X nunca sejam acessíveis pelo Grupo Y através das Firebase Rules.</Text>
                    </View>
                  </View>

                  <View style={styles.docsSection}>
                    <View style={[styles.docsIcon, { backgroundColor: '#fef3c7' }]}>
                      <ShieldCheck size={22} color="#d97706" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.docsTitle}>Criptografia Bancária</Text>
                      <Text style={styles.docsText}>Toda comunicação entre o app e o banco de dados é criptografada via SSL. Ninguém pode interceptar suas listas no Wi-Fi do mercado.</Text>
                    </View>
                  </View>

                  <View style={{ backgroundColor: '#1e293b', padding: 20, borderRadius: 16 }}>
                    <Text style={{ color: 'white', fontWeight: '800', marginBottom: 10 }}>Dica de Monetização:</Text>
                    <Text style={{ color: '#94a3b8', fontSize: 13, lineHeight: 20 }}>
                      Para garantir que paguem pelo acesso, o sistema valida o status de assinatura do usuário no Login. Se o pagamento expirar, o sincronismo é bloqueado automaticamente.
                    </Text>
                  </View>
                </View>
              )}

              <View style={{ height: 40 }} />
            </ScrollView>

            <View style={[styles.modalFooter, { flexDirection: 'column', gap: 12 }]}>
              <TouchableOpacity 
                onPress={shareGuideWhatsApp}
                style={[styles.actionBtn, { backgroundColor: '#22c55e', width: '100%' }]}
              >
                <Phone size={20} color="white" />
                <Text style={styles.actionBtnText}>Enviar Guia via WhatsApp</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={printGuidePDF}
                style={[styles.actionBtn, { backgroundColor: '#4f46e5', width: '100%' }]}
              >
                <Download size={20} color="white" />
                <Text style={styles.actionBtnText}>Salvar em PDF / Imprimir</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Confirm Modal */}
      <Modal visible={!!showConfirmModal} transparent animationType="fade">
        <View style={styles.centerOverlay}>
          <View style={styles.promptCard}>
            <Text style={styles.confirmTitle}>{showConfirmModal?.title}</Text>
            <View style={styles.promptActions}>
              <TouchableOpacity 
                onPress={() => setShowConfirmModal(null)}
                style={styles.promptCancelBtn}
                accessibilityRole="button"
                accessibilityLabel="Não"
              >
                <Text style={styles.promptCancelText}>Não</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => { showConfirmModal?.onConfirm(); setShowConfirmModal(null); }}
                style={styles.promptConfirmBtn}
                accessibilityRole="button"
                accessibilityLabel="Sim"
              >
                <Text style={styles.promptConfirmText}>Sim</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Prompt Modal */}
      <Modal visible={!!showPromptModal} transparent animationType="fade">
        <View style={styles.centerOverlay}>
          <View style={styles.promptCard}>
            <Text style={styles.modalTitleSmall}>{showPromptModal?.title}</Text>
            <TextInput 
              multiline
              numberOfLines={4}
              value={promptValue}
              onChangeText={setPromptValue}
              style={styles.promptInput}
              accessibilityLabel="Cole o código aqui"
            />
            <View style={styles.promptActions}>
              <TouchableOpacity 
                onPress={() => setShowPromptModal(null)}
                style={styles.promptCancelBtn}
                accessibilityRole="button"
                accessibilityLabel="Cancelar"
              >
                <Text style={styles.promptCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => { showPromptModal?.onConfirm(promptValue); setShowPromptModal(null); }}
                style={styles.promptConfirmBtn}
                accessibilityRole="button"
                accessibilityLabel="Importar"
              >
                <Text style={styles.promptConfirmText}>Importar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Racha Festa Modals */}
      <Modal visible={showEventModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.promptCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{isJoiningEvent ? 'Entrar em Evento' : 'Novo Racha & Churras'}</Text>
              <TouchableOpacity onPress={() => { setShowEventModal(false); setIsJoiningEvent(false); setPromptValue(''); }}>
                <X size={24} color="#64748b" />
              </TouchableOpacity>
            </View>
            <View style={{ gap: 16, paddingBottom: 20 }}>
              {isJoiningEvent ? (
                <>
                  <Text style={styles.inputLabel}>Código do Evento</Text>
                  <TextInput
                    placeholder="Ex: ABCDEF123"
                    value={promptValue}
                    onChangeText={setPromptValue}
                    style={[styles.input, { textTransform: 'uppercase' }]}
                    autoCapitalize="characters"
                  />
                  <TouchableOpacity onPress={() => joinEvent(promptValue)} style={styles.confirmBtn}>
                    <Users size={20} color="white" />
                    <Text style={styles.confirmBtnText}>Participar</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <Text style={styles.inputLabel}>Nome do Evento</Text>
                  <TextInput
                    placeholder="Ex: Churrasco do Domingão"
                    value={eventName}
                    onChangeText={setEventName}
                    style={styles.input}
                  />
                  <Text style={styles.inputLabel}>Sua Chave PIX (Opcional)</Text>
                  <TextInput
                    placeholder="Email, CPF ou Celular"
                    value={userPix}
                    onChangeText={setUserPix}
                    style={styles.input}
                  />
                  <TouchableOpacity onPress={createEvent} style={styles.confirmBtn}>
                    <Plus size={20} color="white" />
                    <Text style={styles.confirmBtnText}>Criar Evento</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Expense Modal */}
      <Modal visible={showAddExpense} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.promptCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitleSmall}>Adicionar Gasto</Text>
              <TouchableOpacity onPress={() => setShowAddExpense(false)}>
                <X size={24} color="#64748b" />
              </TouchableOpacity>
            </View>
            <View style={{ gap: 16, paddingBottom: 20 }}>
              <TextInput
                placeholder="O que você comprou?"
                value={expenseName}
                onChangeText={setExpenseName}
                style={styles.input}
              />
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <TextInput
                  placeholder="Valor (R$)"
                  value={expenseAmount}
                  onChangeText={setExpenseAmount}
                  keyboardType="numeric"
                  style={[styles.input, { flex: 1 }]}
                />
                <TextInput
                  placeholder="Qtd (opcional)"
                  value={expenseQuantity}
                  onChangeText={setExpenseQuantity}
                  style={[styles.input, { width: 100 }]}
                />
              </View>
              <TouchableOpacity onPress={addEventExpense} style={styles.confirmBtn}>
                <Receipt size={20} color="white" />
                <Text style={styles.confirmBtnText}>Postar Gasto</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Item Needed Modal */}
      <Modal visible={showAddItemNeeded} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.promptCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitleSmall}>O que está faltando?</Text>
              <TouchableOpacity onPress={() => setShowAddItemNeeded(false)}>
                <X size={24} color="#64748b" />
              </TouchableOpacity>
            </View>
            <View style={{ gap: 16, paddingBottom: 20 }}>
              <TextInput
                placeholder="Ex: 5kg de Carvão"
                value={itemNeededName}
                onChangeText={setItemNeededName}
                style={styles.input}
              />
              <TouchableOpacity onPress={addItemNeeded} style={styles.confirmBtn}>
                <Plus size={20} color="white" />
                <Text style={styles.confirmBtnText}>Adicionar na Lista</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: Platform.OS === 'web' ? Dimensions.get('window').height : '100%',
    backgroundColor: '#4f46e5',
    justifyContent: 'center',
    padding: 24,
  },
  loginTabs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  loginTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  loginTabActive: {
    backgroundColor: '#4f46e5',
    borderColor: '#4f46e5',
  },
  loginTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  loginTabTextActive: {
    color: 'white',
  },
  helpItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  helpIconBg: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  helpTextBold: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 4,
  },
  helpText: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
    flexShrink: 1,
  },
  tipCard: {
    backgroundColor: '#eff6ff',
    padding: 16,
    borderRadius: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1e40af',
    marginBottom: 4,
  },
  tipText: {
    fontSize: 13,
    color: '#1e3a8a',
    lineHeight: 18,
  },
  closeBtn: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
  },
  modalFooter: {
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 18,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  actionBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '800',
  },
  codeBadge: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#3b82f6',
  },
  codeText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#1e40af',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    letterSpacing: 2,
  },
  copyBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  headerBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    backgroundColor: '#6366f1',
    borderBottomLeftRadius: 60,
    borderBottomRightRadius: 60,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 48,
    padding: 32,
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#4f46e5',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 16,
    transform: [{ rotate: '3deg' }],
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 8,
    color: '#0f172a',
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: '500',
    paddingHorizontal: 16,
    lineHeight: 18,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '900',
    color: '#4f46e5',
    marginBottom: 12,
    marginLeft: 8,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  input: {
    width: '100%',
    padding: 16,
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    borderWidth: 2,
    borderColor: '#f1f5f9',
  },
  button: {
    width: '100%',
    backgroundColor: '#4f46e5',
    paddingVertical: 18,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  buttonDisabled: {
    backgroundColor: '#cbd5e1',
    shadowOpacity: 0,
  },
  buttonText: {
    color: 'white',
    fontWeight: '900',
    fontSize: 20,
    marginRight: 12,
  },
  footer: {
    marginTop: 48,
    alignItems: 'center',
  },
  footerBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  footerText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 10,
    letterSpacing: 0.5,
    opacity: 0.9,
  },
  syncBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 4,
    gap: 6,
  },
  syncDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10b981',
  },
  syncDotActive: {
    backgroundColor: '#fbbf24',
  },
  syncText: {
    color: 'white',
    fontSize: 9,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  familySyncToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    alignSelf: 'center',
    backgroundColor: '#f8fafc',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  familySyncText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
  },
  customCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  customCheckboxActive: {
    backgroundColor: '#4f46e5',
    borderColor: '#4f46e5',
  },
  // Main Styles
  mainContainer: {
    flex: 1,
    height: Platform.OS === 'web' ? Dimensions.get('window').height : '100%',
    backgroundColor: '#f8fafc',
  },
  mainHeader: {
    backgroundColor: '#4f46e5',
    padding: 16,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  userIconBg: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 12,
  },
  userGreeting: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  userName: {
    fontSize: 18,
    fontWeight: '900',
    color: 'white',
    lineHeight: 22,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerActionBtn: {
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: '900',
    color: '#4f46e5',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  recentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  recentItem: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#f1f5f9',
    width: '47%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  recentItemName: {
    fontWeight: '900',
    color: '#1e293b',
    fontSize: 14,
  },
  recentItemVar: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94a3b8',
  },
  toggleContainer: {
    backgroundColor: '#eef2ff',
    padding: 6,
    borderRadius: 20,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 14,
  },
  toggleBtnActive: {
    backgroundColor: '#4f46e5',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  toggleText: {
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
    color: '#818cf8',
  },
  toggleTextActive: {
    color: 'white',
  },
  categoryCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#f1f5f9',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryHeader: {
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  categoryIcon: {
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#f5f3ff',
  },
  categoryIconActive: {
    backgroundColor: '#4f46e5',
  },
  categoryName: {
    fontWeight: '900',
    fontSize: 18,
    color: '#1e293b',
  },
  productList: {
    padding: 12,
    borderTopWidth: 2,
    borderTopColor: '#f8fafc',
  },
  productItem: {
    width: '100%',
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 16,
  },
  productName: {
    color: '#334155',
    fontWeight: '700',
    fontSize: 18,
  },
  productAddIcon: {
    backgroundColor: '#f1f5f9',
    padding: 8,
    borderRadius: 12,
  },
  customItemCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  customItemRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  customInput: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  customAddBtn: {
    backgroundColor: '#4f46e5',
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  customAddBtnDisabled: {
    backgroundColor: '#cbd5e1',
    shadowOpacity: 0,
  },
  shopHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionBtnSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    backgroundColor: 'white',
  },
  actionBtnTextSmall: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4f46e5',
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#1e293b',
  },
  badge: {
    backgroundColor: '#eef2ff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  badgeText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#4f46e5',
  },
  chartCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 80,
    backgroundColor: 'white',
    borderRadius: 48,
    borderWidth: 4,
    borderStyle: 'dashed',
    borderColor: '#f1f5f9',
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#1e293b',
    marginBottom: 8,
  },
  emptyIcon: {
    backgroundColor: '#f8fafc',
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  emptyText: {
    color: '#cbd5e1',
    fontWeight: '900',
    fontSize: 20,
  },
  emptyBtn: {
    marginTop: 24,
    backgroundColor: '#4f46e5',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
  emptyBtnText: {
    color: 'white',
    fontWeight: '900',
  },
  emptyHintText: {
    color: '#cbd5e1',
    fontWeight: '700',
    marginTop: 16,
  },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 20,
    borderRadius: 24,
    borderWidth: 2,
    backgroundColor: 'white',
    borderColor: '#f1f5f9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cartItemChecked: {
    backgroundColor: '#f8fafc',
    borderColor: 'transparent',
    opacity: 0.6,
  },
  checkbox: {
    width: 32,
    height: 32,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#e2e8f0',
  },
  checkboxChecked: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  cartItemName: {
    fontWeight: '900',
    fontSize: 18,
    color: '#1e293b',
  },
  cartItemTextChecked: {
    textDecorationLine: 'underline line-through',
  },
  cartItemSub: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#f1f5f9',
    padding: 4,
    borderRadius: 12,
  },
  qtyBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  qtyText: {
    width: 32,
    textAlign: 'center',
    fontWeight: '900',
    color: '#334155',
  },
  checkoutBtn: {
    width: '100%',
    marginTop: 40,
    backgroundColor: '#059669',
    paddingVertical: 24,
    borderRadius: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  checkoutBtnText: {
    color: 'white',
    fontWeight: '900',
    fontSize: 20,
  },
  historyCard: {
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: '#f1f5f9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 16,
  },
  historyCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  historyDate: {
    fontWeight: '900',
    fontSize: 20,
    color: '#1e293b',
  },
  typeBadge: {
    backgroundColor: '#eef2ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  familyTab: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  familyTabActive: {
    backgroundColor: '#eef2ff',
    borderColor: '#4f46e5',
  },
  familyTabText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748b',
  },
  familyTabTextActive: {
    color: '#4f46e5',
  },
  // Racha Festa Styles
  rachaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    padding: 20,
    backgroundColor: '#fff7ed',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#ffedd5',
  },
  rachaTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#9a3412',
    letterSpacing: -0.5,
  },
  rachaSubtitle: {
    fontSize: 13,
    color: '#c2410c',
    fontWeight: '500',
  },
  rachaMainBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#f97316',
    paddingVertical: 16,
    borderRadius: 20,
    shadowColor: '#f97316',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  rachaMainBtnText: {
    color: 'white',
    fontWeight: '800',
    fontSize: 15,
  },
  emptyRacha: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#fffaf5',
    borderRadius: 32,
    marginTop: 12,
    borderWidth: 2,
    borderColor: '#fff7ed',
    borderStyle: 'dashed',
  },
  emptyRachaTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#9a3412',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyRachaText: {
    fontSize: 13,
    color: '#c2410c',
    textAlign: 'center',
    lineHeight: 18,
    opacity: 0.7,
  },
  eventCardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 20,
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  eventCardIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#f97316',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventCardName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1e293b',
  },
  eventCardMeta: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  eventInfoCard: {
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 32,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  eventBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#f97316',
    backgroundColor: '#fff7ed',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  eventViewTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#1e293b',
    letterSpacing: -1,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  totalLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748b',
    letterSpacing: 1,
  },
  totalPrice: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1e293b',
  },
  subStatLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94a3b8',
    letterSpacing: 1,
    marginBottom: 4,
  },
  subStatValue: {
    fontSize: 16,
    fontWeight: '900',
    color: '#4f46e5',
  },
  memberCard: {
    width: 120,
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  memberAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#eef2ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#4f46e5',
  },
  memberName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1e293b',
    textAlign: 'center',
    marginBottom: 4,
  },
  memberSpend: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
    marginBottom: 6,
  },
  pixBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#f0fdfa',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 8,
  },
  pixText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#0d9488',
  },
  addMiniBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4f46e5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 6,
  },
  emptySmall: {
    padding: 24,
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 20,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#e2e8f0',
    marginTop: 12,
  },
  emptySmallText: {
    fontSize: 13,
    color: '#94a3b8',
    marginTop: 8,
    fontWeight: '500',
  },
  expenseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  expenseItem: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1e293b',
  },
  expensePayer: {
    fontSize: 11,
    color: '#94a3b8',
    fontWeight: '500',
  },
  expenseAmount: {
    fontSize: 15,
    fontWeight: '900',
    color: '#1e293b',
    marginBottom: 4,
  },
  needsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  needCard: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fff7ed',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ffedd5',
  },
  needText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#c2410c',
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#4f46e5',
    textTransform: 'uppercase',
  },
  countBadge: {
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  countBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#059669',
    textTransform: 'uppercase',
  },
  historyTotal: {
    fontSize: 18,
    fontWeight: '900',
    color: '#059669',
  },
  paymentInfo: {
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  paymentText: {
    color: '#64748b',
    fontSize: 14,
    fontWeight: '700',
  },
  repeatBtn: {
    width: '100%',
    backgroundColor: '#f1f5f9',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  repeatBtnText: {
    color: '#334155',
    fontSize: 14,
    fontWeight: '900',
  },
  tabBar: {
    backgroundColor: 'white',
    borderTopWidth: 2,
    borderTopColor: '#f1f5f9',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 32 : 16,
    paddingHorizontal: 20,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 20,
  },
  tabItem: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 20,
  },
  tabItemActive: {
    backgroundColor: '#eef2ff',
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '900',
    marginTop: 4,
    textTransform: 'uppercase',
    color: '#cbd5e1',
  },
  tabLabelActive: {
    color: '#4f46e5',
  },
  cartBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#f43f5e',
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  cartBadgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '900',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 48,
    borderTopRightRadius: 48,
    padding: 32,
  },
  modalContentFull: {
    backgroundColor: 'white',
    borderTopLeftRadius: 48,
    borderTopRightRadius: 48,
    padding: 32,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#1e293b',
  },
  modalTitleSmall: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1e293b',
  },
  modalCloseBtn: {
    padding: 12,
    backgroundColor: '#f1f5f9',
    borderRadius: 16,
  },
  qtyPanel: {
    marginBottom: 32,
    padding: 24,
    backgroundColor: '#eef2ff',
    borderRadius: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  qtyPanelLabel: {
    fontWeight: '900',
    color: '#312e81',
  },
  qtyPanelControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  qtyPanelBtn: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  qtyPanelText: {
    width: 48,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '900',
    color: '#312e81',
  },
  modalSubtitle: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 16,
  },
  variationBtn: {
    width: '100%',
    padding: 20,
    backgroundColor: '#f8fafc',
    borderRadius: 24,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  variationBtnText: {
    fontWeight: '900',
    fontSize: 18,
    color: '#334155',
  },
  familyInfoCard: {
    backgroundColor: '#4f46e5',
    padding: 20,
    borderRadius: 24,
    marginBottom: 24,
  },
  familyGroupName: {
    color: 'white',
    fontSize: 24,
    fontWeight: '900',
  },
  familyGroupSub: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    marginTop: 4,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 12,
  },
  memberText: {
    color: '#334155',
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 16,
  },
  totalInput: {
    width: '100%',
    padding: 24,
    backgroundColor: '#f8fafc',
    borderRadius: 24,
    fontSize: 32,
    fontWeight: '900',
    color: '#059669',
  },
  paymentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  paymentBtn: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#f1f5f9',
    backgroundColor: 'white',
    width: '48%',
    alignItems: 'center',
    gap: 8,
  },
  paymentBtnActive: {
    borderColor: '#4f46e5',
    backgroundColor: '#eef2ff',
  },
  paymentBtnLabel: {
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
    textAlign: 'center',
    color: '#64748b',
  },
  paymentBtnLabelActive: {
    color: '#4f46e5',
  },
  confirmBtn: {
    width: '100%',
    paddingVertical: 24,
    borderRadius: 32,
    alignItems: 'center',
    backgroundColor: '#059669',
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  confirmBtnDisabled: {
    backgroundColor: '#e2e8f0',
  },
  confirmBtnText: {
    fontWeight: '900',
    fontSize: 20,
    color: 'white',
  },
  confirmBtnTextDisabled: {
    color: '#94a3b8',
  },
  centerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  promptCard: {
    backgroundColor: 'white',
    width: '100%',
    maxWidth: 320,
    borderRadius: 40,
    padding: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 20,
  },
  shareBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 20,
    borderRadius: 16,
  },
  shareBtnText: {
    fontWeight: '900',
  },
  confirmTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1e293b',
    marginBottom: 24,
    textAlign: 'center',
  },
  promptActions: {
    flexDirection: 'row',
    gap: 12,
  },
  promptCancelBtn: {
    flex: 1,
    paddingVertical: 16,
    backgroundColor: '#f1f5f9',
    borderRadius: 16,
    alignItems: 'center',
  },
  promptCancelText: {
    color: '#64748b',
    fontWeight: '900',
  },
  promptConfirmBtn: {
    flex: 1,
    paddingVertical: 16,
    backgroundColor: '#4f46e5',
    borderRadius: 16,
    alignItems: 'center',
  },
  promptConfirmText: {
    color: 'white',
    fontWeight: '900',
  },
  promptInput: {
    width: '100%',
    padding: 16,
    backgroundColor: '#f8fafc',
    borderWidth: 2,
    borderColor: '#f1f5f9',
    borderRadius: 16,
    marginBottom: 24,
    fontSize: 12,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  docsSection: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'flex-start',
  },
  docsIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docsTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1e293b',
    marginBottom: 4,
  },
  docsText: {
    fontSize: 13,
    color: '#64748b',
    lineHeight: 18,
  },
});
