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
  KeyboardAvoidingView,
  StyleSheet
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
      <View 
        style={styles.container}
        accessible={true}
        accessibilityLabel="Tela de identificação"
      >
        <View style={styles.headerBg} />
        <StatusBar barStyle="light-content" />
        
        <View style={styles.card}>
          <View style={styles.iconContainer}>
            <ShoppingCart size={48} color="white" />
          </View>
          
          <Text style={styles.title}>
            Minha Lista
          </Text>
          <Text style={styles.subtitle}>
            Sua lista de compras inteligente e fácil de usar.
          </Text>
          
          <View style={{ gap: 24 }}>
            <View>
              <Text style={styles.inputLabel}>
                Como você se chama?
              </Text>
              <TextInput 
                value={userNameInput}
                onChangeText={setUserNameInput}
                placeholder="Ex: Vovô João"
                placeholderTextColor="#94a3b8"
                style={styles.input}
                accessibilityLabel="Digite seu nome"
                accessibilityHint="Digite como você gostaria de ser chamado no aplicativo"
              />
            </View>
            
            <TouchableOpacity 
              onPress={handleLogin}
              activeOpacity={0.8}
              style={styles.button}
              accessibilityRole="button"
              accessibilityLabel="Começar Agora"
              accessibilityHint="Avançar para sua lista de compras"
            >
              <Text style={styles.buttonText}>Começar Agora</Text>
              <ArrowRight size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={styles.footer}>
          <View style={styles.footerBadge}>
            <Text style={styles.footerText}>
              FOCADO EM SIMPLICIDADE PARA TODAS AS IDADES
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.mainContainer}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.mainHeader}>
        <View style={styles.headerRow}>
          <View style={styles.userInfo}>
            <View style={styles.userIconBg}>
              <User size={20} color="white" />
            </View>
            <View>
              <Text style={styles.userGreeting}>Olá,</Text>
              <Text style={styles.userName}>{user}</Text>
            </View>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity 
              onPress={() => setShowShareModal(true)}
              style={styles.headerActionBtn}
              accessibilityRole="button"
              accessibilityLabel="Compartilhar lista"
            >
              <Share2 size={20} color="white" />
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

      {/* Main Content */}
      <ScrollView 
        style={styles.scrollContent} 
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {activeTab === 'build' && (
          <View style={{ gap: 24 }}>
            {/* Recurrence Section */}
            {recentlyBought.length > 0 && (
              <View>
                <View style={styles.sectionHeader}>
                  <Clock size={14} color="#4f46e5" />
                  <Text style={styles.sectionTitle}>Comprados Recentemente</Text>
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
                      style={styles.recentItem}
                    >
                      <Text style={styles.recentItemName} numberOfLines={1}>{item.productName}</Text>
                      <Text style={styles.recentItemVar} numberOfLines={1}>{item.variationName}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* List Type Toggle */}
            <View style={styles.toggleContainer}>
              {(['custom', 'biweekly', 'monthly'] as const).map((type) => (
                <TouchableOpacity
                  key={type}
                  onPress={() => setListType(type)}
                  style={[
                    styles.toggleBtn,
                    listType === type && styles.toggleBtnActive
                  ]}
                >
                  <Text style={[
                    styles.toggleText,
                    listType === type && styles.toggleTextActive
                  ]}>
                    {type === 'custom' ? 'Atual' : type === 'biweekly' ? 'Quinzenal' : 'Mensal'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Catalog */}
            <View style={{ gap: 16 }}>
              <Text style={styles.sectionTitle}>Categorias</Text>
              {CATALOG.map((category) => {
                const Icon = IconMap[category.icon] || Package;
                const isExpanded = expandedCategory === category.id;
                
                return (
                  <View key={category.id} style={styles.categoryCard}>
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
                        <Text style={styles.categoryName}>{category.name}</Text>
                      </View>
                      {isExpanded ? <ChevronDown size={24} color="#cbd5e1" /> : <ChevronRight size={24} color="#cbd5e1" />}
                    </TouchableOpacity>
                    
                    {isExpanded && (
                      <View style={styles.productList}>
                        {category.products.map((product) => (
                          <TouchableOpacity
                            key={product.id}
                            onPress={() => setSelectedProduct(product)}
                            style={styles.productItem}
                          >
                            <Text style={styles.productName}>{product.name}</Text>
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
              <Text style={styles.pageTitle}>Carrinho</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {currentList.filter(i => i.checked).length} / {currentList.length}
                </Text>
              </View>
            </View>

            {currentList.length === 0 ? (
              <View style={styles.emptyContainer}>
                <View style={styles.emptyIcon}>
                  <ShoppingCart size={40} color="#cbd5e1" />
                </View>
                <Text style={styles.emptyText}>Lista vazia</Text>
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
                <History size={64} color="#f1f5f9" />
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
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.tabBar}>
        <TouchableOpacity 
          onPress={() => setActiveTab('build')}
          style={[styles.tabItem, activeTab === 'build' && styles.tabItemActive]}
          accessibilityRole="tab"
          accessibilityLabel="Aba de montagem da lista"
        >
          <Plus size={28} color={activeTab === 'build' ? '#4f46e5' : '#cbd5e1'} />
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
          <Text style={[styles.tabLabel, activeTab === 'shop' && styles.tabLabelActive]}>Mercado</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          onPress={() => setActiveTab('history')}
          style={[styles.tabItem, activeTab === 'history' && styles.tabItemActive]}
          accessibilityRole="tab"
          accessibilityLabel="Aba de histórico de compras"
        >
          <History size={28} color={activeTab === 'history' ? '#4f46e5' : '#cbd5e1'} />
          <Text style={[styles.tabLabel, activeTab === 'history' && styles.tabLabelActive]}>Histórico</Text>
        </TouchableOpacity>
      </View>

      {/* Variation Modal */}
      <Modal visible={!!selectedProduct} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selectedProduct?.name}</Text>
              <TouchableOpacity 
                onPress={() => { setSelectedProduct(null); setTempQuantity(1); }} 
                style={styles.modalCloseBtn}
                accessibilityRole="button"
                accessibilityLabel="Fechar"
              >
                <X size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            <View style={styles.qtyPanel}>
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
            <ScrollView style={{ maxHeight: 240 }}>
              {selectedProduct?.variations.map((v) => (
                <TouchableOpacity
                  key={v.id}
                  onPress={() => {
                    const category = CATALOG.find(c => c.products.some(p => p.id === selectedProduct.id));
                    if (category && selectedProduct) addItem(selectedProduct, v, category.name, tempQuantity);
                  }}
                  style={styles.variationBtn}
                  accessibilityRole="button"
                  accessibilityLabel={`Adicionar ${v.name}`}
                >
                  <Text style={styles.variationBtnText}>{v.name}</Text>
                  <Plus size={24} color="#cbd5e1" />
                </TouchableOpacity>
              ))}
            </ScrollView>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#4f46e5',
    justifyContent: 'center',
    padding: 24,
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
    width: 96,
    height: 96,
    borderRadius: 32,
    backgroundColor: '#4f46e5',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 32,
    transform: [{ rotate: '3deg' }],
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  title: {
    fontSize: 40,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 8,
    color: '#0f172a',
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 40,
    fontWeight: '500',
    paddingHorizontal: 16,
    lineHeight: 20,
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
    padding: 24,
    backgroundColor: '#f8fafc',
    borderRadius: 24,
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
    borderWidth: 2,
    borderColor: '#f1f5f9',
  },
  button: {
    width: '100%',
    backgroundColor: '#4f46e5',
    paddingVertical: 24,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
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
  // Main Styles
  mainContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  mainHeader: {
    backgroundColor: '#4f46e5',
    padding: 16,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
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
    flex: 1,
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
  shopHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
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
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 80,
    backgroundColor: 'white',
    borderRadius: 48,
    borderWidth: 4,
    borderStyle: 'dashed',
    borderColor: '#f1f5f9',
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
    padding: 12,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    position: 'absolute',
    bottom: 0,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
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
  }
});
