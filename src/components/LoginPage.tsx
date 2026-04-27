import { useState } from 'react';
import { motion } from 'framer-motion';
import { Cpu, User, Check, HardDrive, Shield, Sparkles } from 'lucide-react';

interface Vendor {
  name: string;
  file: string;
}

const VENDORS: Vendor[] = [
  { name: 'VendorA', file: 'vendorA.config' },
  { name: 'VendorB', file: 'ATE_Config.txt' },
  { name: 'VendorC', file: 'TestConfig.txt' },
];

interface LoginPageProps {
  onLogin: (username: string, vendor: Vendor) => void;
}

function FloatingParticle({ delay, x, y, size }: { delay: number; x: string; y: string; size: number }) {
  return (
    <motion.div
      className="absolute rounded-full bg-cyan-400/20"
      style={{ left: x, top: y, width: size, height: size }}
      animate={{
        y: [0, -30, 0],
        opacity: [0.2, 0.6, 0.2],
        scale: [1, 1.3, 1],
      }}
      transition={{
        duration: 4 + Math.random() * 3,
        repeat: Infinity,
        delay,
        ease: 'easeInOut',
      }}
    />
  );
}

function CircuitLine({ top, left, width, delay }: { top: string; left: string; width: string; delay: number }) {
  return (
    <motion.div
      className="absolute h-px bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent"
      style={{ top, left, width }}
      initial={{ opacity: 0, scaleX: 0 }}
      animate={{ opacity: 1, scaleX: 1 }}
      transition={{ duration: 2, delay, repeat: Infinity, repeatDelay: 3 }}
    />
  );
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [username, setUsername] = useState('');
  const [selectedVendor, setSelectedVendor] = useState<Vendor>(VENDORS[0]);

  const handleLogin = () => {
    if (username.trim()) {
      onLogin(username.trim(), selectedVendor);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url(/login-bg.jpg)' }}
      />
      
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-slate-950/70" />
      
      {/* Animated gradient orbs */}
      <motion.div
        className="absolute w-96 h-96 rounded-full bg-violet-600/20 blur-3xl"
        style={{ top: '10%', left: '10%' }}
        animate={{ x: [0, 50, 0], y: [0, 30, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute w-80 h-80 rounded-full bg-cyan-500/15 blur-3xl"
        style={{ bottom: '15%', right: '15%' }}
        animate={{ x: [0, -40, 0], y: [0, -20, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl"
        style={{ top: '50%', left: '50%' }}
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Floating particles */}
      <FloatingParticle delay={0} x="15%" y="20%" size={4} />
      <FloatingParticle delay={1.5} x="80%" y="30%" size={3} />
      <FloatingParticle delay={0.8} x="25%" y="70%" size={5} />
      <FloatingParticle delay={2.2} x="70%" y="60%" size={3} />
      <FloatingParticle delay={1} x="50%" y="15%" size={4} />
      <FloatingParticle delay={3} x="85%" y="75%" size={3} />

      {/* Circuit lines */}
      <CircuitLine top="25%" left="5%" width="200px" delay={0} />
      <CircuitLine top="45%" left="75%" width="150px" delay={1.5} />
      <CircuitLine top="65%" left="10%" width="180px" delay={3} />
      <CircuitLine top="35%" left="60%" width="120px" delay={2} />

      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Main card */}
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-md mx-4"
      >
        {/* Glow behind card */}
        <div className="absolute -inset-1 bg-gradient-to-r from-violet-500/30 via-cyan-500/20 to-purple-500/30 rounded-2xl blur-xl" />
        
        <div className="relative p-8 rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-white/10 shadow-2xl overflow-hidden">
          {/* Card top accent line */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 via-cyan-400 to-purple-500" />
          
          {/* Animated corner accents */}
          <div className="absolute top-3 left-3 w-6 h-6 border-l-2 border-t-2 border-cyan-500/40 rounded-tl-sm" />
          <div className="absolute top-3 right-3 w-6 h-6 border-r-2 border-t-2 border-cyan-500/40 rounded-tr-sm" />
          <div className="absolute bottom-3 left-3 w-6 h-6 border-l-2 border-b-2 border-cyan-500/40 rounded-bl-sm" />
          <div className="absolute bottom-3 right-3 w-6 h-6 border-r-2 border-b-2 border-cyan-500/40 rounded-br-sm" />

          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
              className="relative"
            >
              <div className="absolute -inset-3 bg-gradient-to-r from-violet-500/40 to-cyan-500/40 rounded-2xl blur-lg" />
              <div className="relative w-18 h-18 rounded-2xl bg-gradient-to-br from-violet-500 via-purple-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
                <Cpu className="w-10 h-10 text-white" />
              </div>
              {/* Orbiting dot */}
              <motion.div
                className="absolute -inset-4"
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              >
                <div className="absolute top-0 left-1/2 w-2 h-2 -translate-x-1/2 rounded-full bg-cyan-400 shadow-lg shadow-cyan-400/50" />
              </motion.div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-center mt-5"
            >
              <h1 className="text-3xl font-bold text-white tracking-tight">
                AI Test Agent
              </h1>
              <div className="flex items-center justify-center gap-2 mt-2">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <p className="text-sm text-slate-400">
                  Semiconductor Test Analytics Platform
                </p>
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              </div>
            </motion.div>
          </div>

          <div className="space-y-5">
            {/* Username */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              <label className="block text-sm font-medium text-slate-300 mb-2">Username</label>
              <div className="relative group">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500/50 transition-all"
                  onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                />
                <div className="absolute bottom-0 left-0 h-px w-0 group-focus-within:w-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-500" />
              </div>
            </motion.div>

            {/* Vendor Selection */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
            >
              <label className="block text-sm font-medium text-slate-300 mb-2">Select Vendor</label>
              <div className="space-y-2">
                {VENDORS.map((vendor) => (
                  <motion.button
                    key={vendor.name}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => setSelectedVendor(vendor)}
                    className={`w-full flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                      selectedVendor.name === vendor.name
                        ? 'bg-gradient-to-r from-violet-500/20 to-cyan-500/10 border-cyan-500/40 shadow-lg shadow-cyan-500/10'
                        : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                        selectedVendor.name === vendor.name
                          ? 'bg-cyan-500/20'
                          : 'bg-white/5'
                      }`}>
                        <HardDrive className={`w-4 h-4 ${
                          selectedVendor.name === vendor.name ? 'text-cyan-400' : 'text-slate-400'
                        }`} />
                      </div>
                      <div className="text-left">
                        <div className={`text-sm font-medium ${
                          selectedVendor.name === vendor.name ? 'text-white' : 'text-slate-300'
                        }`}>
                          {vendor.name}
                        </div>
                        <div className="text-xs text-slate-500">{vendor.file}</div>
                      </div>
                    </div>
                    {selectedVendor.name === vendor.name && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-6 h-6 rounded-full bg-cyan-500 flex items-center justify-center"
                      >
                        <Check className="w-3.5 h-3.5 text-white" />
                      </motion.div>
                    )}
                  </motion.button>
                ))}
              </div>
            </motion.div>

            {/* Security badge */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="flex items-center justify-center gap-2 py-2"
            >
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[11px] text-slate-500">Secure AI-powered testing environment</span>
            </motion.div>

            {/* Login Button */}
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(139,92,246,0.4)' }}
              whileTap={{ scale: 0.98 }}
              onClick={handleLogin}
              disabled={!username.trim()}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-violet-500 via-purple-600 to-cyan-500 text-white font-semibold text-sm shadow-lg shadow-violet-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all relative overflow-hidden group"
            >
              <span className="relative z-10">Login to Platform</span>
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-purple-600 to-violet-500 opacity-0 group-hover:opacity-100 transition-opacity"
              />
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
