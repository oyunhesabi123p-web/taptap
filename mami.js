import React, { useState, useEffect, useRef } from 'react';
import { Zap, Users, Rocket, TrendingUp, Battery, MousePointerClick, Bot } from 'lucide-react';

const TapToEarnGame = () => {
  const [coins, setCoins] = useState(0);
  const [energy, setEnergy] = useState(1000);
  const [maxEnergy, setMaxEnergy] = useState(1000);
  const [referrals, setReferrals] = useState([]);
  const [clickPower, setClickPower] = useState(1);
  const [autoClickEnabled, setAutoClickEnabled] = useState(false);
  const [energyRechargeRate, setEnergyRechargeRate] = useState(1);
  const [turboUses, setTurboUses] = useState(6);
  const [fullEnergyUses, setFullEnergyUses] = useState(12);
  const [turboActive, setTurboActive] = useState(false);
  
  const [activeTab, setActiveTab] = useState('home');
  const [floatingTexts, setFloatingTexts] = useState([]);
  const [isAnimating, setIsAnimating] = useState(false);
  // Kullanıcı ID'si bot'tan alınacaksa bu initial değeri değiştirebilirsiniz
  const [userId] = useState(() => {
    if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe.user) {
      return window.Telegram.WebApp.initDataUnsafe.user.id.toString();
    }
    return Math.random().toString(36).substr(2, 9);
  });
  const [referralLink, setReferralLink] = useState('');
  
  const coinRef = useRef(null);
  const floatingIdRef = useRef(0);
  const autoClickIntervalRef = useRef(null);
  const turboTimeoutRef = useRef(null);

  // Initialize Telegram Web App and referral link
  useEffect(() => {
    if (window.Telegram && window.Telegram.WebApp) {
      window.Telegram.WebApp.ready(); // Telegram Web App'i hazırla
      window.Telegram.WebApp.expand(); // Uygulamayı tam ekran yap
      
      const tgUser = window.Telegram.WebApp.initDataUnsafe.user;
      if (tgUser && tgUser.id) {
        // Eğer kullanıcı ID'si Telegram'dan alınabiliyorsa, referral link'i ona göre ayarla
        setReferralLink(`https://t.me/klickosbot?start=${tgUser.id}`);
        console.log("Telegram User ID:", tgUser.id);
        console.log("Telegram User Name:", tgUser.username || tgUser.first_name);
      } else {
        setReferralLink(`https://t.me/klickosbot?start=${userId}`);
      }
    } else {
      setReferralLink(`https://t.me/klickosbot?start=${userId}`);
    }
  }, [userId]);

  // Energy recharge effect
  useEffect(() => {
    const interval = setInterval(() => {
      setEnergy(prev => {
        if (prev < maxEnergy) {
          return Math.min(prev + energyRechargeRate, maxEnergy);
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [maxEnergy, energyRechargeRate]);

  // Auto click effect
  useEffect(() => {
    if (autoClickEnabled) {
      autoClickIntervalRef.current = setInterval(() => {
        handleCoinClick({ clientX: window.innerWidth / 2, clientY: window.innerHeight / 2 }, true);
      }, 100);
    } else {
      if (autoClickIntervalRef.current) {
        clearInterval(autoClickIntervalRef.current);
      }
    }

    return () => {
      if (autoClickIntervalRef.current) {
        clearInterval(autoClickIntervalRef.current);
      }
    };
  }, [autoClickEnabled, energy, clickPower, turboActive]);

  const handleCoinClick = (e, isAuto = false) => {
    const currentClickPower = turboActive ? clickPower * 5 : clickPower;
    
    if (energy >= currentClickPower) {
      setCoins(prev => prev + currentClickPower);
      setEnergy(prev => prev - currentClickPower);
      setIsAnimating(true);
      setTimeout(() => setIsAnimating(false), 100);

      if (!isAuto) {
        const id = floatingIdRef.current++;
        const newFloating = {
          id,
          x: e.clientX,
          y: e.clientY,
          value: `+${currentClickPower}`
        };
        
        setFloatingTexts(prev => [...prev, newFloating]);
        
        setTimeout(() => {
          setFloatingTexts(prev => prev.filter(item => item.id !== id));
        }, 1000);
      }
    }
  };

  const purchaseBoost = (type, cost) => {
    if (type === 'fullenergy' && fullEnergyUses > 0) {
      setEnergy(maxEnergy);
      setFullEnergyUses(prev => prev - 1);
      return;
    }
    
    if (type === 'turbo' && turboUses > 0 && !turboActive) {
      setTurboActive(true);
      setTurboUses(prev => prev - 1);
      
      if (turboTimeoutRef.current) {
        clearTimeout(turboTimeoutRef.current);
      }
      
      turboTimeoutRef.current = setTimeout(() => {
        setTurboActive(false);
      }, 20000);
      return;
    }
    
    if (coins >= cost) {
      setCoins(prev => prev - cost);
      
      switch(type) {
        case 'multitap':
          setClickPower(prev => prev + 1);
          break;
        case 'energy':
          setMaxEnergy(prev => prev + 500);
          setEnergy(prev => prev + 500);
          break;
        case 'recharge':
          setEnergyRechargeRate(prev => prev + 1);
          break;
        case 'autoclick':
          setAutoClickEnabled(true);
          break;
      }
    }
  };

  const addReferral = (name) => {
    const newReferral = {
      id: Date.now(),
      name: name || `User${Math.floor(Math.random() * 10000)}`,
      coins: 0,
      rank: 'Bronze',
      bonus: 1000
    };
    
    setReferrals(prev => [...prev, newReferral]);
    setCoins(prev => prev + 1000);
  };

  const copyReferralLink = () => {
    navigator.clipboard.writeText(referralLink);
    // Telegram Web App için feedback
    if (window.Telegram && window.Telegram.WebApp) {
      window.Telegram.WebApp.showPopup({
        message: 'Davet linki kopyalandı!',
        buttons: [{ id: 'ok', type: 'ok' }]
      });
    } else {
      alert('Davet linki kopyalandı!');
    }
  };

  const HomeScreen = () => (
    <div className="flex flex-col items-center justify-between h-full p-4">
      <div className="w-full flex flex-col items-center gap-4">
        <button className="w-full bg-gray-800 text-white py-3 px-6 rounded-xl flex items-center justify-between">
          <span className="text-lg">Join squad</span>
          <span>›</span>
        </button>

        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-5xl font-bold text-white">{coins.toLocaleString()}</span>
          </div>
          <div className="text-yellow-300 text-lg mb-2">Klickos Coin</div>
          <div className="flex items-center justify-center gap-2 text-orange-300">
            <span className="text-2xl">🏆</span>
            <span className="text-xl">Bronze</span>
            <span>›</span>
          </div>
        </div>
      </div>

      <div className="relative flex items-center justify-center my-8">
        <div 
          ref={coinRef}
          onClick={handleCoinClick}
          className={`w-64 h-64 rounded-full bg-gradient-to-br from-yellow-300 via-yellow-400 to-orange-500 flex items-center justify-center cursor-pointer transition-transform ${isAnimating ? 'scale-95' : 'scale-100'} shadow-2xl`}
          style={{
            boxShadow: '0 0 100px rgba(251, 191, 36, 0.5), inset 0 0 50px rgba(255, 255, 255, 0.3)'
          }}
        >
          <div className="w-48 h-48 rounded-full bg-gradient-to-br from-yellow-200 to-yellow-400 flex items-center justify-center">
            {/* BURADA DEĞİŞİKLİK YAPILDI: ▲ SİMGESİ YERİNE "KLICKOS" METNİ */}
            <span className="text-5xl font-bold text-orange-600">Klickos</span>
          </div>
        </div>
        
        {floatingTexts.map(text => (
          <div
            key={text.id}
            className="absolute text-3xl font-bold text-yellow-300 pointer-events-none animate-float"
            style={{
              left: text.x,
              top: text.y,
              animation: 'float 1s ease-out forwards'
            }}
          >
            {text.value}
          </div>
        ))}
      </div>

      <div className="w-full">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Zap className="text-yellow-400" size={24} />
            <span className="text-white text-xl font-bold">{energy}</span>
            <span className="text-gray-400">/ {maxEnergy}</span>
          </div>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-3">
          <div 
            className="bg-gradient-to-r from-yellow-400 to-orange-500 h-3 rounded-full transition-all"
            style={{ width: `${(energy / maxEnergy) * 100}%` }}
          ></div>
        </div>
      </div>
    </div>
  );

  const ReferralsScreen = () => (
    <div className="p-4">
      <h2 className="text-2xl font-bold text-white mb-4">{referrals.length} Frens</h2>
      <p className="text-blue-400 mb-6">How to make 1M?</p>
      
      <div className="bg-gray-800 rounded-xl p-4 mb-6">
        <div className="text-white font-semibold mb-2">Your Referral Link</div>
        <div className="flex gap-2">
          <input 
            type="text" 
            value={referralLink}
            readOnly
            className="flex-1 bg-gray-700 text-white px-3 py-2 rounded-lg text-sm"
          />
          <button 
            onClick={copyReferralLink}
            className="bg-blue-500 text-white px-4 py-2 rounded-lg font-semibold"
          >
            Copy
          </button>
        </div>
        <div className="text-gray-400 text-sm mt-2">
          Share this link to earn 1000 Klickos per friend!
        </div>
      </div>

      <h3 className="text-xl font-bold text-white mb-4">Frens List</h3>
      
      {referrals.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">👥</div>
          <div className="text-gray-400 text-lg">No frens yet</div>
          <div className="text-gray-500 text-sm mt-2">Invite friends to start earning!</div>
        </div>
      ) : (
        <div className="space-y-2 mb-6">
          {referrals.map((referral, i) => (
            <div key={referral.id} className="bg-gray-800 rounded-xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center text-xl font-bold text-white">
                  {referral.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    <span className="text-white">{referral.name}</span>
                    <span className="text-xl">⭐</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm">
                    <span className="text-yellow-600">🏆 {referral.rank}</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-yellow-500">💰</span>
                    <span className="text-white">{referral.coins.toLocaleString()}</span>
                  </div>
                </div>
              </div>
              <div className="text-yellow-500 font-bold">+{referral.bonus}</div>
            </div>
          ))}
        </div>
      )}

      <button 
        onClick={() => addReferral()}
        className="w-full bg-gradient-to-r from-orange-400 to-orange-600 text-white py-4 rounded-xl text-lg font-bold"
      >
        Invite a fren
      </button>
      
      <div className="mt-4 text-center text-gray-400 text-sm">
        (For demo: Click button to simulate a referral)
      </div>
    </div>
  );

  const BoostsScreen = () => (
    <div className="p-4">
      <h2 className="text-2xl font-bold text-white mb-4">Free daily boosters</h2>
      
      <div className="grid grid-cols-2 gap-3 mb-6">
        <button 
          onClick={() => purchaseBoost('turbo', 0)}
          className="bg-gray-800 rounded-xl p-4 text-left"
          disabled={turboUses === 0 || turboActive}
        >
          <div className="flex justify-between items-start mb-2">
            <span className="text-white font-semibold">Turbo</span>
            <span className="text-3xl">🚀</span>
          </div>
          <span className="text-gray-400 text-sm">{turboUses}/6 available</span>
        </button>

        <button 
          onClick={() => purchaseBoost('fullenergy', 0)}
          className="bg-gray-800 rounded-xl p-4 text-left"
          disabled={fullEnergyUses === 0 || energy === maxEnergy}
        >
          <div className="flex justify-between items-start mb-2">
            <span className="text-white font-semibold">Full Energy</span>
            <span className="text-3xl">⚡</span>
          </div>
          <span className="text-gray-400 text-sm">{fullEnergyUses}/12 available</span>
        </button>
      </div>

      <h3 className="text-xl font-bold text-white mb-4">Boosters</h3>
      
      <div className="space-y-3">
        <button 
          onClick={() => purchaseBoost('autoclick', 10000)}
          className="w-full bg-gray-800 rounded-xl p-4 flex items-center justify-between"
          disabled={autoClickEnabled || coins < 10000}
        >
          <div className="flex items-center gap-3">
            <div className="text-4xl">🤖</div>
            <div className="text-left">
              <div className="text-white font-semibold">Auto Tap bot</div>
              <div className="text-gray-400 text-sm">Taps when you're asleep</div>
              <div className="flex items-center gap-1 mt-1">
                <div className="w-5 h-5 rounded-full bg-yellow-500"></div>
                <span className="text-white font-bold">10,000</span>
              </div>
            </div>
          </div>
          {autoClickEnabled && <span className="text-green-500 text-sm">ON</span>}
        </button>

        <button 
          onClick={() => purchaseBoost('multitap', 1000)}
          className="w-full bg-gray-800 rounded-xl p-4 flex items-center justify-between"
          disabled={coins < 1000}
        >
          <div className="flex items-center gap-3">
            <div className="text-4xl">☝️</div>
            <div className="text-left">
              <div className="text-white font-semibold">Multitap</div>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-5 h-5 rounded-full bg-yellow-500"></div>
                <span className="text-white font-bold">1,000</span>
                <span className="text-gray-400">• Lvl {clickPower}</span>
              </div>
            </div>
          </div>
          <span className="text-gray-400">›</span>
        </button>

        <button 
          onClick={() => purchaseBoost('recharge', 1000)}
          className="w-full bg-gray-800 rounded-xl p-4 flex items-center justify-between"
          disabled={coins < 1000}
        >
          <div className="flex items-center gap-3">
            <div className="text-4xl">⚡</div>
            <div className="text-left">
              <div className="text-white font-semibold">Recharging speed</div>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-5 h-5 rounded-full bg-yellow-500"></div>
                <span className="text-white font-bold">1,000</span>
                <span className="text-gray-400">• Lvl {energyRechargeRate}</span>
              </div>
            </div>
          </div>
          <span className="text-gray-400">›</span>
        </button>

        <button 
          onClick={() => purchaseBoost('energy', 1000)}
          className="w-full bg-gray-800 rounded-xl p-4 flex items-center justify-between"
          disabled={coins < 1000}
        >
          <div className="flex items-center gap-3">
            <div className="text-4xl">🔋</div>
            <div className="text-left">
              <div className="text-white font-semibold">Energy Limit</div>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-5 h-5 rounded-full bg-yellow-500"></div>
                <span className="text-white font-bold">1,000</span>
                <span className="text-gray-400">• {maxEnergy}</span>
              </div>
            </div>
          </div>
          <span className="text-gray-400">›</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="w-full h-screen bg-gradient-to-b from-orange-900 via-orange-700 to-orange-500 overflow-hidden">
      <style>{`
        @keyframes float {
          0% {
            transform: translateY(0) scale(1);
            opacity: 1;
          }
          100% {
            transform: translateY(-100px) scale(1.5);
            opacity: 0;
          }
        }
        
        .animate-float {
          animation: float 1s ease-out forwards;
        }
      `}</style>

      <div className="h-full flex flex-col">
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'home' && <HomeScreen />}
          {activeTab === 'referrals' && <ReferralsScreen />}
          {activeTab === 'boosts' && <BoostsScreen />}
        </div>

        <div className="bg-orange-400 bg-opacity-80 backdrop-blur-sm rounded-t-3xl p-4">
          <div className="flex justify-around items-center">
            <button 
              onClick={() => setActiveTab('referrals')}
              className={`flex flex-col items-center gap-1 ${activeTab === 'referrals' ? 'text-white' : 'text-orange-200'}`}
            >
              <Users size={28} />
              <span className="text-sm font-semibold">Frens</span>
            </button>
            
            <button 
              onClick={() => setActiveTab('home')}
              className={`flex flex-col items-center gap-1 ${activeTab === 'home' ? 'text-white' : 'text-orange-200'}`}
            >
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-300 to-orange-400 flex items-center justify-center shadow-lg -mt-8 border-4 border-orange-400">
                {/* BURADA DEĞİŞİKLİK YAPILDI: ▲ SİMGESİ YERİNE "KLICKOS" METNİ */}
                <span className="text-2xl font-bold text-orange-600">Klickos</span>
              </div>
            </button>
            
            <button 
              onClick={() => setActiveTab('boosts')}
              className={`flex flex-col items-center gap-1 ${activeTab === 'boosts' ? 'text-white' : 'text-orange-200'}`}
            >
              <Rocket size={28} />
              <span className="text-sm font-semibold">Boosts</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TapToEarnGame;
