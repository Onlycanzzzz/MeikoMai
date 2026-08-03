import { Box, Typography, Paper, TextField, Button, Switch, FormControlLabel, Divider, Alert, CircularProgress } from '@mui/material';
import { Save, Person, VpnKey, Notifications, Palette, CheckCircle } from '@mui/icons-material';
import { useState } from 'react';

// 落雪 API 基础配置
const API_BASE = 'https://maimai.lxns.net/api/v0';
// 从 .env 读取 API Key
const DEVELOPER_API_KEY = import.meta.env.VITE_LXNS_API_KEY;

export default function SettingsPage() {
  const [maiId, setMaiId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [playerInfo, setPlayerInfo] = useState<{ name: string; rating: number } | null>(null);

  // 验证舞萌 ID
  const handleSave = async () => {
    // 清空之前的状态
    setError('');
    setSuccess(false);
    setPlayerInfo(null);

    // 验证输入
    if (!maiId.trim()) {
      setError('请输入舞萌 ID');
      return;
    }

    if (!/^\d{1,20}$/.test(maiId.trim())) {
      setError('请输入正确的舞萌 ID');
      return;
    }

    setLoading(true);

    try {
      // 调用落雪 API 验证玩家是否存在
      const response = await fetch(`${API_BASE}/maimai/player/${maiId.trim()}`, {
        headers: {
          'Authorization': DEVELOPER_API_KEY
        }
      });

      const result = await response.json();

      if (response.ok && result.data) {
        // 验证成功，保存到 localStorage
        localStorage.setItem('meikomai_friend_code', maiId.trim());
        localStorage.setItem('meikomai_player_name', result.data.name);
        localStorage.setItem('meikomai_player_rating', result.data.rating);

        setPlayerInfo({
          name: result.data.name,
          rating: result.data.rating
        });
        setSuccess(true);
        alert(`绑定成功！\n玩家：${result.data.name}\nRating：${(result.data.rating)}`);
      } else {
        setError(result.message || '未找到该玩家，请检查舞萌 ID 是否正确');
      }
    } catch (err) {
      setError('网络请求失败，请检查网络连接');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Paper sx={{ p: 3, borderRadius: 3 }}>
        <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
          ⚙️ 修改信息
        </Typography>

        {/* 舞萌 ID */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
            <VpnKey sx={{ fontSize: 16, mr: 1, color: '#2B7BE4' }} />
            舞萌 ID（好友码）
          </Typography>
          <TextField
            fullWidth
            variant="outlined"
            size="small"
            value={maiId}
            onChange={(e) => setMaiId(e.target.value)}
            placeholder="输入好友码"
            disabled={loading}
            helperText="输入你的舞萌好友码，用于同步数据"
          />
        </Box>

        {/* 错误提示 */}
        {error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {/* 成功提示 */}
        {success && playerInfo && (
          <Alert 
            severity="success" 
            sx={{ mb: 2, borderRadius: 2 }}
            icon={<CheckCircle />}
          >
            已绑定：{playerInfo.name}（Rating: {(playerInfo.rating)}）
          </Alert>
        )}

        {/* 当前绑定状态 */}
        {!success && localStorage.getItem('meikomai_friend_code') && (
          <Alert severity="info" sx={{ mb: 2, borderRadius: 2 }}>
            当前已绑定：{localStorage.getItem('meikomai_player_name') || '未知玩家'}
          </Alert>
        )}

        <Divider sx={{ my: 3 }} />

        {/* 保存按钮 */}
        <Button
          variant="contained"
          fullWidth
          startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <Save />}
          onClick={handleSave}
          disabled={loading}
          sx={{
            bgcolor: '#2B7BE4',
            borderRadius: 3,
            py: 1.5,
            '&:hover': { bgcolor: '#0A3A6B' },
            '&:disabled': { bgcolor: '#91D5FF' }
          }}
        >
          {loading ? '验证中...' : '保存修改'}
        </Button>

        {/* 版本信息 */}
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', textAlign: 'center', mt: 3 }}
        >
          MeikoMai v1.0.0
        </Typography>
      </Paper>
    </Box>
  );
}