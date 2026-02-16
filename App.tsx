import React, { useState, useEffect, useMemo } from 'react';
import { 
  StyleSheet, Text, View, Image, Pressable, Alert, 
  TextInput, KeyboardAvoidingView, ScrollView, Platform, 
  SafeAreaView, FlatList, ActivityIndicator 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import NetInfo from '@react-native-community/netinfo';

// --- Reusable Component สำหรับหน้า Currency ---
const CurrencyCard = ({ label, value, symbol }: any) => (
  <View style={styles.glassCard}>
    <Text style={styles.cardLabel}>{label}</Text>
    <View style={styles.cardValueRow}>
      <Text style={styles.cardSymbol}>{symbol}</Text>
      <Text style={styles.cardValue}>{value}</Text>
    </View>
  </View>
);

const CACHE_KEY = '@dashboard_cache';
const TODO_STORAGE_KEY = '@todo_queue';

export default function App() {

  const [activeTab, setActiveTab] = useState<'profile' | 'currency' | 'books' | 'dashboard' | 'todo'>('dashboard');
  const [selectedBook, setSelectedBook] = useState<any>(null); // สำหรับทำหน้า Detail แบบ Simple

  const [borderColor, setBorderColor] = useState('#3b82f6');

  const [books, setBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});

  const [cryptoData, setCryptoData] = useState<any>(null);
  const [weatherData, setWeatherData] = useState<any>(null);
  const [isOffline, setIsOffline] = useState(false);
  const [errors, setErrors] = useState<{ crypto?: string; weather?: string }>({});

  const [task, setTask] = useState('');
  const [todos, setTodos] = useState<any[]>([]);
  const [isConnected, setIsConnected] = useState<boolean | null>(true);

  // --- C1: Fetch Initial Data (Home Screen) ---
  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      try {
        // ดึงเฉพาะหัวข้อและชื่อเรื่อง (ห้ามโหลด description มาก่อน)
        const res = await axios.get('https://openlibrary.org/search.json?q=javascript&limit=10');
        setBooks(res.data.docs);
      } catch (e) {
        Alert.alert("Error", "ไม่สามารถดึงข้อมูลได้");
      } finally {
        setLoading(false);
      }
    };

    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected);
      if (state.isConnected) {
        syncData(todos); // C3: Auto-sync เมื่อเน็ตกลับมา
      }
    });

    loadLocalData();
    fetchBooks();
    fetchData();
    return () => unsubscribe();
  }, [isConnected]);

  // --- C3: State Synchronization Logic ---
  const toggleFavorite = (bookKey: string) => {
    setFavorites(prev => ({
      ...prev,
      [bookKey]: !prev[bookKey]
    }));
  };

  // --- ส่วนของ Currency Logic ---
  const [thb, setThb] = useState('');
  const conversions = useMemo(() => {
    const amount = parseFloat(thb);
    if (isNaN(amount) || !thb) return { usd: '0.00', jpy: '0.00', eur: '0.00' };
    return {
      usd: (amount * 0.028).toFixed(2),
      jpy: (amount * 4.15).toFixed(2),
      eur: (amount * 0.026).toFixed(2)
    };
  }, [thb]);

  const handlePress = (platform: string) => {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) color += letters[Math.floor(Math.random() * 16)];
    setBorderColor(color);
    Alert.alert('Platform Clicked', `You pressed ${platform}`);
  };

  // --- ส่วนแสดงผลหน้า Detail (C1, C4) ---
  if (selectedBook) {
    return <DetailScreen 
              book={selectedBook} 
              onBack={() => setSelectedBook(null)} 
              isFav={!!favorites[selectedBook.key]}
              onToggleFav={() => toggleFavorite(selectedBook.key)}
           />;
  }

  // --- C1: Parallel Fetching Logic ---
  const fetchData = async () => {
    setLoading(true);
    setErrors({});
    setIsOffline(false);

    try {
      // ใช้ Promise.allSettled เพื่อให้ Partial Failure (C2) ทำงานได้
      // แม้ API หนึ่งล่ม อีกตัวยังทำงานต่อได้
      const [cryptoRes, weatherRes] = await Promise.allSettled([
        axios.get('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=thb'),
        axios.get('https://api.openweathermap.org/data/2.5/weather?q=Bangkok&units=metric&appid=YOUR_API_KEY') // ใส่ Key ของคุณ
      ]);

      let newCrypto = null;
      let newWeather = null;
      let currentErrors = {};

      // ตรวจสอบผลลัพธ์ Crypto
      if (cryptoRes.status === 'fulfilled') {
        newCrypto = cryptoRes.value.data;
        setCryptoData(newCrypto);
      } else {
        currentErrors = { ...currentErrors, crypto: "Crypto Service Unavailable" };
      }

      // ตรวจสอบผลลัพธ์ Weather
      if (weatherRes.status === 'fulfilled') {
        newWeather = weatherRes.value.data;
        setWeatherData(newWeather);
      } else {
        currentErrors = { ...currentErrors, weather: "Weather Service Unavailable" };
      }

      setErrors(currentErrors);

      // --- C3: Caching Successful Data ---
      if (newCrypto || newWeather) {
        const cache = { 
          crypto: newCrypto || cryptoData, 
          weather: newWeather || weatherData,
          timestamp: new Date().toLocaleString()
        };
        await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(cache));
      }

    } catch (e) {
      // --- C3: Offline Mode (Flight Mode Test) ---
      loadCache();
    } finally {
      setLoading(false);
    }
  };

  const loadCache = async () => {
    const savedData = await AsyncStorage.getItem(CACHE_KEY);
    if (savedData) {
      const parsed = JSON.parse(savedData);
      setCryptoData(parsed.crypto);
      setWeatherData(parsed.weather);
      setIsOffline(true);
    }
  };

  const loadLocalData = async () => {
    const data = await AsyncStorage.getItem(TODO_STORAGE_KEY);
    if (data) setTodos(JSON.parse(data));
  };

  // --- C1: Offline Insertion & Unique ID ---
  const addTask = async () => {
    if (!task.trim()) return;

    const newTodo = {
      id: Date.now().toString(), // Unique ID
      title: task,
      status: 'Pending', // เริ่มต้นเป็น Pending เสมอ
    };

    const updatedTodos = [...todos, newTodo];
    setTodos(updatedTodos);
    setTask('');
    
    // บันทึกลงเครื่องทันที (C1)
    await AsyncStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(updatedTodos));

    // ถ้ามีเน็ตให้ลอง Sync ทันที
    if (isConnected) syncData(updatedTodos);
  };

  // --- C3 & C4: Auto-Sync Engine & Prevention of Duplicates ---
  const syncData = async (currentTodos: any[]) => {
    const pendingItems = currentTodos.filter(item => item.status === 'Pending');
    if (pendingItems.length === 0) return;

    const updatedTodos = [...currentTodos];

    for (let item of pendingItems) {
      try {
        // จำลองการเรียก API (Mock API Call)
        console.log(`Syncing: ${item.title}`);
        await new Promise(resolve => setTimeout(resolve, 1000)); 

        // C4: เมื่อ Success อัปเดตสถานะเป็น Synced ในเมมโมรี่และ Storage
        const index = updatedTodos.findIndex(t => t.id === item.id);
        if (index !== -1) {
          updatedTodos[index].status = 'Synced';
        }
      } catch (error) {
        console.log("Sync failed for", item.title);
      }
    }

    setTodos(updatedTodos);
    await AsyncStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(updatedTodos));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={[styles.statusBanner, { backgroundColor: isConnected ? '#10b981' : '#ef4444' }]}>
        <Text style={styles.statusText}>
          {isConnected ? '● Online' : '○ Offline - Changes will be queued'}
        </Text>
      </View>
      <View style={styles.tabHeader}>
        {['profile', 'currency', 'books', 'dashboard', 'todo'].map((tab: any) => (
          <Pressable 
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[styles.tabButton, activeTab === tab && styles.tabActive]}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab.toUpperCase()}
            </Text>
          </Pressable>
        ))}
      </View>

      {activeTab === 'dashboard' ? (
        <ScrollView contentContainerStyle={styles.container}>
          {/* C1: Single Loading Spinner at corner */}
          <View style={styles.headerRow}>
            <Text style={styles.title}>Dashboard</Text>
            {loading && <ActivityIndicator size="small" color="#fff" />}
          </View>

          {/* C3: Offline Mode Banner */}
          {isOffline && (
            <View style={styles.offlineBanner}>
              <Text style={styles.offlineText}>⚠️ Offline Mode: Showing Cached Data</Text>
            </View>
          )}

          <Pressable style={styles.syncButton} onPress={fetchData}>
            <Text style={styles.syncText}>🔄 Sync Data</Text>
          </Pressable>

          {/* C2: Partial Failure Handling - Crypto Card */}
          <View style={styles.glassCard}>
            <Text style={styles.cardHeader}>🚀 Crypto Prices (THB)</Text>
            {errors.crypto ? (
              <Text style={styles.errorText}>{errors.crypto}</Text>
            ) : cryptoData ? (
              <View>
                <Text style={styles.dataText}>Bitcoin: ฿{cryptoData.bitcoin?.thb.toLocaleString()}</Text>
                <Text style={styles.dataText}>Ethereum: ฿{cryptoData.ethereum?.thb.toLocaleString()}</Text>
              </View>
            ) : <Text style={styles.dataText}>No Data</Text>}
          </View>

          {/* C2: Partial Failure Handling - Weather Card */}
          <View style={styles.glassCard}>
            <Text style={styles.cardHeader}>☀️ Bangkok Weather</Text>
            {errors.weather ? (
              <Text style={styles.errorText}>{errors.weather}</Text>
            ) : weatherData ? (
              <View>
                <Text style={styles.dataText}>Temp: {weatherData.main?.temp}°C</Text>
                <Text style={styles.dataText}>Condition: {weatherData.weather?.[0].description}</Text>
              </View>
            ) : <Text style={styles.dataText}>No Data</Text>}
          </View>

        </ScrollView>
      ) : activeTab === 'books' ? (
        <View style={styles.container}>
          <Text style={styles.title}>📚 Book Finder</Text>
          {loading ? (
            <ActivityIndicator size="large" color="#fff" style={{marginTop: 50}} />
          ) : (
            <FlatList
              data={books}
              keyExtractor={(item) => item.key}
              renderItem={({ item }) => (
                <Pressable style={styles.bookItem} onPress={() => setSelectedBook(item)}>
                  <View style={{flex: 1}}>
                    <Text style={styles.bookTitle}>
                      {item.title} {favorites[item.key] ? '❤️ (Favorite)' : ''}
                    </Text>
                    <Text style={styles.bookAuthor}>{item.author_name?.[0] || 'Unknown Author'}</Text>
                  </View>
                  <Text style={{color: '#fff'}}>❯</Text>
                </Pressable>
              )}
            />
          )}
        </View>
      ) : activeTab === 'currency' ? (
        /* โค้ดส่วน Currency เดิม */
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{flex: 1}}>
          <ScrollView contentContainerStyle={styles.centeredContent}>
            <Text style={styles.converterTitle}>Currency Converter</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Enter THB"
              keyboardType="numeric"
              value={thb}
              onChangeText={setThb}
            />
            <CurrencyCard label="United States" value={conversions.usd} symbol="$" />
            <CurrencyCard label="Japanese Yen" value={conversions.jpy} symbol="¥" />
            <CurrencyCard label="Euro" value={conversions.eur} symbol="€" />
          </ScrollView>
        </KeyboardAvoidingView>
      ) : activeTab === 'todo' ? (
        <View style={styles.container}>
          <Text style={styles.title}>Persistent To-Do</Text>
          
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="What needs to be done?"
              value={task}
              onChangeText={setTask}
            />
            <Pressable style={styles.addButton} onPress={addTask}>
              <Text style={styles.addButtonText}>Add</Text>
            </Pressable>
          </View>

          <FlatList
            data={todos}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <View style={styles.todoItem}>
                <Text style={styles.todoTitle}>{item.title}</Text>
                <View style={[styles.badge, { backgroundColor: item.status === 'Synced' ? '#d1fae5' : '#fee2e2' }]}>
                  <Text style={[styles.badgeText, { color: item.status === 'Synced' ? '#065f46' : '#991b1b' }]}>
                    {item.status}
                  </Text>
                </View>
              </View>
            )}
          />
        </View>
      ) : (
        /* โค้ดส่วน Profile เดิม */
        <View style={styles.centeredContent}>
              <View style={[styles.imageWrapper, { borderColor: borderColor }]}>
                <Image 
                  source={{ uri: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix' }} 
                  style={styles.profileImage}
                />
              </View>
              <Text style={styles.nameText}>John Doe</Text>
              <Text style={styles.bioText}>Full-Stack Developer | CU Student</Text>
              <View style={styles.buttonContainer}>
                {['GitHub', 'Facebook', 'LinkedIn'].map((p) => (
                  <Pressable key={p} onPress={() => handlePress(p)} style={styles.button}>
                    <Text style={styles.buttonText}>{p}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
      )}
    </SafeAreaView>
  );
}

// --- C1, C2: Detail Screen with Lazy Loading ---
function DetailScreen({ book, onBack, isFav, onToggleFav }: any) {
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // C1: Lazy Loading - ดึงข้อมูลเพิ่มเฉพาะเมื่อเข้าหน้า Detail
    const fetchDetail = async () => {
      try {
        const res = await axios.get(`https://openlibrary.org${book.key}.json`);
        const desc = res.data.description;
        setDescription(typeof desc === 'object' ? desc.value : desc || 'No description available.');
      } catch (e) {
        setDescription('Failed to load description.');
      } finally {
        setLoading(false); // C4: ปิด Loading แอนิเมชัน
      }
    };
    fetchDetail();
  }, [book.key]);

  return (
    <SafeAreaView style={[styles.safeArea, {backgroundColor: '#1e293b'}]}>
      <ScrollView contentContainerStyle={{padding: 20}}>
        <Pressable onPress={onBack} style={styles.backButton}><Text style={{color: '#fff'}}>❮ Back</Text></Pressable>
        
        <Text style={styles.detailTitle}>{book.title}</Text>
        <Text style={styles.detailAuthor}>By {book.author_name?.[0]}</Text>

        <View style={styles.glassCard}>
          {loading ? (
            <ActivityIndicator color="#fff" /> // C4: วงล้อหมุนขณะโหลด
          ) : (
            <Text style={{color: '#fff', lineHeight: 22}}>{description}</Text>
          )}
        </View>

        <Pressable 
          onPress={onToggleFav} 
          style={[styles.favButton, isFav && {backgroundColor: '#ef4444'}]}
        >
          <Text style={styles.favButtonText}>{isFav ? '❤️ Unfavorite' : '🤍 Mark as Favorite'}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // เพิ่ม/แก้ไข Styles
  safeArea: { flex: 1, backgroundColor: '#6366f1' },
  container: { flex: 1, padding: 20 },
  title: { fontSize: 28, fontWeight: '900', color: '#fff', marginBottom: 20 },
  bookItem: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.1)', 
    padding: 15, borderRadius: 15, marginBottom: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' 
  },
  bookTitle: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  bookAuthor: { color: '#cbd5e1', fontSize: 13, marginTop: 4 },
  
  // Detail Styles
  detailTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginTop: 20 },
  detailAuthor: { color: '#94a3b8', fontSize: 16, marginBottom: 20 },
  backButton: { alignSelf: 'flex-start', padding: 10, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 10 },
  favButton: { marginTop: 20, padding: 15, backgroundColor: '#10b981', borderRadius: 15, alignItems: 'center' },
  favButtonText: { color: '#fff', fontWeight: 'bold' },

  // Styles เดิมจาก Lab ก่อนหน้า
  tabHeader: { flexDirection: 'row', backgroundColor: '#00000030', margin: 10, borderRadius: 15, padding: 5 },
  tabButton: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  tabActive: { backgroundColor: '#fff' },
  tabText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
  tabTextActive: { color: '#6366f1' },
  centeredContent: { padding: 20, alignItems: 'center' },
  glassCard: { width: '100%', backgroundColor: 'rgba(255, 255, 255, 0.2)', borderRadius: 24, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.4)', elevation: 10 },
  cardLabel: { color: '#fff', fontSize: 14 },
  cardValueRow: { flexDirection: 'row', alignItems: 'baseline' },
  cardSymbol: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  cardValue: { color: '#fff', fontSize: 32, fontWeight: '900' },
  textInput: { backgroundColor: '#fff', width: '100%', padding: 15, borderRadius: 15, marginBottom: 20, fontSize: 18 },
  imageWrapper: { width: 120, height: 120, borderRadius: 60, borderWidth: 4, borderColor: '#fff', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  profileImage: { width: 100, height: 100, borderRadius: 50 },
  nameText: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
  bioText: { color: '#fff', opacity: 0.8 },
  buttonContainer: { width: '100%', marginTop: 20 },
  button: { backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 10, alignItems: 'center' },
  buttonText: { color: '#6366f1', fontWeight: 'bold' },
  converterTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 20 },

  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  
  // C3: Offline Banner Styles
  offlineBanner: { backgroundColor: '#f59e0b', padding: 10, borderRadius: 10, marginBottom: 15 },
  offlineText: { color: '#000', fontWeight: 'bold', textAlign: 'center', fontSize: 12 },
  
  syncButton: { backgroundColor: '#3b82f6', padding: 12, borderRadius: 12, alignItems: 'center', marginBottom: 20 },
  syncText: { color: '#fff', fontWeight: 'bold' },

  // C2: Glassmorphism Card (จาก LAB ก่อนหน้า)
  cardHeader: { color: '#fff', fontSize: 14, fontWeight: 'bold', marginBottom: 10, uppercase: true },
  dataText: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 5 },
  errorText: { color: '#ef4444', fontWeight: 'bold', italic: true },

  statusBanner: { padding: 8, alignItems: 'center' },
  statusText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  inputContainer: { flexDirection: 'row', marginBottom: 20 },
  input: { flex: 1, backgroundColor: '#fff', padding: 12, borderRadius: 10, marginRight: 10 },
  addButton: { backgroundColor: '#3b82f6', padding: 12, borderRadius: 10, justifyContent: 'center' },
  addButtonText: { color: '#fff', fontWeight: 'bold' },
  todoItem: { 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)', padding: 15, borderRadius: 12, marginBottom: 10 
  },
  todoTitle: { color: '#fff', fontSize: 16 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText: { fontSize: 10, fontWeight: 'bold' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' }
});