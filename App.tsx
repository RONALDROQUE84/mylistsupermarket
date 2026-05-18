import React, { useState, useEffect, useMemo } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  TextInput, 
  Modal, 
  Alert, 
  Linking,
  SafeAreaView,
  StatusBar,
  Platform,
  KeyboardAvoidingView
} from 'react-native';
import { 
  Plus, 
  Minus,
  ShoppingCart, 
  History, 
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
  Bath,
  Lightbulb
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { decode as atob, encode as btoa } from 'base-64';
import { CATALOG } from './src/data/catalog';
import { Category, Product, Variation, ListItem, ShoppingList } from './src/types';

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
  const [activeTab, setActiveTab] = useState<'build' | 'shop' | 'history'>('build');
  const [currentList, setCurrentList] = useState<ListItem[]>([]);
  const [history, setHistory] = useState<ShoppingList[]>([]);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [listType, setListType] = useState<'monthly' | 'biweekly' | 'custom'>('custom');
  const [showShareModal, setShowShareModal] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState<{title: string, onConfirm: () => void} | null>(null);
  const [showPromptModal, setShowPromptModal] = useState<{title: string, onConfirm: (val: string) => void} | null>(null);
  const [promptValue, setPromptValue] = useState('');
  
  // Checkout states
  const [totalValue, setTotalValue] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [tempQuantity, setTempQuantity] = useState(1);
  const [userNameInput, setUserNameInput] = useState('');

  // Load from AsyncStorage
  useEffect(() => {
    const loadData = async () => {
      try {
        const savedUser = await AsyncStorage.getItem('shopping_list_user');
        const savedList = await AsyncStorage.getItem('shopping_list_current');
        const savedHistory = await AsyncStorage.getItem('shopping_list_history');
        if (savedUser) setUser(savedUser);
        if (savedList) setCurrentList(JSON.parse(savedList || '[]'));
        if (savedHistory) setHistory(JSON.parse(savedHistory || '[]'));
      } catch (e) {
        console.error('Failed to load data', e);
      }
    };
    loadData();
  }, []);

  // Save to AsyncStorage
  useEffect(() => {
    const saveData = async () => {
      try {
        if (user) await AsyncStorage.setItem('shopping_list_user', user);
        else await AsyncStorage.removeItem('shopping_list_user');
      } catch (e) { console.error(e); }
    };
    saveData();
  }, [user]);

  useEffect(() => {
    const saveData = async () => {
      try {
        await AsyncStorage.setItem('shopping_list_current', JSON.stringify(currentList));
      } catch (e) { console.error(e); }
    };
    saveData();
  }, [currentList]);

  useEffect(() => {
    const saveData = async () => {
      try {
        await AsyncStorage.setItem('shopping_list_history', JSON.stringify(history));
      } catch (e) { console.error(e); }
    };
    saveData();
  }, [history]);

  const handleLogin = () => {
    if (userNameInput.trim()) setUser(userNameInput);
  };

  const handleLogout = () => {
    setShowConfirmModal({
      title: 'Deseja realmente sair?',
      onConfirm: () => {
        setUser(null);
        setUserNameInput('');
      }
    });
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
    setTempQuantity(1);
  };

  const removeItem = (id: string) => {
    setCurrentList(prev => prev.filter(item => item.id !== id));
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

  const finishList = () => {
    if (currentList.length === 0) return;
    const newList: ShoppingList = {
      id: Math.random().toString(36).substr(2, 9),
      items: [...currentList],
      type: listType,
      createdAt: Date.now(),
      totalValue: parseFloat(totalValue) || 0,
      paymentMethod: paymentMethod || 'Não informado',
    };
    setHistory(prev => [newList, ...prev]);
    setCurrentList([]);
    setShowCheckoutModal(false);
    setTotalValue('');
    setPaymentMethod('');
    setActiveTab('history');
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
      text += `*${cat}:*\n`;
      items.forEach(item => {
        text += `- ${item.productName} (${item.variationName}) x${item.quantity}\n`;
      });
      text += `\n`;
    });

    const url = `whatsapp://send?text=${encodeURIComponent(text)}`;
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

  if (!user) {
    return (
      <View className="flex-1 bg-indigo-600 items-center justify-center p-6">
        <StatusBar barStyle="light-content" />
        <View className="w-full max-w-sm bg-white rounded-[40px] p-8 shadow-2xl">
          <View className="bg-indigo-100 w-20 h-20 rounded-[24px] items-center justify-center self-center mb-6">
            <ShoppingCart size={40} color="#4f46e5" />
          </View>
          <Text className="text-3xl font-black text-center mb-2 tracking-tight text-slate-900">Bem-vindo!</Text>
          <Text className="text-slate-500 text-center mb-8 font-medium">Sua lista de compras inteligente e fácil de usar.</Text>
          
          <View className="space-y-4">
            <View>
              <Text className="text-sm font-bold text-slate-700 mb-2 ml-1">Como você se chama?</Text>
              <TextInput 
                value={userNameInput}
                onChangeText={setUserNameInput}
                placeholder="Ex: Vovô João"
                className="w-full p-5 bg-slate-100 border-2 border-transparent rounded-2xl text-lg font-bold text-slate-900"
              />
            </View>
            <TouchableOpacity 
              onPress={handleLogin}
              className="w-full bg-indigo-600 py-5 rounded-2xl flex-row items-center justify-center gap-3"
            >
              <Text className="text-white font-black text-xl">Entrar</Text>
              <ArrowRight size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>
        <Text className="mt-8 text-indigo-100 font-medium opacity-80">Focado em simplicidade para todas as idades.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View className="bg-indigo-600 p-4 rounded-b-[32px] shadow-lg">
        <View className="flex-row justify-between items-center">
          <View className="flex-row items-center gap-3">
            <View className="bg-white/20 p-2 rounded-xl">
              <User size={20} color="white" />
            </View>
            <View>
              <Text className="text-[10px] font-bold uppercase tracking-widest text-white/70">Olá,</Text>
              <Text className="text-lg font-black text-white leading-tight">{user}</Text>
            </View>
          </View>
          <View className="flex-row gap-1">
            <TouchableOpacity 
              onPress={() => setShowShareModal(true)}
              className="p-3 bg-white/10 rounded-2xl"
            >
              <Share2 size={20} color="white" />
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={handleLogout}
              className="p-3 bg-white/10 rounded-2xl"
            >
              <LogOut size={20} color="#fecaca" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Main Content */}
      <ScrollView className="flex-1 p-4 mb-20">
        {activeTab === 'build' && (
          <View className="space-y-6">
            {/* Recurrence Section */}
            {recentlyBought.length > 0 && (
              <View>
                <View className="flex-row items-center gap-2 mb-3">
                  <Clock size={14} color="#4f46e5" />
                  <Text className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Comprados Recentemente</Text>
                </View>
                <View className="flex-row flex-wrap gap-3">
                  {recentlyBought.map((item) => (
                    <TouchableOpacity
                      key={`${item.productId}-${item.variationId}`}
                      onPress={() => {
                        const product = CATALOG.flatMap(c => c.products).find(p => p.id === item.productId);
                        const variation = product?.variations.find(v => v.id === item.variationId);
                        if (product && variation) addItem(product, variation, item.categoryName);
                      }}
                      className="bg-white p-4 rounded-2xl border-2 border-slate-100 w-[47%] shadow-sm"
                    >
                      <Text className="font-black text-slate-800 text-sm" numberOfLines={1}>{item.productName}</Text>
                      <Text className="text-xs font-bold text-slate-400" numberOfLines={1}>{item.variationName}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* List Type Toggle */}
            <View className="bg-indigo-50 p-1.5 rounded-2xl flex-row shadow-inner">
              {(['custom', 'biweekly', 'monthly'] as const).map((type) => (
                <TouchableOpacity
                  key={type}
                  onPress={() => setListType(type)}
                  className={`flex-1 py-3 items-center rounded-xl ${
                    listType === type ? 'bg-indigo-600 shadow-lg' : ''
                  }`}
                >
                  <Text className={`text-[10px] font-black uppercase ${
                    listType === type ? 'text-white' : 'text-indigo-400'
                  }`}>
                    {type === 'custom' ? 'Atual' : type === 'biweekly' ? 'Quinzenal' : 'Mensal'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Catalog */}
            <View className="space-y-4">
              <Text className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-3">Categorias</Text>
              {CATALOG.map((category) => {
                const Icon = IconMap[category.icon] || Package;
                const isExpanded = expandedCategory === category.id;
                
                return (
                  <View key={category.id} className="bg-white rounded-[24px] border-2 border-slate-100 overflow-hidden shadow-sm mb-3">
                    <TouchableOpacity 
                      onPress={() => setExpandedCategory(isExpanded ? null : category.id)}
                      className="p-5 flex-row items-center justify-between"
                    >
                      <View className="flex-row items-center gap-4">
                        <View className={`p-3 rounded-2xl ${isExpanded ? 'bg-indigo-600' : 'bg-indigo-50'}`}>
                          <Icon size={24} color={isExpanded ? 'white' : '#4f46e5'} />
                        </View>
                        <Text className="font-black text-lg text-slate-800">{category.name}</Text>
                      </View>
                      {isExpanded ? <ChevronDown size={24} color="#cbd5e1" /> : <ChevronRight size={24} color="#cbd5e1" />}
                    </TouchableOpacity>
                    
                    {isExpanded && (
                      <View className="p-3 border-t-2 border-slate-50">
                        {category.products.map((product) => (
                          <TouchableOpacity
                            key={product.id}
                            onPress={() => setSelectedProduct(product)}
                            className="w-full p-4 flex-row justify-between items-center rounded-2xl"
                          >
                            <Text className="text-slate-700 font-bold text-lg">{product.name}</Text>
                            <View className="bg-slate-100 p-2 rounded-xl">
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
          <View className="space-y-4">
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-2xl font-black text-slate-800">Carrinho</Text>
              <View className="bg-indigo-50 px-4 py-2 rounded-2xl">
                <Text className="text-sm font-black text-indigo-600">
                  {currentList.filter(i => i.checked).length} / {currentList.length}
                </Text>
              </View>
            </View>

            {currentList.length === 0 ? (
              <View className="items-center py-20 bg-white rounded-[48px] border-4 border-dashed border-slate-100">
                <View className="bg-slate-50 w-20 h-20 rounded-full items-center justify-center mb-6">
                  <ShoppingCart size={40} color="#cbd5e1" />
                </View>
                <Text className="text-slate-400 font-black text-xl">Lista vazia</Text>
                <TouchableOpacity 
                  onPress={() => setActiveTab('build')}
                  className="mt-6 bg-indigo-600 px-8 py-4 rounded-2xl shadow-lg"
                >
                  <Text className="text-white font-black">Montar agora</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View className="space-y-3">
                {sortedList.map((item) => (
                  <View
                    key={item.id}
                    className={`flex-row items-center gap-4 p-5 rounded-[24px] border-2 mb-3 ${
                      item.checked 
                        ? 'bg-slate-50 border-transparent opacity-50' 
                        : 'bg-white border-slate-100 shadow-sm'
                    }`}
                  >
                    <TouchableOpacity 
                      onPress={() => toggleItem(item.id)}
                      className={`w-8 h-8 rounded-xl border-2 items-center justify-center ${
                        item.checked 
                          ? 'bg-emerald-500 border-emerald-500' 
                          : 'border-slate-200'
                      }`}
                    >
                      {item.checked && <CheckCircle2 size={20} color="white" />}
                    </TouchableOpacity>
                    
                    <View className="flex-1">
                      <Text className={`font-black text-lg text-slate-800 ${item.checked ? 'line-through' : ''}`}>
                        {item.productName}
                      </Text>
                      <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{item.variationName} • {item.categoryName}</Text>
                    </View>
                    
                    <View className="flex-row items-center gap-2 bg-slate-100 p-1 rounded-xl">
                      <TouchableOpacity 
                        onPress={() => updateQuantity(item.id, -1)}
                        className="w-8 h-8 items-center justify-center bg-white rounded-lg shadow-sm"
                      >
                        <Minus size={16} color="#475569" />
                      </TouchableOpacity>
                      <Text className="w-8 text-center font-black text-slate-700">{item.quantity}</Text>
                      <TouchableOpacity 
                        onPress={() => updateQuantity(item.id, 1)}
                        className="w-8 h-8 items-center justify-center bg-white rounded-lg shadow-sm"
                      >
                        <Plus size={16} color="#475569" />
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity 
                      onPress={() => removeItem(item.id)}
                      className="p-2"
                    >
                      <Trash2 size={24} color="#cbd5e1" />
                    </TouchableOpacity>
                  </View>
                ))}
                
                <TouchableOpacity
                  onPress={() => setShowCheckoutModal(true)}
                  className="w-full mt-10 bg-emerald-600 py-6 rounded-[32px] flex-row items-center justify-center gap-3 shadow-xl"
                >
                  <CheckCircle2 size={24} color="white" />
                  <Text className="text-white font-black text-xl">Finalizar Compra</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {activeTab === 'history' && (
          <View className="space-y-4">
            <Text className="text-2xl font-black text-slate-800">Histórico</Text>
            {history.length === 0 ? (
              <View className="items-center py-20">
                <History size={64} color="#f1f5f9" />
                <Text className="text-slate-300 font-bold mt-4">Nenhuma compra registrada</Text>
              </View>
            ) : (
              history.map((list) => (
                <View key={list.id} className="bg-white p-6 rounded-[32px] border-2 border-slate-100 shadow-sm mb-4">
                  <View className="flex-row justify-between items-start mb-4">
                    <View>
                      <Text className="font-black text-xl text-slate-800">
                        {new Date(list.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}
                      </Text>
                      <View className="flex-row gap-2 mt-1">
                        <View className="bg-indigo-50 px-2 py-1 rounded-lg">
                          <Text className="text-[10px] font-black text-indigo-600 uppercase">
                            {list.type === 'monthly' ? 'Mensal' : list.type === 'biweekly' ? 'Quinzenal' : 'Avulsa'}
                          </Text>
                        </View>
                        <View className="bg-emerald-50 px-2 py-1 rounded-lg">
                          <Text className="text-[10px] font-black text-emerald-600 uppercase">
                            {list.items.length} itens
                          </Text>
                        </View>
                      </View>
                    </View>
                    {list.totalValue ? (
                      <Text className="text-lg font-black text-emerald-600">R$ {list.totalValue.toFixed(2)}</Text>
                    ) : null}
                  </View>
                  
                  {list.paymentMethod && (
                    <View className="mb-4 flex-row items-center gap-2">
                      <Wallet size={16} color="#94a3b8" />
                      <Text className="text-slate-500 text-sm font-bold">{list.paymentMethod}</Text>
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
                    className="w-full bg-slate-100 py-4 rounded-2xl items-center"
                  >
                    <Text className="text-slate-700 text-sm font-black">Repetir esta lista</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      {/* Bottom Navigation */}
      <View className="bg-white border-t-2 border-slate-100 flex-row justify-around items-center p-3 rounded-t-[40px] shadow-2xl absolute bottom-0 w-full">
        <TouchableOpacity 
          onPress={() => setActiveTab('build')}
          className={`items-center p-3 rounded-2xl ${activeTab === 'build' ? 'bg-indigo-50' : ''}`}
        >
          <Plus size={28} color={activeTab === 'build' ? '#4f46e5' : '#cbd5e1'} />
          <Text className={`text-[10px] font-black mt-1 uppercase ${activeTab === 'build' ? 'text-indigo-600' : 'text-slate-300'}`}>Montar</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          onPress={() => setActiveTab('shop')}
          className={`items-center p-3 rounded-2xl ${activeTab === 'shop' ? 'bg-indigo-50' : ''}`}
        >
          <View>
            <ShoppingCart size={28} color={activeTab === 'shop' ? '#4f46e5' : '#cbd5e1'} />
            {currentList.length > 0 && (
              <View className="absolute -top-2 -right-2 bg-rose-500 w-5 h-5 rounded-full items-center justify-center border-2 border-white">
                <Text className="text-white text-[10px] font-black">{currentList.length}</Text>
              </View>
            )}
          </View>
          <Text className={`text-[10px] font-black mt-1 uppercase ${activeTab === 'shop' ? 'text-indigo-600' : 'text-slate-300'}`}>Mercado</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          onPress={() => setActiveTab('history')}
          className={`items-center p-3 rounded-2xl ${activeTab === 'history' ? 'bg-indigo-50' : ''}`}
        >
          <History size={28} color={activeTab === 'history' ? '#4f46e5' : '#cbd5e1'} />
          <Text className={`text-[10px] font-black mt-1 uppercase ${activeTab === 'history' ? 'text-indigo-600' : 'text-slate-300'}`}>Histórico</Text>
        </TouchableOpacity>
      </View>

      {/* Variation Modal */}
      <Modal visible={!!selectedProduct} transparent animationType="slide">
        <View className="flex-1 bg-slate-900/80 justify-end">
          <View className="bg-white rounded-t-[48px] p-8">
            <View className="flex-row justify-between items-center mb-8">
              <Text className="text-2xl font-black text-slate-800">{selectedProduct?.name}</Text>
              <TouchableOpacity onPress={() => { setSelectedProduct(null); setTempQuantity(1); }} className="p-3 bg-slate-100 rounded-2xl">
                <X size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            <View className="mb-8 p-6 bg-indigo-50 rounded-[32px] flex-row items-center justify-between">
              <Text className="font-black text-indigo-900">Quantidade:</Text>
              <View className="flex-row items-center gap-4">
                <TouchableOpacity 
                  onPress={() => setTempQuantity(prev => Math.max(1, prev - 1))}
                  className="w-12 h-12 items-center justify-center bg-white rounded-2xl shadow-lg"
                >
                  <Minus size={24} color="#4f46e5" />
                </TouchableOpacity>
                <Text className="w-12 text-center text-2xl font-black text-indigo-900">{tempQuantity}</Text>
                <TouchableOpacity 
                  onPress={() => setTempQuantity(prev => prev + 1)}
                  className="w-12 h-12 items-center justify-center bg-white rounded-2xl shadow-lg"
                >
                  <Plus size={24} color="#4f46e5" />
                </TouchableOpacity>
              </View>
            </View>

            <Text className="text-sm font-black text-slate-400 uppercase mb-4">Escolha o tipo:</Text>
            <ScrollView className="max-h-60">
              {selectedProduct?.variations.map((v) => (
                <TouchableOpacity
                  key={v.id}
                  onPress={() => {
                    const category = CATALOG.find(c => c.products.some(p => p.id === selectedProduct.id));
                    if (category && selectedProduct) addItem(selectedProduct, v, category.name, tempQuantity);
                  }}
                  className="w-full p-5 bg-slate-50 rounded-[24px] mb-3 flex-row justify-between items-center"
                >
                  <Text className="font-black text-lg text-slate-700">{v.name}</Text>
                  <Plus size={24} color="#cbd5e1" />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Checkout Modal */}
      <Modal visible={showCheckoutModal} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
          <View className="flex-1 bg-slate-900/80 justify-end">
            <View className="bg-white rounded-t-[48px] p-8 max-h-[90%]">
              <View className="flex-row justify-between items-center mb-8">
                <Text className="text-2xl font-black text-slate-800">Resumo da Compra</Text>
                <TouchableOpacity onPress={() => setShowCheckoutModal(false)} className="p-3 bg-slate-100 rounded-2xl">
                  <X size={24} color="#64748b" />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <View className="mb-6">
                  <Text className="text-sm font-black text-slate-400 uppercase mb-3">Valor Total (R$)</Text>
                  <TextInput 
                    keyboardType="numeric"
                    value={totalValue}
                    onChangeText={setTotalValue}
                    placeholder="0,00"
                    className="w-full p-6 bg-slate-50 rounded-[24px] text-3xl font-black text-emerald-600"
                  />
                </View>

                <View className="mb-8">
                  <Text className="text-sm font-black text-slate-400 uppercase mb-3">Forma de Pagamento</Text>
                  <View className="flex-row flex-wrap gap-2">
                    {PAYMENT_METHODS.map((method) => {
                      const Icon = method.icon;
                      const isSelected = paymentMethod === method.name;
                      return (
                        <TouchableOpacity
                          key={method.id}
                          onPress={() => setPaymentMethod(method.name)}
                          className={`p-4 rounded-2xl border-2 w-[48%] items-center gap-2 ${
                            isSelected ? 'border-indigo-600 bg-indigo-50' : 'border-slate-100 bg-white'
                          }`}
                        >
                          <Icon size={24} color={isSelected ? '#4f46e5' : '#94a3b8'} />
                          <Text className={`text-[10px] font-black uppercase text-center ${isSelected ? 'text-indigo-600' : 'text-slate-500'}`}>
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
                  className={`w-full py-6 rounded-[32px] items-center ${
                    paymentMethod ? 'bg-emerald-600 shadow-xl' : 'bg-slate-200'
                  }`}
                >
                  <Text className={`font-black text-xl ${paymentMethod ? 'text-white' : 'text-slate-400'}`}>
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
        <View className="flex-1 bg-slate-900/80 items-center justify-center p-4">
          <View className="bg-white w-full max-w-xs rounded-[40px] p-8 shadow-2xl">
            <View className="flex-row justify-between items-center mb-8">
              <Text className="text-xl font-black text-slate-800">Compartilhar</Text>
              <TouchableOpacity onPress={() => setShowShareModal(false)}>
                <X size={24} color="#cbd5e1" />
              </TouchableOpacity>
            </View>
            <View className="space-y-4">
              <TouchableOpacity 
                onPress={() => { exportToWhatsApp(); setShowShareModal(false); }}
                className="w-full flex-row items-center gap-4 p-5 bg-emerald-50 rounded-2xl"
              >
                <Send size={24} color="#059669" />
                <Text className="text-emerald-700 font-black">WhatsApp</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => { generateSyncCode(); setShowShareModal(false); }}
                className="w-full flex-row items-center gap-4 p-5 bg-indigo-50 rounded-2xl"
              >
                <Copy size={24} color="#4f46e5" />
                <Text className="text-indigo-700 font-black">Gerar Código</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => { importSyncCode(); setShowShareModal(false); }}
                className="w-full flex-row items-center gap-4 p-5 bg-slate-100 rounded-2xl"
              >
                <Download size={24} color="#475569" />
                <Text className="text-slate-700 font-black">Importar Código</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Confirm Modal */}
      <Modal visible={!!showConfirmModal} transparent animationType="fade">
        <View className="flex-1 bg-slate-900/80 items-center justify-center p-4">
          <View className="bg-white w-full max-w-xs rounded-[40px] p-8 shadow-2xl">
            <Text className="text-xl font-black text-slate-800 mb-6 text-center">{showConfirmModal?.title}</Text>
            <View className="flex-row gap-3">
              <TouchableOpacity 
                onPress={() => setShowConfirmModal(null)}
                className="flex-1 py-4 bg-slate-100 rounded-2xl items-center"
              >
                <Text className="text-slate-500 font-black">Não</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => { showConfirmModal?.onConfirm(); setShowConfirmModal(null); }}
                className="flex-1 py-4 bg-indigo-600 rounded-2xl items-center"
              >
                <Text className="text-white font-black">Sim</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Prompt Modal */}
      <Modal visible={!!showPromptModal} transparent animationType="fade">
        <View className="flex-1 bg-slate-900/80 items-center justify-center p-4">
          <View className="bg-white w-full max-w-xs rounded-[40px] p-8 shadow-2xl">
            <Text className="text-xl font-black text-slate-800 mb-4">{showPromptModal?.title}</Text>
            <TextInput 
              multiline
              numberOfLines={4}
              value={promptValue}
              onChangeText={setPromptValue}
              className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl mb-6 text-xs font-mono"
            />
            <View className="flex-row gap-3">
              <TouchableOpacity 
                onPress={() => setShowPromptModal(null)}
                className="flex-1 py-4 bg-slate-100 rounded-2xl items-center"
              >
                <Text className="text-slate-500 font-black">Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => { showPromptModal?.onConfirm(promptValue); setShowPromptModal(null); }}
                className="flex-1 py-4 bg-indigo-600 rounded-2xl items-center"
              >
                <Text className="text-white font-black">Importar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
