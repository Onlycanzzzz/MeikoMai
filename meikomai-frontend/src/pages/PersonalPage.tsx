import { Box, Typography, Paper, Grid, Avatar, Button, Chip, Divider, CircularProgress } from '@mui/material';
import { Person, EmojiEvents, History, TrendingUp, Star, MusicNote, Refresh } from '@mui/icons-material';
import { useState, useEffect } from 'react';

// 落雪 API 基础配置
const API_BASE = 'https://maimai.lxns.net/api/v0';
const DEVELOPER_API_KEY = import.meta.env.VITE_LXNS_API_KEY;

interface PlayerData {
  name: string;
  rating: number;
  friend_code: string;
  course_rank: number;
  class_rank: number;
  trophy: {
    id: number;
    name: string;
    color: string;
  };
  icon: {
    id: number;
  };
  upload_time: string;
}

interface RecentPlay {
  title: string;
  score: number;
  difficulty: string;
  time: string;
  dx_rating: number;
  achievements: number;
  level: string;
  fc: string | null;
  fs: string | null;
  dx_score: number;
}

export default function PersonalPage() {
  const [loading, setLoading] = useState(false);
  const [playerData, setPlayerData] = useState<PlayerData | null>(null);
  const [recentPlays, setRecentPlays] = useState<RecentPlay[]>([]);
  const [error, setError] = useState('');

  // 从 localStorage 获取好友码
  const friendCode = localStorage.getItem('meikomai_friend_code');

  // 获取 Rating 颜色
  const getRatingColor = (rating: number) => {
    const ratingValue = rating; 
    if (rating >= 15000) return '#FF6BD6';   // 15000+
    if (rating >= 14500) return '#E8E8E8';   // 14500~14999
    if (rating >= 14000) return '#FFD700';   // 14000~14499
    if (rating >= 13000) return '#C0C0C0';   // 13000~13999
    if (rating >= 12000) return '#CD7F32';   // 12000~12999
    if (rating >= 10000) return '#9B59B6';   // 10000~11999
    if (rating >= 7000)  return '#E74C3C';   // 7000~9999
    if (rating >= 4000)  return '#E67E22';   // 4000~6999
    if (rating >= 2000)  return '#F1C40F';   // 2000~3999
    if (rating >= 1000)  return '#2ECC71';   // 1000~1999
    return '#3498DB';                        // 666~999
  }

  // FC/FS Label
  const getPlayTypeLabel = (fc: string | null, fs: string | null) => {
    if (fs === 'FS' || fs === 'FULL_SYNC') return 'FS';
    if (fs === 'FS+' || fs === 'FULL_SYNC_PLUS') return 'FS+';
    if (fc === 'FC' || fc === 'FULL_COMBO') return 'FC';
    if (fc === 'FC+' || fc === 'FULL_COMBO_PLUS') return 'FC+';
    return null;
  };

  const getPlayTypeColor = (type: string | null) => {
    if (!type) return null;
    if (type === 'FS' || type === 'FS+') return '#FF6B6B';
    if (type === 'FC' || type === 'FC+') return '#FFD700';
    return null;
  };

  // Level Color
  const getLevelColor = (level: string): string => {
    // 提取数字部分，支持 "14"、"14+"、"14.0" 等格式
    const numMatch = level.match(/(\d+)/);
    if (!numMatch) return '#91D5FF'; // 默认蓝色

    const num = parseInt(numMatch[1]);
    const isPlus = level.includes('+');

    // Lv.1 ~ Lv.15 颜色渐变
    if (num <= 4) return '#2ECC71';   // 绿 (1-4)
    if (num <= 6) return '#F1C40F';   // 黄 (5-6)
    if (num <= 8) return '#E67E22';   // 橙 (7-8)
    if (num <= 10) return '#E74C3C';  // 红 (9-10)
    if (num <= 12) return '#9B59B6';  // 紫 (11-12)
    if (num <= 13) return '#CD7F32';  // 铜 (13)
    if (num <= 14) {
        return isPlus ? '#FFD700' : '#C0C0C0'; // 14+ 金, 14 银
    }
    if (num <= 15) {
        return isPlus ? '#FF6BD6' : '#E8E8E8'; // 15+ 彩, 15 白金
    }
    return '#91D5FF'; // 默认
  };

  // 获取玩家数据
  const fetchPlayerData = async () => {
    if (!friendCode) {
      setError('请先在设置页面绑定舞萌 ID');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // 获取玩家基本信息
      const response = await fetch(`${API_BASE}/maimai/player/${friendCode}`, {
        headers: {
          'Authorization': DEVELOPER_API_KEY
        }
      });

      const result = await response.json();

      if (response.ok && result.data) {
        setPlayerData(result.data);
        // 同步更新 localStorage
        localStorage.setItem('meikomai_player_name', result.data.name);
        localStorage.setItem('meikomai_player_rating', String(result.data.rating));
      } else {
        setError(result.message || '获取玩家数据失败');
      }
      const recentResponse = await fetch(`${API_BASE}/maimai/player/${friendCode}/recents`, {
        headers: { 'Authorization': DEVELOPER_API_KEY }
      });
      const recentResult = await recentResponse.json();

      if (recentResponse.ok && recentResult.data) {
        const mappedPlays: RecentPlay[] = recentResult.data.map((item: any) => ({
          title: item.song_name || `曲目 ${item.id}`,
          score: item.achievements || 0,
          difficulty: item.level_index || item.level || 'UNKNOWN',
          time: item.play_time ? new Date(item.play_time).toLocaleString('zh-CN') : '未知',
          dx_rating: Math.floor(item.dx_rating || 0),
          achievements: item.achievements || 0,
          level: item.level || '',
          fc: item.fc || null,
          fs: item.fs || null,
          dx_score: item.dx_score || 0
        }));
        setRecentPlays(mappedPlays);
      } else {
        setRecentPlays([]);
      }
    } catch (err) {
      setError('网络请求失败，请检查网络连接');
    } finally {
      setLoading(false);
    }
  };

  // 页面加载时自动获取数据
  useEffect(() => {
    fetchPlayerData();
  }, []);

  // 段位映射
  const getRankName = (courseRank: number) => {
    const ranks = ['初级', '中级', '上级', '超上级', '皆传'];
    return ranks[courseRank - 1] || '未知';
  };

  // 奖杯颜色映射
  const getTrophyColor = (color: string) => {
    const colorMap: Record<string, string> = {
      'Bronze': '#CD7F32',
      'Silver': '#C0C0C0', 
      'Gold': '#FFD700',
      'Platinum': '#E5E4E2',
      'Rainbow': 'linear-gradient(135deg, red, orange, yellow, green, blue, indigo, violet)'
    };
    return colorMap[color] || '#2B7BE4';
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress sx={{ color: '#2B7BE4' }} />
      </Box>
    );
  }

  if (error) {
    return (
      <Paper sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
        <Typography variant="body1" color="error" gutterBottom>
          {error}
        </Typography>
        <Button
          variant="contained"
          onClick={fetchPlayerData}
          sx={{ mt: 2, bgcolor: '#2B7BE4' }}
        >
          重新加载
        </Button>
      </Paper>
    );
  }

  if (!playerData) {
    return (
      <Paper sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
        <Typography variant="body1" color="text.secondary" gutterBottom>
          暂无数据，请先在设置页面绑定舞萌 ID
        </Typography>
        <Button
          variant="contained"
          onClick={fetchPlayerData}
          sx={{ mt: 2, bgcolor: '#2B7BE4' }}
        >
          刷新数据
        </Button>
      </Paper>
    );
  }

  return (
    <Box>
      {/* 1. 用户信息卡片 */}
      <Paper sx={{ p: 3, borderRadius: 3, mb: 2, bgcolor: getRatingColor(playerData.rating), color: '#FFFFFF' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar 
            sx={{ 
              width: 72, 
              height: 72, 
              bgcolor: '#2B7BE4',
              fontSize: '2rem',
              fontWeight: 700,
              border: '3px solid #91D5FF'
            }}
          src={`https://assets2.lxns.net/maimai/icon/${playerData.icon.id}.png`}
          >
          </Avatar>
          <Box sx={{ textAlign: 'left', flex: 1 }}>
            <Typography variant="h5" fontWeight={700}>
              {playerData.name}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5, flexWrap: 'wrap' }}>
              <Typography variant="body2" color="#91D5FF">
                ID: {playerData.friend_code}
              </Typography>
              <Chip 
                label={getRankName(playerData.course_rank)} 
                size="small" 
                sx={{ 
                  bgcolor: '#2B7BE4', 
                  color: '#FFFFFF',
                  height: 20,
                  fontSize: '0.6rem',
                  fontWeight: 600
                }} 
              />
              {playerData.trophy && (
                <Chip 
                  label={playerData.trophy.name} 
                  size="small" 
                  sx={{ 
                    background: getTrophyColor(playerData.trophy.color),
                    color: '#FFFFFF',
                    height: 20,
                    fontSize: '0.6rem',
                    fontWeight: 600
                  }} 
                />
              )}
            </Box>
          </Box>
          <Button 
            variant="outlined" 
            size="small"
            startIcon={<Refresh />}
            onClick={fetchPlayerData}
            sx={{ 
              color: '#FFFFFF', 
              borderColor: '#91D5FF',
              '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255,255,255,0.1)' }
            }}
          >
            刷新
          </Button>
        </Box>
      </Paper>

      {/* 2. 核心数据统计 */}
      <Grid container spacing={1.5} sx={{ mb: 2 }}>
        <Grid item xs={4}>
          <Paper sx={{ p: 2, textAlign: 'center', borderRadius: 3 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
              <TrendingUp sx={{ fontSize: 14, color: '#2B7BE4' }} />
              Rating
            </Typography>
            <Typography variant="h6" fontWeight={700} color="#2B7BE4">
              {(playerData.rating)}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={4}>
          <Paper sx={{ p: 2, textAlign: 'center', borderRadius: 3 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
              <EmojiEvents sx={{ fontSize: 14, color: '#FAAD14' }} />
              段位
            </Typography>
            <Typography variant="h6" fontWeight={700} color="#001B3D">
              {getRankName(playerData.course_rank)}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={4}>
          <Paper sx={{ p: 2, textAlign: 'center', borderRadius: 3 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
              <History sx={{ fontSize: 14, color: '#91D5FF' }} />
              更新
            </Typography>
            <Typography variant="h6" fontWeight={700} color="#2B7BE4">
              {new Date(playerData.upload_time).toLocaleDateString()}
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* 3. 玩家详细信息 */}
      <Grid container spacing={1.5} sx={{ mb: 2 }}>
        <Grid item xs={6}>
          <Paper sx={{ p: 2, textAlign: 'center', borderRadius: 3 }}>
            <Typography variant="caption" color="text.secondary">
              <Star sx={{ fontSize: 14, color: '#FAAD14', verticalAlign: 'middle', mr: 0.5 }} />
              奖杯
            </Typography>
            <Typography variant="body2" fontWeight={600} color="#001B3D">
              {playerData.trophy?.name || '无'}
            </Typography>
          </Paper>
        </Grid>
        
      </Grid>

      {/* 4. 最近游玩记录 */}
      <Paper sx={{ p: 2, borderRadius: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="subtitle1" fontWeight={600}>
            🕐 最近游玩
          </Typography>
          <Button size="small" sx={{ color: '#2B7BE4' }}>
            查看全部 →
          </Button>
        </Box>
        <Divider sx={{ mb: 2 }} />
        {recentPlays.length > 0 ? (
          recentPlays.map((play, index) => (
            <Box 
              key={index} 
              sx={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                py: 1.5,
                borderBottom: index < recentPlays.length - 1 ? '1px solid #E6F7FF' : 'none'
              }}
            >
              <Box sx={{ textAlign: 'left' }}>
                <Typography variant="body2" fontWeight={600}>
                  {play.title}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                  <Chip 
                    label={play.level} 
                    size="small" 
                    sx={{ 
                      height: 16, 
                      fontSize: '0.4rem', 
                      bgcolor: getLevelColor(play.level),
                      color: '#FFFFFF'
                    }} 
                  />
                  <Typography variant="caption" color="text.secondary">
                    {play.time}
                  </Typography>
                  <Typography variant="caption" color={getLevelColor(play.level)}>
                    {play.level}
                  </Typography>

                </Box>
              </Box>
            </Box>
          ))
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
            暂无最近游玩记录
          </Typography>
        )}
      </Paper>
    </Box>
  );
}