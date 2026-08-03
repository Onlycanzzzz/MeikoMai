import './App.css';
import { TextField, Button, Container, Typography, Box } from '@mui/material';
import { useState } from 'react';

// 导入页面组件
import PersonalPage from './pages/PersonalPage';
import B50Page from './pages/B50Page';
import SongPage from './pages/SongPage';
import SettingsPage from './pages/SettingsPage';

function App() {
  const [currentPage, setCurrentPage] = useState('personal');

  function ChangePageType(page) {
    setCurrentPage(page);
  }

  // 根据当前页面渲染对应的组件
  function renderPage() {
    switch (currentPage) {
      case 'personal':
        return <PersonalPage />;
      case 'b50':
        return <B50Page />;
      case 'song':
        return <SongPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <PersonalPage />;
    }
  }

  return (
    <div className="App">
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h2" component="h1" gutterBottom sx={{ fontWeight: 300 }}>
            <Button variant="contained" onClick={() => ChangePageType('personal')}>个人</Button>
            <a> </a>
            <Button variant="contained" onClick={() => ChangePageType('b50')}>B50</Button>
            <a> </a>
            <Button variant="contained" onClick={() => ChangePageType('song')}>曲目查找</Button>
            <a> </a>
            <Button variant="contained" onClick={() => ChangePageType('settings')}>修改信息</Button>
          </Typography>

          {/* 内容区域 - 渲染对应的页面组件 */}
          <Box sx={{ mt: 4 }}>
            {renderPage()}
          </Box>
        </Box>
      </Container>
    </div>
  );
}

export default App;