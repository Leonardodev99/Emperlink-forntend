import { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import '../styles/Dashboard.css';

// Helpers
const getUser = (users, id) => users.find(u => u.id === id) || { name: 'Desconhecido', avatar: '👤' };
const formatDate = (iso) => {
  const d = new Date(iso);
  const now = new Date();
  const diff = (now - d) / 1000;
  if (diff < 60) return 'agora';
  if (diff < 3600) return `${Math.floor(diff / 60)}min`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return d.toLocaleDateString('pt-PT');
};

function Dashboard() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('feed');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ===== STATE GLOBAL REAL DO BACKEND =====
  const [users, setUsers] = useState([]); 
  const [notifications, setNotifications] = useState([]); 
  const [messages, setMessages] = useState([]); 
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [currentUser, setCurrentUser] = useState(null); // Estado dinâmico do utilizador logado

  // 🔄 1. Carregar os dados do Utilizador Autenticado Atual
  useEffect(() => {
    async function fetchMe() {
      try {
        const response = await api.get('/profiles/me'); 
        console.log('✅ UTILIZADOR AUTENTICADO:', response.data);
        setCurrentUser(response.data);
      } catch (err) {
        console.error('Erro ao buscar utilizador atual:', err.message);
        // Fallback de segurança temporário caso a sessão caia
        navigate('/login');
      }
    }
    fetchMe();
  }, [navigate]);

  // 🔄 2. Efeito para carregar os UTILIZADORES REAIS do backend
  useEffect(() => {
    async function fetchRealUsers() {
      try {
        setLoadingUsers(true);
        const response = await api.get('/users');
        setUsers(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        console.error('Erro ao buscar utilizadores reais no Dashboard:', err.message);
      } finally {
        setLoadingUsers(false);
      }
    }
    fetchRealUsers();
  }, []);
  
  useEffect(() => {
    const token = localStorage.getItem('@EmpreLink:token'); // ✅ CHAVE CORRETA
    console.log('🔐 TOKEN NO FRONTEND:', token);
  }, []);

 
  useEffect(() => {
    const tokenFromStorage = localStorage.getItem('@EmpreLink:token');
    const userFromStorage = localStorage.getItem('@EmpreLink:user');
    
    console.log('🔍 TOKEN ID (do token JWT):', tokenFromStorage ? JSON.parse(atob(tokenFromStorage.split('.')[1])).id : 'sem token');
    console.log('🔍 USER ID (do localStorage):', userFromStorage ? JSON.parse(userFromStorage).id : 'sem user');
  }, []);

  // 🔄 3. Efeito para carregar o Inbox inicial logo no Dashboard
  // 🔄 3. Efeito para carregar o Inbox inicial logo no Dashboard
  useEffect(() => {
    async function fetchInitialData() {
      try {
        const messagesRes = await api.get('/messages/inbox');
        setMessages(messagesRes.data);

        // 🔔 Também carregue as notificações aqui
        const notificationsRes = await api.get('/notifications');
        setNotifications(notificationsRes.data);
      } catch (error) {
        console.error('Erro ao carregar dados:', error.message);
      }
    }

    if (currentUser?.id) {
      fetchInitialData();
    }
  }, [currentUser]);

  // 📊 Contadores para badges em tempo real
  const unreadMessages = useMemo(() => {
    if (!currentUser?.id) return 0;
    return messages.filter(m => String(m.receiver_id) === String(currentUser.id) && !m.is_read).length;
  }, [messages, currentUser]);

  const unreadNotifs = useMemo(() => {
  if (!currentUser?.id) return 0;
  return notifications.filter(n => String(n.user_id) === String(currentUser.id) && !n.is_read).length;
}, [notifications, currentUser]);

  const sections = [
    { id: 'feed', label: 'Feed', icon: '🏠' },
    { id: 'profile', label: 'Perfil', icon: '👤' },
    { id: 'posts', label: 'Publicações', icon: '📝' },
    { id: 'messages', label: 'Mensagens', icon: '💬', badge: unreadMessages },
    { id: 'groups', label: 'Grupos', icon: '👥' },
    { id: 'follows', label: 'Seguidores', icon: '🔗' },
    { id: 'notifications', label: 'Notificações', icon: '🔔', badge: unreadNotifs },
    { id: 'ratings', label: 'Avaliações', icon: '⭐' },
    { id: 'reports', label: 'Denúncias', icon: '🚩' },
    { id: 'users', label: 'Utilizadores', icon: '🌐' },
  ];

  const handleSectionClick = (id) => {
    setActiveSection(id);
    setSidebarOpen(false);
  };

  if (!currentUser) {
    return <div className="dash-empty" style={{ color: '#fff', padding: '2rem' }}>A autenticar sessão...</div>;
  }

  return (
    <div className="dash-screen">
      {/* SIDEBAR */}
      <aside className={`dash-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="dash-sidebar-header">
          <div className="dash-logo">⚡ Emperlink</div>
          <button className="dash-close-btn" onClick={() => setSidebarOpen(false)}>✕</button>
        </div>
        <div className="dash-user-card">
          <div className="dash-user-avatar">
            {currentUser.profile_image || currentUser.avatar ? (
              <img 
                src={`http://localhost:3007/images/${currentUser.profile_image || currentUser.avatar}`} 
                alt="" 
                style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} 
              />
            ) : (
              currentUser.name?.charAt(0).toUpperCase()
            )}
          </div>
          <div className="dash-user-info">
            <div className="dash-user-name">{currentUser.name}</div>
            <div className="dash-user-type">{currentUser.user_type || currentUser.type}</div>
          </div>
        </div>
        <nav className="dash-nav">
          {sections.map(s => (
            <button
              key={s.id}
              className={`dash-nav-item ${activeSection === s.id ? 'active' : ''}`}
              onClick={() => handleSectionClick(s.id)}
            >
              <span className="dash-nav-icon">{s.icon}</span>
              <span className="dash-nav-label">{s.label}</span>
              {s.badge > 0 && <span className="dash-nav-badge">{s.badge}</span>}
            </button>
          ))}
        </nav>
        <button className="dash-logout" onClick={() => navigate('/login')}>
          ⏏ Sair
        </button>
      </aside>

      {/* OVERLAY MOBILE */}
      {sidebarOpen && <div className="dash-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* MAIN */}
      <main className="dash-main">
        <header className="dash-topbar">
          <button className="dash-menu-btn" onClick={() => setSidebarOpen(true)}>☰</button>
          <h1 className="dash-title">{sections.find(s => s.id === activeSection)?.label}</h1>
        </header>

        <div className="dash-content">
          {loadingUsers && activeSection === 'ratings' ? (
            <div className="dash-empty">A sincronizar utilizadores da Base de Dados...</div>
          ) : (
            <>
              {activeSection === 'feed' && <FeedSection currentUser={currentUser} />}
              {activeSection === 'profile' && <ProfileSection users={users} setUsers={setUsers} />}
              {/* Ajustado para não depender de variáveis mockadas excluídas */}
              {activeSection === 'posts' && <PostsSection users={users} />} 
              
              {/* 💬 SEÇÃO DE MENSAGENS COM ESTADO REAL */}
              {activeSection === 'messages' && (
                <MessagesSection 
                  messages={messages} 
                  setMessages={setMessages} 
                  users={users} 
                  currentUser={currentUser}
                  getUser={getUser}
                  formatDate={formatDate}
                  socket={window.socket}
                />
              )}
              
              {activeSection === 'groups' && <GroupsSection users={users} />}
              {activeSection === 'follows' && <FollowsSection users={users} />}
              {activeSection === 'notifications' && <NotificationsSection notifications={notifications} setNotifications={setNotifications} currentUser={currentUser} />}
              {activeSection === 'ratings' && <RatingsSection users={users} currentUser={currentUser} />}
              {activeSection === 'reports' && <ReportsSection users={users} currentUser={currentUser} />}
              {activeSection === 'users' && <UsersSection users={users} currentUser={currentUser} />}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

// ============== MESSAGES SECTION ==============
function MessagesSection({ messages, setMessages, users, currentUser, getUser, formatDate, socket }) {
  const [activeChat, setActiveChat] = useState(null);
  const [newMsg, setNewMsg] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef(null);
  
  // 💡 REFERÊNCIA PARA O SCROLL ESTILO WHATSAPP
  const messagesEndRef = useRef(null);

  // 🔌 Sincronizar presença online do utilizador
  useEffect(() => {
    if (currentUser?.id && socket) {
      socket.emit('user_online', currentUser.id);
    }
  }, [currentUser, socket]);

  // 💡 FUNÇÃO AUXILIAR PARA FAZER SCROLL AUTOMÁTICO ATÉ AO FUNDO
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Executa o scroll sempre que a conversa ativa mudar ou novas mensagens entrarem
  useEffect(() => {
    if (activeChat) {
      scrollToBottom();
    }
  }, [messages, activeChat, isTyping]);

  // 💬 Carregar conversa ativa do banco de dados
useEffect(() => {
  if (!activeChat) return;

  const fetchConversation = async () => {
    try {
      const response = await api.get(`/messages/conversation/${activeChat}`);
      setMessages(prev => {
        const existingIds = new Set(response.data.map(m => m.id));
        const filteredPrev = prev.filter(m => !existingIds.has(m.id));
        return [...filteredPrev, ...response.data];
      });

      // Marcar mensagens como lidas
      const unreadMsgs = response.data.filter(
        m => String(m.sender_id) === String(activeChat) && String(m.receiver_id) === String(currentUser.id) && !m.is_read
      );
      for (const m of unreadMsgs) {
        await api.put(`/messages/read/${m.id}`);
        socket?.emit('read', { messageId: m.id });
      }
    } catch (error) {
      console.error('Erro ao carregar conversa:', error.message);
    }
  };

  fetchConversation();
}, [activeChat, currentUser.id]);

  // 🔌 Ouvir Socket Events em tempo real
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (message) => {
      console.log('🔌 Nova mensagem via socket:', message);
      
      setMessages(prev => {
        if (prev.some(m => m.id === message.id)) {
          console.log('⚠️ Mensagem duplicada via socket');
          return prev;
        }
        return [...prev, message];
      });
    };

    const handleTyping = ({ from }) => { 
      if (String(from) === String(activeChat)) setIsTyping(true); 
    };
    
    const handleStopTyping = ({ from }) => { 
      if (String(from) === String(activeChat)) setIsTyping(false); 
    };
    
    const handleReadStatus = (messageId) => {
      setMessages(prev => prev.map(m => m.id === messageId ? { ...m, is_read: true } : m));
    };

    socket.on('new_message', handleNewMessage);
    socket.on('typing', handleTyping);
    socket.on('stop_typing', handleStopTyping);
    socket.on('read', handleReadStatus);

    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('typing', handleTyping);
      socket.off('stop_typing', handleStopTyping);
      socket.off('read', handleReadStatus);
    };
  }, [socket, activeChat, setMessages]);

  const handleInputChange = (e) => {
    setNewMsg(e.target.value);
    if (!socket || !activeChat) return;
    socket.emit('typing', { to: activeChat });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stop_typing', { to: activeChat });
    }, 2000);
  };

  // 🚀 Enviar Mensagem CORRIGIDO
  const send = async () => {
    if (!newMsg.trim() || !activeChat || !currentUser?.id) return;
    
    const textToSend = newMsg.trim();
    setNewMsg('');

    try {
      const response = await api.post('/messages', { 
        receiver_id: String(activeChat), 
        content: textToSend 
      });

      console.log('✅ Resposta do servidor:', response.data);

      // ✅ ADIÇÃO DIRETA - SEM NORMALIZAÇÃO EXCESSIVA
      setMessages(prev => {
        if (prev.some(m => m.id === response.data.id)) {
          console.warn('⚠️ Mensagem duplicada detectada (POST)');
          return prev;
        }
        
        console.log('✅ Mensagem adicionada ao estado:', response.data);
        return [...prev, response.data];
      });

      // Emite via socket
      socket?.emit('send_message', { 
        sender_id: String(currentUser.id), 
        receiver_id: String(activeChat), 
        content: textToSend 
      });

      socket?.emit('stop_typing', { to: activeChat });
      
      // Scroll após atualização
      setTimeout(() => {
        scrollToBottom();
      }, 100);

    } catch (error) {
      console.error('❌ Erro ao enviar mensagem:', error.message);
      setNewMsg(textToSend); 
    }
  };

  const removeMsg = async (id) => {
    try {
      await api.delete(`/messages/${id}`);
      setMessages(prev => prev.filter(m => m.id !== id));
    } catch (error) {
      console.error('Erro ao remover mensagem:', error.message);
    }
  };

  // 🗃️ Agrupamento do Inbox
  const inbox = useMemo(() => {
    const partnerIds = new Set();
    
    messages.forEach(m => {
      const sId = m.sender_id || m.senderId;
      const rId = m.receiver_id || m.receiverId;
      
      if (sId && rId) {
        if (String(sId) === String(currentUser.id)) partnerIds.add(String(rId));
        if (String(rId) === String(currentUser.id)) partnerIds.add(String(sId));
      }
    });

    return [...partnerIds].map(id => {
      const last = [...messages].reverse().find(m => {
        const sId = String(m.sender_id || m.senderId);
        const rId = String(m.receiver_id || m.receiverId);
        return (sId === String(id) && rId === String(currentUser.id)) || 
               (sId === String(currentUser.id) && rId === String(id));
      });
      
      const unread = messages.filter(m => {
        const sId = String(m.sender_id || m.senderId);
        const rId = String(m.receiver_id || m.receiverId);
        return sId === String(id) && rId === String(currentUser.id) && !m.is_read;
      }).length;

      return { user: getUser(users, id), last, unread };
    });
  }, [messages, users, currentUser?.id]);

  // 💬 Filtro cronológico da conversa ativa
  const conversation = useMemo(() => {
    if (!activeChat || !currentUser?.id) return [];
    
    const activeId = String(activeChat);
    const userId = String(currentUser.id);

    console.log('🔍 DEBUG conversation useMemo:', {
    activeChat,
    currentUser_id: currentUser?.id,
    messages_count: messages.length,
    messages_sample: messages.slice(0, 2),
    filtered: messages.filter(m => {
      const sId = String(m.sender_id || m.senderId);
      const rId = String(m.receiver_id || m.receiverId);
      const match = (sId === userId && rId === activeId) || (sId === activeId && rId === userId);
      return match;
    })
  });

    return messages
      .filter(m => {
        const sId = String(m.sender_id || m.senderId);
        const rId = String(m.receiver_id || m.receiverId);
        return (sId === userId && rId === activeId) || (sId === activeId && rId === userId);
      })
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  }, [messages, activeChat, currentUser?.id]);

  const availableUsers = useMemo(() => {
    return users.filter(u => String(u.id) !== String(currentUser.id));
  }, [users, currentUser.id]);

  if (activeChat) {
    return (
      <div>
        <button className="dash-btn dash-btn-secondary" onClick={() => setActiveChat(null)}>← Inbox</button>
        <h3 style={{ color: '#fff', margin: '1rem 0' }}>{getUser(users, activeChat).name}</h3>
        
        {/* INTERFACE DE CONVERSA ESTILO WHATSAPP */}
        <div className="dash-chat" style={{ minHeight: '350px', maxHeight: '450px', overflowY: 'auto', background: '#1e1e24', padding: '1rem', borderRadius: '8px' }}>
          {conversation.map(m => (
            <div key={m.id} className={`dash-msg ${String(m.sender_id) === String(currentUser.id) ? 'mine' : ''}`} style={{ margin: '0.5rem 0' }}>
              <p style={{ color: '#fff' }}>{m.content}</p>
              <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                <small style={{ color: '#aaa', fontSize: '0.70rem' }}>{formatDate(m.created_at || m.createdAt)}</small>
                {/* Ícone de verificação de leitura estilo WhatsApp (✔/✔✔) */}
                {String(m.sender_id) === String(currentUser.id) && (
                  <span style={{ fontSize: '0.75rem', color: m.is_read ? '#00ffcc' : '#aaa' }}>
                    {m.is_read ? '✓✓' : '✓'}
                  </span>
                )}
              </div>
              {String(m.sender_id) === String(currentUser.id) && (
                <button className="dash-icon-btn" onClick={() => removeMsg(m.id)} style={{ display: 'block', marginTop: '4px' }}>🗑</button>
              )}
            </div>
          ))}
          {isTyping && <div className="dash-typing" style={{ color: '#00ffcc', fontStyle: 'italic', fontSize: '0.85rem' }}>A escrever...</div>}
          
          {/* ANCORA INVISÍVEL PARA SCROLL */}
          <div ref={messagesEndRef} />
        </div>

        <div className="dash-row" style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
          <input 
            className="dash-input" 
            placeholder="Escrever mensagem..." 
            value={newMsg} 
            onChange={handleInputChange} 
            onKeyDown={e => e.key === 'Enter' && send()} 
            style={{ flex: 1 }} 
          />
          <button className="dash-btn" onClick={send}>Enviar</button>
        </div>
      </div>
    );
  }

  return (
    <div className="dash-list">
      <div style={{ marginBottom: '1.5rem', background: '#1e1e24', padding: '1rem', borderRadius: '8px' }}>
        <label style={{ color: '#fff', display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Nova Conversa:</label>
        <select 
          className="dash-input"
          onChange={(e) => {
            if (e.target.value) {
              setActiveChat(e.target.value);
              e.target.value = '';
            }
          }}
          defaultValue=""
          style={{ width: '100%', background: '#2d2d38', color: '#fff', border: '1px solid #444', padding: '8px', borderRadius: '4px' }}
        >
          <option value="" disabled>Selecione um utilizador para conversar...</option>
          {availableUsers.map(u => (
            <option key={u.id} value={u.id}>{u.name} ({u.user_type || u.type || 'Membro'})</option>
          ))}
        </select>
      </div>

      <hr style={{ border: '0', borderTop: '1px solid #333', marginBottom: '1rem' }} />

      {inbox.length === 0 && <div className="dash-empty">Sem conversas ativas no histórico.</div>}
      
      {inbox.map(({ user, last, unread }) => (
        <button key={user.id} className="dash-card dash-card-clickable" onClick={() => setActiveChat(user.id)} style={{ width: '100%', textAlign: 'left', margin: '0.5rem 0' }}>
          <div className="dash-card-header" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="dash-avatar" style={{ background: '#333', padding: '8px', borderRadius: '50%' }}>{user.avatar || user.name?.charAt(0).toUpperCase()}</div>
            <div style={{ flex: 1 }}>
              <div className="dash-card-author" style={{ fontWeight: 'bold' }}>{user.name}</div>
              <div className="dash-card-time" style={{ color: '#aaa' }}>{last?.content?.slice(0, 40)}</div>
            </div>
            {unread > 0 && <span className="dash-nav-badge" style={{ background: '#ff4a4a', color: '#fff', padding: '2px 8px', borderRadius: '10px' }}>{unread}</span>}
          </div>
        </button>
      ))}
    </div>
  );
}


// ============== FEED ==============

function FeedSection({ currentUser }) {
  const [feedTab, setFeedTab] = useState('personal'); // personal | global | groups
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Função para carregar o feed correspondente à aba ativa do backend
  const loadFeed = async () => {
    try {
      setLoading(true);
      setPosts([]); // Limpa o estado antes de carregar o novo feed

      let endpoint = '/feed/user'; // Default: Personalizado
      if (feedTab === 'global') endpoint = '/feed/global';
      if (feedTab === 'groups') endpoint = '/feed/groups';

      const response = await api.get(endpoint);
      setPosts(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error(`Erro ao carregar o feed [${feedTab}]:`, error.message);
    } finally {
      setLoading(false);
    }
  };

  // Recarrega os posts sempre que o utilizador mudar de aba
  useEffect(() => {
    loadFeed();
  }, [feedTab]);

  // Função para reagir a um post (Garante consistência ou chama endpoint de reactions futuro)
  const toggleReaction = async (postId) => {
    try {
      
       await api.post(`/reactions/${postId}`);
       loadFeed();
      alert('Funcionalidade de reação será integrada com o teu ReactionRoutes!');
    } catch (error) {
      console.error('Erro ao reagir ao post:', error.message);
    }
  };

  // Função rápida para disparar uma denúncia direta a partir do post
  const handleReportPost = async (postId) => {
    const reason = prompt('Qual é o motivo da denúncia para esta publicação? (Mínimo 5 caracteres)');
    if (!reason) return;
    if (reason.length < 5) {
      alert('O motivo precisa de ter pelo menos 5 caracteres.');
      return;
    }

    try {
      await api.post('/reports', { post_id: postId, reason });
      alert('Publicação denunciada com sucesso à moderação.');
    } catch (error) {
      console.error('Erro ao denunciar post:', error.message);
      alert(error.response?.data?.error || 'Não foi possível enviar a denúncia.');
    }
  };

  // Formatação de data simples caso não tenhas uma global
  const formatPostDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-PT', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div>
      {/* NAVEGAÇÃO ENTRE ABAS DO FEED */}
      <div className="dash-tabs">
        <button 
          className={`dash-tab ${feedTab === 'personal' ? 'active' : ''}`} 
          onClick={() => setFeedTab('personal')}
        >
          📢 Personalizado
        </button>
        <button 
          className={`dash-tab ${feedTab === 'global' ? 'active' : ''}`} 
          onClick={() => setFeedTab('global')}
        >
          🌍 Global
        </button>
        <button 
          className={`dash-tab ${feedTab === 'groups' ? 'active' : ''}`} 
          onClick={() => setFeedTab('groups')}
        >
          👥 Grupos
        </button>
      </div>

      {/* LISTAGEM DE POSTS DINÂMICA */}
      <div className="dash-list">
        {loading ? (
          <div className="dash-empty">A sintonizar a tua rede...</div>
        ) : posts.length === 0 ? (
          <div className="dash-empty">Nenhum post para mostrar nesta secção.</div>
        ) : (
          posts.map(post => {
            // Extrai o autor populado pelo Sequelize Include
            const author = post.author || { name: 'Utilizador Desconhecido', profile_image: null };
            
            // Verifica se o utilizador logado reagiu (pode ser ajustado conforme a tua estrutura de reactions na BD)
            const userReacted = false; 

            return (
              <article key={post.id} className="dash-card">
                <header className="dash-card-header">
                  {author.profile_image ? (
                    <img 
                      src={`http://localhost:3007/${author.profile_image}`} 
                      alt={author.name} 
                      className="dash-avatar-img"
                      style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', marginRight: '10px' }}
                    />
                  ) : (
                    <div className="dash-avatar">
                      {author.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="dash-card-author">{author.name}</div>
                    <div className="dash-card-time">{formatPostDate(post.created_at || post.createdAt)}</div>
                  </div>
                </header>

                {/* CONTEÚDO DO POST */}
                <p className="dash-card-content" style={{ marginTop: '1rem', color: '#fff' }}>
                  {post.content}
                </p>

                {/* IMAGENS DO POST (Mapeadas a partir do alias 'images' do PostImage) */}
                {post.images && post.images.length > 0 && (
                  <div className="dash-post-images" style={{ display: 'grid', gap: '0.5rem', margin: '1rem 0' }}>
                    {post.images.map(img => (
                      <img 
                        key={img.id} 
                        src={`http://localhost:3007/${img.image_url}`} 
                        alt="Conteúdo do post" 
                        style={{ width: '100%', maxHeight: '350px', objectFit: 'cover', borderRadius: '6px' }}
                      />
                    ))}
                  </div>
                )}

                {/* HASHTAGS (Mapeadas a partir do Include de Hashtags) */}
                {post.hashtags && post.hashtags.length > 0 && (
                  <div className="dash-tags" style={{ marginBottom: '1rem' }}>
                    {post.hashtags.map((h, index) => (
                      <span key={index} className="dash-tag">#{h.name}</span>
                    ))}
                  </div>
                )}

                {/* BOTÕES DE AÇÃO */}
                <footer className="dash-card-actions">
                  <button 
                    className={`dash-action ${userReacted ? 'active' : ''}`} 
                    onClick={() => toggleReaction(post.id)}
                  >
                    ❤ {post.likes_count || 0}
                  </button>
                  <button className="dash-action">
                    💬 {post.comments_count || 0}
                  </button>
                  <button 
                    className="dash-action" 
                    onClick={() => handleReportPost(post.id)} 
                    title="Denunciar Publicação"
                    style={{ marginLeft: 'auto' }}
                  >
                    🚩
                  </button>
                </footer>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}

// ============== PROFILE ==============

function ProfileSection({ ratings }) {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [hasProfile, setHasProfile] = useState(true); // Controla se o perfil existe ou não
  
  // Estados para o formulário
  const [bio, setBio] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [editing, setEditing] = useState(false);

  // 1. Carregar perfil do backend
  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await api.get('/profiles/me');
        
        setProfile(response.data);
        setBio(response.data.user?.bio || '');
        setPhone(response.data.phone || '');
        setAddress(response.data.address || '');
        setHasProfile(true);
      } catch (err) {
        // Se retornar 404, significa que o utilizador existe mas o perfil ainda não foi criado
        if (err.response && err.response.status === 404) {
          setHasProfile(false);
        } else {
          console.error('Erro ao carregar o perfil:', err.message);
        }
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  // 2. Criar o perfil inicial (POST)
  const handleCreateProfile = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      // Envia os dados para a rota POST '/' 
      const response = await api.post('/profiles', {
        bio,
        phone,
        address
      });

      window.location.reload();
    } catch (err) {
      console.error('Erro ao criar perfil:', err.response?.data || err.message);
      alert(err.response?.data?.error || 'Erro ao criar o teu perfil.');
      setLoading(false);
    }
  };

  // 3. Atualizar o perfil existente (PUT)
  const handleUpdateProfile = async () => {
    try {
      const response = await api.put(`/profiles/${profile.id}`, { 
        bio,
        phone,
        address 
      });

      if (response.data) {
        setProfile(response.data.profile); // 💡 Substitui o objeto inteiro pelo perfil atualizado retornado pelo backend estruturado
        setEditing(false);
      }
    } catch (err) {
      console.error('Erro ao atualizar perfil:', err.response?.data || err.message);
      alert(err.response?.data?.error || 'Erro ao atualizar perfil.');
    }
  };

  if (loading) return <div className="dash-empty">A processar dados do perfil...</div>;

  // ===== CENÁRIO A: FORMULÁRIO DE CRIAÇÃO (Se não tiver perfil no banco de dados) =====
  if (!hasProfile) {
    return (
      <div className="dash-profile">
        <div className="dash-profile-card">
          <div className="dash-profile-avatar">👋</div>
          <h2>Bem-vindo ao EmpreLink!</h2>
          <p className="dash-profile-type" style={{ marginBottom: '1.5rem' }}>
            Completa o teu perfil para começares a navegar
          </p>

          <form onSubmit={handleCreateProfile} style={{ textAlign: 'left' }}>
            <label style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>Biografia</label>
            <textarea 
              className="dash-input" 
              value={bio} 
              onChange={e => setBio(e.target.value)} 
              placeholder="Conta-nos um pouco sobre ti, tuas competências..." 
              rows={3}
              required
            />

            <label style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>Telefone</label>
            <input 
              className="dash-input" 
              type="text"
              value={phone} 
              onChange={e => setPhone(e.target.value)} 
              placeholder="Ex: +244 9xx xxx xxx" 
            />

            <label style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>Endereço / Localização</label>
            <input 
              className="dash-input" 
              type="text"
              value={address} 
              onChange={e => setAddress(e.target.value)} 
              placeholder="Ex: Luanda, Angola" 
            />

            <button type="submit" className="dash-btn" style={{ width: '100%', marginTop: '1rem' }}>
              Criar Meu Perfil
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ===== CENÁRIO B: VISUALIZAÇÃO / EDIÇÃO (Se o perfil já existir) =====
  const myRatings = ratings ? ratings.filter(r => r.ratedId === profile.user_id) : [];
  const avgRating = myRatings.length ? (myRatings.reduce((a, r) => a + r.score, 0) / myRatings.length).toFixed(1) : '—';
  const avatarUrl = profile.user?.avatar ? `http://localhost:3007/images/${profile.user.avatar}` : null;

  return (
    <div className="dash-profile">
      <div className="dash-profile-card">
        <div className="dash-profile-avatar">
          {avatarUrl ? (
            <img src={avatarUrl} alt="Avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
          ) : (
            '👤'
          )}
        </div>
        
        {!editing ? (
          <>
            <h2>{profile.user?.name}</h2>
            <p className="dash-profile-type">{profile.user?.user_type}</p>
            <p className="dash-profile-bio">{profile.bio || 'Sem biografia definida.'}</p>
            
            <div style={{ textAlign: 'left', fontSize: '0.85rem', margin: '1rem 0', color: 'rgba(255,255,255,0.7)' }}>
              <p>📱 <strong>Telefone:</strong> {profile.phone || 'Não preenchido'}</p>
              <p>📍 <strong>Localização:</strong> {profile.address || 'Não preenchida'}</p>
            </div>

            <p>⭐ {avgRating} ({myRatings.length} avaliações)</p>
            <button className="dash-btn" onClick={() => setEditing(true)}>Editar perfil</button>
          </>
        ) : (
          <div style={{ textAlign: 'left' }}>
            <label style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>Nome (Utilizador)</label>
            <input 
              className="dash-input" 
              value={profile.user?.name || ''} 
              disabled 
              style={{ opacity: 0.5, cursor: 'not-allowed' }}
            />
            
            <label style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>Biografia</label>
            <textarea 
              className="dash-input" 
              value={bio} 
              onChange={e => setBio(e.target.value)} 
              rows={3} 
            />

            <label style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>Telefone</label>
            <input 
              className="dash-input" 
              value={phone} 
              onChange={e => setPhone(e.target.value)} 
            />

            <label style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>Endereço</label>
            <input 
              className="dash-input" 
              value={address} 
              onChange={e => setAddress(e.target.value)} 
            />
            
            <div className="dash-row" style={{ marginTop: '1rem' }}>
              <button className="dash-btn dash-btn-secondary" onClick={() => setEditing(false)}>Cancelar</button>
              <button className="dash-btn" onClick={handleUpdateProfile}>Guardar</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Publicação

// Função utilitária para formatar data de forma simples
function formatDateNow(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function PostsSection({ currentUser }) {
  const [posts, setPosts] = useState([]);
  const [newContent, setNewContent] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | mine
  const [openComments, setOpenComments] = useState(null); 
  const [postComments, setPostComments] = useState({}); 
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [reactionCounts, setReactionCounts] = useState({}); // 🆕 Contagem de reações
  const [userReactions, setUserReactions] = useState({}); // 🆕 Reações do utilizador atual

  // 💡 Define a URL base aqui para evitar erros de referência nas imagens
  const API_URL = 'http://localhost:3007'; 

  // 1. Carregar todos os posts iniciais
  useEffect(() => {
    loadPosts();
  }, [filter]);

  async function loadPosts() {
    try {
      setLoading(true);
      let response;
      if (filter === 'mine') {
        response = await api.get(`/posts/user/${currentUser?.id}`);
      } else {
        response = await api.get('/posts');
      }
      const postsData = Array.isArray(response.data) ? response.data : [];
      setPosts(postsData);
      
      // 🆕 Carregar contagem de reações para cada post
      for (const post of postsData) {
        loadReactionCounts(post.id);
      }
    } catch (err) {
      console.error('Erro ao carregar posts:', err.message);
    } finally {
      setLoading(false);
    }
  }

  // 🆕 Carregar contagem de reações de um post
  async function loadReactionCounts(postId) {
    try {
      const response = await api.get(`/reactions/${postId}/count`); 
      setReactionCounts(prev => ({ ...prev, [postId]: response.data }));
    } catch (err) {
      console.error('Erro ao carregar reações:', err.message);
    }
  }

  // 🆕 Função para adicionar/atualizar reação
  const handleReaction = async (postId, type) => {
    try {
      const response = await api.post('/reactions', {
        post_id: postId,
        type
      });

      // Atualiza a reação do utilizador
      setUserReactions(prev => ({
        ...prev,
        [postId]: type
      }));

      // Recarrega a contagem de reações
      loadReactionCounts(postId);

      console.log('✅ Reação adicionada:', response.data);
    } catch (err) {
      console.error('Erro ao adicionar reação:', err.message);
    }
  };

  // 🆕 Função para remover reação
  const handleRemoveReaction = async (postId) => {
    try {
      // Obtém a reação do utilizador para este post
      const reactions = await api.get(`/reactions/${postId}`);
      const userReaction = reactions.data.find(r => r.user_id === currentUser?.id);

      if (userReaction) {
        await api.delete(`/reactions/${userReaction.id}`);
        
        // Remove a reação do utilizador
        setUserReactions(prev => {
          const updated = { ...prev };
          delete updated[postId];
          return updated;
        });

        // Recarrega a contagem
        loadReactionCounts(postId);
        console.log('✅ Reação removida');
      }
    } catch (err) {
      console.error('Erro ao remover reação:', err.message);
    }
  };

  // 2. Carregar comentários de um post específico
  async function toggleComments(postId) {
    if (openComments === postId) {
      setOpenComments(null);
      return;
    }

    try {
      const response = await api.get(`/posts/${postId}/comments`);
      setPostComments(prev => ({ ...prev, [postId]: response.data }));
      setOpenComments(postId);
    } catch (err) {
      console.error('Erro ao carregar comentários:', err.message);
    }
  }

  // 3. Criar uma nova publicação
  const handleCreatePost = async () => {
    if (!newContent.trim()) return;
    try {
      await api.post('/posts', { content: newContent });
      setNewContent('');
      loadPosts();
    } catch (err) {
      console.error('Erro ao criar publicação:', err.response?.data || err.message);
    }
  };

  // 4. Remover publicação
  const handleRemovePost = async (id) => {
    if (!window.confirm('Tens a certeza que queres remover esta publicação?')) return;
    try {
      await api.delete(`/posts/${id}`);
      setPosts(posts.filter(p => p.id !== id));
    } catch (err) {
      console.error('Erro ao remover post:', err.message);
    }
  };

  // 5. Atualizar publicação
  const handleUpdatePost = async (id, currentContent) => {
    const newText = prompt('Editar publicação:', currentContent);
    if (!newText || newText.trim() === currentContent) return;

    try {
      await api.put(`/posts/${id}`, { content: newText });
      setPosts(posts.map(p => p.id === id ? { ...p, content: newText } : p));
    } catch (err) {
      console.error('Erro ao atualizar post:', err.message);
    }
  };

  // 6. Adicionar um comentário
  const handleAddComment = async (postId) => {
    if (!newComment.trim()) return;
    try {
      const response = await api.post('/comments', {
        post_id: postId,
        content: newComment
      });

      const newCommentWithAuthor = {
        ...response.data,
        user: {
          id: currentUser?.id,
          name: currentUser?.name,
          profile_image: currentUser?.profile_image
        }
      };

      setPostComments(prev => ({
        ...prev,
        [postId]: [...(prev[postId] || []), newCommentWithAuthor]
      }));
      setNewComment('');
    } catch (err) {
      console.error('Erro ao adicionar comentário:', err.message);
    }
  };

  // 🛠 CORREÇÃO CRUCIAL: Uso de Optional Chaining (?.) para evitar o "Uncaught TypeError"
  const filteredPosts = posts.filter(p => {
    if (!p || !p.content) return false;
    
    const matchesContent = p.content.toLowerCase().includes(search.toLowerCase());
    
    // Se p.hashtags não existir ou for nulo, evita percorrer com o .some()
    const matchesHashtag = p.hashtags && Array.isArray(p.hashtags) 
      ? p.hashtags.some(h => h?.name?.toLowerCase().includes(search.toLowerCase()))
      : false;

    return matchesContent || matchesHashtag;
  });

  // 🆕 Componente de reações
  const ReactionBar = ({ postId }) => {
    const reactionTypes = [
      { type: 'like', emoji: '👍', label: 'Gosto' },
      { type: 'love', emoji: '❤️', label: 'Adoro' },
      { type: 'support', emoji: '🙌', label: 'Apoio' },
      { type: 'insightful', emoji: '💡', label: 'Perspicaz' }
    ];

    const counts = reactionCounts[postId] || {};
    const userReaction = userReactions[postId];
    const totalReactions = Object.values(counts).reduce((a, b) => a + b, 0);

    return (
      <div style={{ 
        display: 'flex', 
        gap: '0.5rem', 
        flexWrap: 'wrap',
        padding: '0.5rem 0',
        borderTop: '1px solid #333',
        marginBottom: '0.5rem'
      }}>
        {reactionTypes.map(({ type, emoji, label }) => (
          <button
            key={type}
            onClick={() => {
              if (userReaction === type) {
                handleRemoveReaction(postId);
              } else {
                handleReaction(postId, type);
              }
            }}
            style={{
              background: userReaction === type ? 'rgba(0, 255, 204, 0.2)' : 'transparent',
              border: userReaction === type ? '1px solid #00ffcc' : '1px solid #444',
              color: userReaction === type ? '#00ffcc' : '#aaa',
              padding: '0.4rem 0.8rem',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '0.9rem',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem'
            }}
            title={label}
          >
            <span>{emoji}</span>
            {counts[type] > 0 && <span>{counts[type]}</span>}
          </button>
        ))}
        
        {totalReactions > 0 && (
          <div style={{ 
            marginLeft: 'auto',
            color: '#aaa',
            fontSize: '0.85rem',
            display: 'flex',
            alignItems: 'center'
          }}>
            Total: {totalReactions}
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      {/* Criar Publicação */}
      <div className="dash-card">
        <textarea 
          className="dash-input" 
          placeholder="O que se passa? Usa #hashtags" 
          value={newContent} 
          onChange={e => setNewContent(e.target.value)} 
          rows={3} 
        />
        <button className="dash-btn" onClick={handleCreatePost}>Publicar</button>
      </div>

      {/* Barra de Pesquisa e Filtros */}
      <div className="dash-row" style={{ margin: '1rem 0' }}>
        <input 
          className="dash-input" 
          placeholder="Pesquisar publicações ou #hashtag" 
          value={search} 
          onChange={e => setSearch(e.target.value)} 
        />
        <select className="dash-input" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">Todos os Feeds</option>
          <option value="mine">Minhas Publicações</option>
        </select>
      </div>

      {/* Lista de Publicações */}
      <div className="dash-list">
        {loading ? (
          <div className="dash-empty">A atualizar publicações do feed...</div>
        ) : filteredPosts.length === 0 ? (
          <div className="dash-empty">Nenhuma publicação encontrada.</div>
        ) : (
          filteredPosts.map(post => {
            const isAuthor = post.user_id === currentUser?.id;
            const authorName = post.author?.name || currentUser?.name || 'Utilizador';
            const authorImg = post.author?.profile_image || currentUser?.profile_image;
            const avatarUrl = authorImg ? `${API_URL}/images/${authorImg}` : null;

            const currentComments = postComments[post.id] || post.comments || [];

            return (
              <article key={post.id} className="dash-card">
                <header className="dash-card-header">
                  <div className="dash-avatar">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                      authorName.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="dash-card-author">{authorName}</div>
                    <div className="dash-card-time">{formatDateNow(post.created_at || post.createdAt)}</div>
                  </div>
                  
                  {isAuthor && (
                    <div className="dash-row">
                      <button className="dash-icon-btn" onClick={() => handleUpdatePost(post.id, post.content)}>✏</button>
                      <button className="dash-icon-btn" onClick={() => handleRemovePost(post.id)}>🗑</button>
                    </div>
                  )}
                </header>

                <p className="dash-card-content">{post.content}</p>

                {/* Imagens anexadas */}
                {post.images && post.images.length > 0 && (
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                    {post.images.map(img => (
                      <img 
                        key={img.id} 
                        src={`${API_URL}/images/${img.image_url}`} 
                        alt="Anexo" 
                        style={{ maxWidth: '100%', maxHeight: '250px', borderRadius: '8px' }}
                      />
                    ))}
                  </div>
                )}

                {/* Hashtags */}
                {post.hashtags && post.hashtags.length > 0 && (
                  <div className="dash-tags">
                    {post.hashtags.map(t => (
                      <span key={t.id} className="dash-tag">#{t.name}</span>
                    ))}
                  </div>
                )}

                {/* 🆕 Barra de Reações */}
                <ReactionBar postId={post.id} />

                <footer className="dash-card-actions">
                  <button className="dash-action">
                    💬 {currentComments.length}
                  </button>
                </footer>

                {/* Caixa de Comentários */}
                {openComments === post.id && (
                  <div className="dash-comments">
                    {currentComments.map(c => {
                      const commentAvatar = c.user?.profile_image ? `${API_URL}/images/${c.user.profile_image}` : null;
                      return (
                        <div key={c.id} className="dash-comment" style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', marginBottom: '0.25rem' }}>
                          <div className="dash-avatar" style={{ width: '24px', height: '24px', fontSize: '0.75rem' }}>
                            {commentAvatar ? <img src={commentAvatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%' }} /> : (c.user?.name || 'U').charAt(0)}
                          </div>
                          <div style={{ flex: 1 }}>
                            <strong>{c.user?.name || 'Utilizador'}:</strong> {c.content}
                          </div>
                        </div>
                      );
                    })}
                    
                    <div className="dash-row" style={{ marginTop: '0.5rem' }}>
                      <input 
                        className="dash-input" 
                        placeholder="Escrever comentário..." 
                        value={newComment} 
                        onChange={e => setNewComment(e.target.value)} 
                      />
                      <button className="dash-btn" onClick={() => handleAddComment(post.id)}>Enviar</button>
                    </div>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}


// ============== GROUPS ==============

function GroupsSection({ currentUser }) {
  const [groups, setGroups] = useState([]);
  const [tab, setTab] = useState('all'); // all | mine
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  
  // Estados para gerir a visualização interna de um grupo
  const [openGroupId, setOpenGroupId] = useState(null);
  const [currentGroupData, setCurrentGroupData] = useState(null);
  const [groupMembers, setGroupMembers] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const API_URL = 'http://localhost:3007'; 
  // 1. Carregar grupos da Base de Dados conforme a Tab selecionada
  useEffect(() => {
    loadGroups();
  }, [tab]);

  // 2. Carregar detalhes e membros quando um grupo específico é aberto
  useEffect(() => {
    if (openGroupId) {
      loadGroupDetails(openGroupId);
    }
  }, [openGroupId]);

  async function loadGroups() {
    try {
      setLoading(true);
      let response;
      if (tab === 'mine') {
        response = await api.get('/groups/me'); 
      } else {
        response = await api.get('/groups');   
      }
      setGroups(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Erro ao buscar grupos:', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadGroupDetails(id) {
  try {
    // Procura os dados detalhados do grupo e a sua lista de membros em paralelo
    const [groupRes, membersRes] = await Promise.all([
      api.get(`/groups/${id}`),
      
     
      api.get(`/members/${id}/members`) 
    ]);
    
    setCurrentGroupData(groupRes.data);
    setGroupMembers(membersRes.data);
  } catch (err) {
    console.error('Erro ao carregar detalhes do grupo:', err.message);
    setOpenGroupId(null);
  }
}

  // 3. Criar Grupo real no Backend
  const handleCreateGroup = async () => {
    if (!newName.trim()) return;
    try {
      await api.post('/groups', { name: newName, description: newDesc });
      setNewName('');
      setNewDesc('');
      loadGroups(); // Recarrega a lista
    } catch (err) {
      console.error('Erro ao criar grupo:', err.response?.data || err.message);
    }
  };

  // 4. Remover Grupo (Somente o criador)
  const handleRemoveGroup = async (id) => {
    if (!window.confirm('Tens a certeza que desejas apagar este grupo permanentemente?')) return;
    try {
      await api.delete(`/groups/${id}`);
      setGroups(groups.filter(g => g.id !== id));
      if (openGroupId === id) setOpenGroupId(null);
    } catch (err) {
      console.error('Erro ao remover grupo:', err.response?.data || err.message);
    }
  };

  // 5. Entrar num Grupo
  const handleJoinGroup = async (id) => {
    try {
      await api.post(`/members/${id}/join`);
      // Se estivermos dentro do grupo aberto, atualiza os membros na hora, senão atualiza a lista geral
      if (openGroupId === id) {
        loadGroupDetails(id);
      } else {
        loadGroups();
      }
    } catch (err) {
      console.error('Erro ao entrar no grupo:', err.response?.data || err.message);
    }
  };

  // 6. Sair de um Grupo
  const handleLeaveGroup = async (id) => {
    if (!window.confirm('Queres mesmo sair deste grupo?')) return;
    try {
      await api.delete(`/members/${id}/leave`);
      if (openGroupId === id) {
        loadGroupDetails(id);
      } else {
        loadGroups();
      }
    } catch (err) {
      console.error('Erro ao sair do grupo:', err.response?.data || err.message);
    }
  };

  // 7. Promover Membro a Admin
  const handlePromoteMember = async (userId) => {
    try {
      await api.put(`/members/${openGroupId}/promote`, { user_id: userId });
      alert('Membro promovido com sucesso!');
      loadGroupDetails(openGroupId); // Atualiza os cargos no ecrã
    } catch (err) {
      console.error('Erro ao promover membro:', err.response?.data || err.message);
    }
  };

  // ================= RENDER DE TELA INTERNA DO GRUPO =================
  if (openGroupId && currentGroupData) {
    const creatorName = currentGroupData.creator?.name || 'Desconhecido';
    
    // Verifica se o utilizador logado faz parte dos membros deste grupo
    const userMemberSession = groupMembers.find(m => m.user_id === currentUser?.id);
    const isMember = !!userMemberSession;
    
    // Verifica se o utilizador logado é o Criador do Grupo ou Admin da tabela pivot
    const isCreator = currentGroupData.creator_id === currentUser?.id;
    const isAdmin = isCreator || userMemberSession?.role === 'admin';

    return (
      <div>
        <button className="dash-btn dash-btn-secondary" onClick={() => { setOpenGroupId(null); setCurrentGroupData(null); loadGroups(); }}>
          ← Voltar para Grupos
        </button>
        
        <div className="dash-card" style={{ marginTop: '1rem' }}>
          <h3 style={{ color: '#fff', marginBottom: '0.5rem' }}>{currentGroupData.name}</h3>
          <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: '1rem' }}>{currentGroupData.description}</p>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem' }}>Criador por: {creatorName}</p>
          
          <div style={{ marginTop: '1rem' }}>
            {isMember ? (
              <button className="dash-btn" style={{ backgroundColor: '#dc3545' }} onClick={() => handleLeaveGroup(currentGroupData.id)}>Sair do Grupo</button>
            ) : (
              <button className="dash-btn" onClick={() => handleJoinGroup(currentGroupData.id)}>Aderir ao Grupo</button>
            )}
          </div>
        </div>

        <h4 style={{ color: '#fff', margin: '1.5rem 0 1rem 0' }}>Membros ({groupMembers.length})</h4>
        
        <div className="dash-list">
          {groupMembers.map(m => {
            const u = m.User; // O Sequelize inclui o Modelo associado com a primeira letra Maiúscula
            if (!u) return null;
            
            const avatarUrl = u.profile_image ? `${API_URL}/images/${u.profile_image}` : null;

            return (
              <div key={m.id || m.user_id} className="dash-card" style={{ padding: '0.75rem' }}>
                <div className="dash-card-header" style={{ alignItems: 'center' }}>
                  <div className="dash-avatar" style={{ width: '35px', height: '35px', fontSize: '0.9rem' }}>
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                      u.name?.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div style={{ flex: 1, marginLeft: '0.5rem' }}>
                    <div className="dash-card-author" style={{ fontSize: '0.95rem' }}>{u.name}</div>
                    <div className="dash-card-time" style={{ color: m.role === 'admin' ? '#00ff88' : 'rgba(255,255,255,0.4)' }}>
                      {m.role === 'admin' ? '⭐ Administrador' : 'Membro'}
                    </div>
                  </div>
                  
                  {/* Só exibe o botão de promoção se quem está a ver for Admin e o alvo não for admin */}
                  {isAdmin && m.role !== 'admin' && (
                    <button className="dash-btn" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }} onClick={() => handlePromoteMember(m.user_id)}>
                      Promover
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ================= RENDER DA LISTA GERAL DE GRUPOS =================
  return (
    <div>
      {/* Criar Novo Grupo */}
      <div className="dash-card">
        <h3 style={{ color: '#fff', marginBottom: '1rem', fontSize: '1.1rem' }}>Criar Novo Grupo</h3>
        <input className="dash-input" placeholder="Nome do grupo" value={newName} onChange={e => setNewName(e.target.value)} />
        <textarea className="dash-input" placeholder="Descrição do grupo..." value={newDesc} onChange={e => setNewDesc(e.target.value)} rows={2} />
        <button className="dash-btn" onClick={handleCreateGroup}>Criar grupo</button>
      </div>

      {/* Tabs de Alternância */}
      <div className="dash-tabs" style={{ display: 'flex', gap: '0.5rem', margin: '1rem 0' }}>
        <button className={`dash-tab ${tab === 'all' ? 'active' : ''}`} onClick={() => setTab('all')}>Todos os Grupos</button>
        <button className={`dash-tab ${tab === 'mine' ? 'active' : ''}`} onClick={() => setTab('mine')}>Grupos que Criei</button>
      </div>

      {/* Listagem */}
      <div className="dash-list">
        {loading ? (
          <div className="dash-empty">A carregar grupos...</div>
        ) : groups.length === 0 ? (
          <div className="dash-empty">Nenhum grupo encontrado nesta secção.</div>
        ) : (
          groups.map(g => {
            const isOwner = g.creator_id === currentUser?.id;

            return (
              <div key={g.id} className="dash-card">
                <div className="dash-card-header">
                  <div style={{ flex: 1 }}>
                    <div className="dash-card-author" style={{ fontSize: '1.1rem', color: '#fff' }}>{g.name}</div>
                    <div className="dash-card-time">Criado por: {g.creator?.name || 'Ti'}</div>
                  </div>
                  {isOwner && (
                    <button className="dash-icon-btn" onClick={() => handleRemoveGroup(g.id)} style={{ color: '#ff4d4d' }}>🗑️</button>
                  )}
                </div>
                
                <p className="dash-card-content" style={{ margin: '0.5rem 0' }}>{g.description}</p>
                
                <div className="dash-row" style={{ marginTop: '1rem' }}>
                  <button className="dash-btn dash-btn-secondary" onClick={() => setOpenGroupId(g.id)}>
                    Ver Grupo e Membros
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

//=============Follow========================================

function FollowsSection({ currentUser }) {
  const [tab, setTab] = useState('followers'); // followers | following
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const API_URL = 'http://localhost:3007'; 

  // 1. Carregar os dados sempre que trocar de Tab (Seguidores vs Seguindo)
  const loadFollowData = async () => {
    try {
      setLoading(true);
      if (tab === 'followers') {
        // Rota: FollowController.followers
        const response = await api.get('/follow/followers');
        // O teu backend retorna um array de objetos com o modelo aninhado 'follower'
        const formattedFollowers = response.data.map(item => item.follower).filter(Boolean);
        setList(formattedFollowers);
      } else {
        // Rota: FollowController.following
        const response = await api.get('/follow/following');
        // O teu backend retorna um array de objetos com o modelo aninhado 'following'
        const formattedFollowing = response.data.map(item => item.following).filter(Boolean);
        setList(formattedFollowing);
      }
    } catch (err) {
      console.error(`Erro ao buscar dados de ${tab}:`, err.message);
      setList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFollowData();
  }, [tab]);

  // 2. Ação de Deixar de Seguir (Unfollow)
  const handleUnfollow = async (targetId) => {
    try {
      setActionLoading(true);
      
      await api.delete('/follow', { data: { following_id: targetId } });
      
      // Atualiza a interface local após remover com sucesso
      setList(prevList => prevList.filter(u => u.id !== targetId));
    } catch (err) {
      console.error('Erro ao deixar de seguir:', err.message);
      alert('Não foi possível processar a ação.');
    } finally {
      setActionLoading(false);
    }
  };

  // 3. Ação de Seguir de Volta (Follow)
  const handleFollowBack = async (targetId) => {
    try {
      setActionLoading(true);
      
      await api.post('/follow', { following_id: targetId });
      
      alert('Agora estás a seguir este utilizador!');
      // Se estivermos na aba de quem seguimos, atualizamos a lista para incluir o novo
      if (tab === 'following') {
        loadFollowData();
      }
    } catch (err) {
      console.error('Erro ao seguir utilizador:', err.message);
      alert(err.response?.data?.error || 'Erro ao processar ação.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div>
      {/* Abas de Navegação */}
      <div className="dash-tabs" style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <button 
          className={`dash-tab ${tab === 'followers' ? 'active' : ''}`} 
          onClick={() => setTab('followers')}
        >
          Seguidores
        </button>
        <button 
          className={`dash-tab ${tab === 'following' ? 'active' : ''}`} 
          onClick={() => setTab('following')}
        >
          A seguir
        </button>
      </div>

      {/* Listagem Dinâmica */}
      <div className="dash-list">
        {loading ? (
          <div className="dash-empty">A carregar listagem...</div>
        ) : list.length === 0 ? (
          <div className="dash-empty">
            {tab === 'followers' ? 'Ainda não tens seguidores.' : 'Não estás a seguir nenhum utilizador.'}
          </div>
        ) : (
          list.map(u => {
            // Tratamento do nome da imagem baseando-se no que o Sequelize devolve (profile_image ou avatar)
            const imgName = u.profile_image || u.avatar;
            const userAvatarUrl = imgName ? `${API_URL}/images/${imgName}` : null;

            return (
              <div key={u.id} className="dash-card">
                <div className="dash-card-header" style={{ alignItems: 'center' }}>
                  
                  {/* Bloco do Avatar */}
                  <div className="dash-avatar" style={{ width: '40px', height: '40px', fontSize: '1rem' }}>
                    {userAvatarUrl ? (
                      <img src={userAvatarUrl} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                      u.name?.charAt(0).toUpperCase()
                    )}
                  </div>

                  {/* Informações básicas */}
                  <div style={{ flex: 1, marginLeft: '0.75rem' }}>
                    <div className="dash-card-author" style={{ fontSize: '1rem', color: '#fff' }}>
                      {u.name}
                    </div>
                  </div>

                  {/* Botão de Ação Dinâmico */}
                  {tab === 'following' ? (
                    <button 
                      className="dash-btn dash-btn-secondary"
                      onClick={() => handleUnfollow(u.id)}
                      disabled={actionLoading}
                    >
                      Deixar de seguir
                    </button>
                  ) : (
                    <button 
                      className="dash-btn"
                      onClick={() => handleFollowBack(u.id)}
                      disabled={actionLoading}
                    >
                      Seguir de volta
                    </button>
                  )}

                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ============== NOTIFICATIONS SECTION ==============
function NotificationsSection({ notifications, setNotifications, currentUser }) {
  const [loading, setLoading] = useState(false);

  // 🔄 Carregar notificações do backend
  useEffect(() => {
    async function fetchNotifications() {
      try {
        setLoading(true);
        const response = await api.get('/notifications');
        console.log('🔔 Notificações carregadas:', response.data);
        setNotifications(response.data);
      } catch (error) {
        console.error('Erro ao carregar notificações:', error.message);
      } finally {
        setLoading(false);
      }
    }

    if (currentUser?.id) {
      fetchNotifications();
    }
  }, [currentUser, setNotifications]);

  // ✔ Marcar uma como lida
  const markRead = async (id) => {
    try {
      await api.put(`/notifications/read/${id}`);
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, is_read: true } : n)
      );
    } catch (error) {
      console.error('Erro ao marcar como lida:', error.message);
    }
  };

  // ✔ Marcar todas como lidas
  const markAll = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (error) {
      console.error('Erro ao marcar todas:', error.message);
    }
  };

  // ❌ Remover notificação
  const removeNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (error) {
      console.error('Erro ao remover:', error.message);
    }
  };

  // 🎯 Mapear tipo para emoji e mensagem
  const getNotificationDisplay = (notif) => {
    const typeMap = {
      'new_follower': { icon: '🔗', label: 'Novo seguidor' },
      'new_comment': { icon: '💬', label: 'Novo comentário' },
      'new_reaction': { icon: '❤️', label: 'Nova reação' },
      'new_message': { icon: '✉️', label: 'Nova mensagem' }
    };
    return typeMap[notif.type] || { icon: '📢', label: 'Notificação' };
  };

  if (loading) {
    return <div className="dash-empty">A carregar notificações...</div>;
  }

  return (
    <div>
      <div className="dash-row" style={{ marginBottom: '1rem' }}>
        <button className="dash-btn" onClick={markAll}>
          ✔ Marcar todas como lidas
        </button>
      </div>

      <div className="dash-list">
        {notifications.length === 0 && (
          <div className="dash-empty">Sem notificações.</div>
        )}

        {notifications.map(n => {
          const display = getNotificationDisplay(n);
          return (
            <div
              key={n.id}
              className={`dash-card ${!n.is_read ? 'unread' : ''}`}
              style={{
                background: !n.is_read ? '#2a2a32' : '#1e1e24',
                borderLeft: !n.is_read ? '3px solid #00ffcc' : '3px solid transparent',
                cursor: 'pointer',
                margin: '0.5rem 0',
                padding: '1rem',
                borderRadius: '8px',
                transition: 'all 0.3s ease'
              }}
            >
              <div className="dash-card-header" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div className="dash-avatar" style={{ fontSize: '1.5rem' }}>
                  {display.icon}
                </div>
                <div style={{ flex: 1, textAlign: 'left' }}>
                  <div className="dash-card-author" style={{ fontWeight: 'bold', color: '#fff' }}>
                    {display.label}
                  </div>
                  <div className="dash-card-time" style={{ color: '#aaa', fontSize: '0.85rem' }}>
                    {formatDate(n.created_at)}
                  </div>
                </div>
                {!n.is_read && (
                  <span style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: '#00ffcc'
                  }} />
                )}
                <button
                  className="dash-icon-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeNotification(n.id);
                  }}
                  style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer' }}
                >
                  ✕
                </button>
              </div>

              {!n.is_read && (
                <button
                  onClick={() => markRead(n.id)}
                  className="dash-btn dash-btn-small"
                  style={{ marginTop: '0.5rem', width: '100%' }}
                >
                  Marcar como lida
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============== RATINGS ==============

function RatingsSection({ users, currentUser }) {
  const [targetId, setTargetId] = useState('');
  const [score, setScore] = useState(5);
  const [comment, setComment] = useState('');
  
  // Lista de avaliações carregadas do backend
  const [dbRatings, setDbRatings] = useState([]);
  const [loading, setLoading] = useState(true);

  const API_URL = 'http://localhost:3007'; 

  // 1. Carregar todas as avaliações feitas na plataforma ao iniciar o ecrã
  
  const loadAllRatings = async () => {
    try {
      setLoading(true);
      let allRatings = [];
      
      // Busca as avaliações de cada utilizador existente para montar a listagem e médias
      for (const u of users) {
        try {
          const response = await api.get(`/ratings/users/${u.id}/ratings`);
          if (Array.isArray(response.data)) {
            allRatings = [...allRatings, ...response.data];
          }
        } catch (err) {
          // Ignora falhas individuais se o utilizador não tiver avaliações
          console.warn(`Sem dados de avaliação para o utilizador: ${u.id}`);
        }
      }
      setDbRatings(allRatings);
    } catch (error) {
      console.error('Erro ao listar avaliações do sistema:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (users && users.length > 0) {
      loadAllRatings();
    }
  }, [users]);

  // 2. Criar Avaliação (RatingController.store)
  const create = async () => {
    if (!targetId || !currentUser?.id) return;

    try {
      const response = await api.post('/ratings', {
        reviewed_id: targetId,
        rating: score,
        comment: comment
      });

      alert('Avaliação enviada com sucesso!');
      setTargetId(''); 
      setComment(''); 
      setScore(5);
      
      // Recarrega a lista completa para atualizar médias e listagens
      await loadAllRatings();
    } catch (err) {
      console.error('Erro ao enviar avaliação:', err.message);
      alert(err.response?.data?.error || err.response?.data?.errors?.[0] || 'Erro ao avaliar.');
    }
  };

  // 3. Remover Avaliação (RatingController.delete)
  const remove = async (id) => {
    if (!window.confirm('Tens a certeza de que queres remover esta avaliação?')) return;

    try {
      await api.delete(`/ratings/${id}`);
      alert('Avaliação eliminada.');
      await loadAllRatings();
    } catch (err) {
      console.error('Erro ao remover avaliação:', err.message);
      alert(err.response?.data?.error || 'Erro ao remover.');
    }
  };

  // 4. Atualizar Nota e Comentário (RatingController.update)
  const update = async (id, currentComment) => {
    const newScore = Number(prompt('Nova nota (1-5):', '5'));
    if (isNaN(newScore) || newScore < 1 || newScore > 5) {
      alert('Nota inválida. Escolhe um número entre 1 e 5.');
      return;
    }

    const newComment = prompt('Desejas alterar o comentário?', currentComment || '');

    try {
      await api.put(`/ratings/${id}`, {
        rating: newScore,
        comment: newComment
      });
      alert('Avaliação atualizada!');
      await loadAllRatings();
    } catch (err) {
      console.error('Erro ao atualizar avaliação:', err.message);
      alert(err.response?.data?.error || 'Erro ao atualizar.');
    }
  };

  // Filtragem: Avaliações que EU dei
  const myGiven = dbRatings.filter(r => r.reviewer_id === currentUser?.id);

  // Auxiliar para pegar imagem do utilizador com fallback de letra inicial
  const renderAvatar = (u) => {
    const imgName = u?.profile_image || u?.avatar;
    if (imgName) {
      return <img src={`${API_URL}/images/${imgName}`} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />;
    }
    return u?.name?.charAt(0).toUpperCase() || '?';
  };

  return (
    <div>
      {/* FORMULÁRIO DE CRIAÇÃO */}
      <div className="dash-card">
        <h4 style={{ color: '#fff' }}>Avaliar utilizador</h4>
        <select className="dash-input" value={targetId} onChange={e => setTargetId(e.target.value)}>
          <option value="">Escolher utilizador...</option>
          {users
            .filter(u => u.id !== currentUser?.id)
            .map(u => <option key={u.id} value={u.id}>{u.name}</option>)
          }
        </select>
        
        <select className="dash-input" value={score} onChange={e => setScore(Number(e.target.value))}>
          {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{'⭐'.repeat(n)}</option>)}
        </select>
        
        <textarea 
          className="dash-input" 
          placeholder="Comentário (opcional)" 
          value={comment} 
          onChange={e => setComment(e.target.value)} 
          rows={2} 
        />
        <button className="dash-btn" onClick={create}>Enviar avaliação</button>
      </div>

      {/* AVALIAÇÕES QUE EU DEI */}
      <h4 style={{ color: '#fff', margin: '1rem 0' }}>Avaliações que dei</h4>
      <div className="dash-list">
        {loading ? (
          <div className="dash-empty">A carregar avaliações...</div>
        ) : myGiven.length === 0 ? (
          <div className="dash-empty">Ainda não avaliaste nenhum utilizador.</div>
        ) : (
          myGiven.map(r => {
            // Acha o utilizador avaliado na lista recebida de utilizadores
            const targetUser = users.find(u => u.id === r.reviewed_id);
            return (
              <div key={r.id} className="dash-card">
                <div className="dash-card-header" style={{ alignItems: 'center' }}>
                  <div className="dash-avatar" style={{ width: '40px', height: '40px', fontSize: '1rem' }}>
                    {renderAvatar(targetUser)}
                  </div>
                  <div style={{ flex: 1, marginLeft: '0.75rem' }}>
                    <div className="dash-card-author">{targetUser?.name || 'Utilizador Desconhecido'}</div>
                    <div className="dash-card-time">{'⭐'.repeat(r.rating)}</div>
                  </div>
                  <button className="dash-icon-btn" onClick={() => update(r.id, r.comment)}>✏️</button>
                  <button className="dash-icon-btn" onClick={() => remove(r.id)}>🗑️</button>
                </div>
                {r.comment && <p className="dash-card-content" style={{ marginTop: '0.5rem', paddingLeft: '3.2rem', color: 'rgba(255,255,255,0.7)' }}>{r.comment}</p>}
              </div>
            );
          })
        )}
      </div>

      {/* MÉDIAS DO SISTEMA */}
      <h4 style={{ color: '#fff', margin: '1rem 0' }}>Médias por utilizador</h4>
      <div className="dash-list">
        {loading ? (
          <div className="dash-empty">A calcular médias...</div>
        ) : (
          users.map(u => {
            const userRatings = dbRatings.filter(r => r.reviewed_id === u.id);
            if (userRatings.length === 0) return null;
            
            // Calcula a média das notas vindas da base de dados
            const sum = userRatings.reduce((acc, curr) => acc + Number(curr.rating), 0);
            const avg = (sum / userRatings.length).toFixed(1);

            return (
              <div key={u.id} className="dash-card">
                <div className="dash-card-header" style={{ alignItems: 'center' }}>
                  <div className="dash-avatar" style={{ width: '40px', height: '40px', fontSize: '1rem' }}>
                    {renderAvatar(u)}
                  </div>
                  <div style={{ flex: 1, marginLeft: '0.75rem' }}>
                    <div className="dash-card-author">{u.name}</div>
                    <div className="dash-card-time">⭐ {avg} ({userRatings.length} avaliações)</div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

//===================Denúncias============================

function ReportsSection({ users, currentUser }) {
  const [search, setSearch] = useState('');
  const [reason, setReason] = useState('spam');
  const [targetType, setTargetType] = useState('user'); // user | post | comment
  const [targetId, setTargetId] = useState(''); // Armazenará o UUID ou ID do alvo

  // Estados para gerir os dados vindos do backend
  const [dbReports, setDbReports] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1. Carregar as denúncias (ReportController.index)
  const loadReports = async () => {
    try {
      setLoading(true);
      const response = await api.get('/reports'); 
      setDbReports(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Erro ao listar denúncias:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  // 2. Criar Denúncia (ReportController.store)
  const create = async () => {
    if (!targetId) {
      alert('Por favor, insere ou seleciona o ID do alvo a denunciar.');
      return;
    }

    // Monta o body dinamicamente com base no tipo selecionado
    const reportData = {
      reason,
      reported_user_id: targetType === 'user' ? targetId : null,
      post_id: targetType === 'post' ? targetId : null,
      comment_id: targetType === 'comment' ? targetId : null,
    };

    try {
      await api.post('/reports', reportData);
      alert('Denúncia submetida com sucesso!');
      setTargetId('');
      setReason('spam');
      await loadReports(); // Recarrega a listagem
    } catch (err) {
      console.error('Erro ao criar denúncia:', err.message);
      alert(err.response?.data?.error || err.response?.data?.errors?.[0] || 'Erro ao submeter.');
    }
  };

  // 3. Atualizar Estado da Denúncia (ReportController.updateStatus)
  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.put(`/reports/${id}/status`, { status: newStatus });
      alert('Estado da denúncia atualizado!');
      await loadReports();
    } catch (err) {
      console.error('Erro ao atualizar estado:', err.message);
      alert(err.response?.data?.error || 'Erro ao mudar estado.');
    }
  };

  // 4. Remover Denúncia (ReportController.delete)
  const remove = async (id) => {
    if (!window.confirm('Queres mesmo remover este registo de denúncia?')) return;

    try {
      await api.delete(`/reports/${id}`);
      alert('Denúncia removida do sistema.');
      await loadReports();
    } catch (error) {
        console.error("❌ ERRO NO STORE DE DENÚNCIAS:", error); 
        return res.status(400).json({
          error: 'Erro interno ao processar a denúncia',
          details: error.errors?.map(err => err.message) || [error.message]
        });
      }
  };

  // Filtragem local baseada no motivo ou no autor
  const filtered = dbReports.filter(r => {
    const reasonMatch = r.reason?.toLowerCase().includes(search.toLowerCase());
    const reporterMatch = r.reporter?.name?.toLowerCase().includes(search.toLowerCase());
    return reasonMatch || reporterMatch;
  });

  return (
    <div>
      {/* FORMULÁRIO DE CRIAÇÃO */}
      <div className="dash-card">
        <h4 style={{ color: '#fff' }}>Nova denúncia</h4>
        
        <label style={{ color: '#aaa', fontSize: '0.85rem' }}>Tipo de Alvo</label>
        <select className="dash-input" value={targetType} onChange={e => { setTargetType(e.target.value); setTargetId(''); }}>
          <option value="user">Utilizador</option>
          <option value="post">Publicação (Post)</option>
          <option value="comment">Comentário</option>
        </select>
        
        <label style={{ color: '#aaa', fontSize: '0.85rem' }}>Identificador do Alvo</label>
        {targetType === 'user' ? (
          // Se for utilizador, mostra uma lista dinâmica com base nos utilizadores reais carregados
          <select className="dash-input" value={targetId} onChange={e => setTargetId(e.target.value)}>
            <option value="">Escolha o utilizador...</option>
            {users.filter(u => u.id !== currentUser?.id).map(u => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
        ) : (
          // Se for Post ou Comentário, deixa um campo de texto livre para colar o UUID correspondente
          <input 
            className="dash-input" 
            type="text" 
            placeholder={`Insira o UUID do ${targetType === 'post' ? 'Post' : 'Comentário'}`} 
            value={targetId} 
            onChange={e => setTargetId(e.target.value)} 
          />
        )}

        <label style={{ color: '#aaa', fontSize: '0.85rem' }}>Motivo</label>
        <select className="dash-input" value={reason} onChange={e => setReason(e.target.value)}>
          <option value="spam">Spam</option>
          <option value="inappropriate">Conteúdo inadequado</option>
          <option value="harassment">Assédio / Bullying</option>
          <option value="other">Outro</option>
        </select>
        
        <button className="dash-btn" onClick={create}>Submeter Denúncia</button>
      </div>

      {/* BARRA DE PESQUISA */}
      <input 
        className="dash-input" 
        placeholder="Pesquisar denúncias por motivo ou denunciante..." 
        value={search} 
        onChange={e => setSearch(e.target.value)} 
        style={{ margin: '1rem 0' }} 
      />

      {/* LISTAGEM DE DENÚNCIAS (VISÃO ADMIN) */}
      <div className="dash-list">
        {loading ? (
          <div className="dash-empty">A carregar registos do tribunal...</div>
        ) : filtered.length === 0 ? (
          <div className="dash-empty">Nenhuma denúncia encontrada.</div>
        ) : (
          filtered.map(r => {
            // Identifica qual é o tipo do alvo com base nas propriedades que o backend devolveu
            let displayTarget = 'Desconhecido';
            if (r.reported_user_id) displayTarget = `Utilizador: ${r.reportedUser?.name || r.reported_user_id}`;
            else if (r.post_id) displayTarget = `Post ID: #${r.post_id.substring(0, 8)}...`;
            else if (r.comment_id) displayTarget = `Comentário ID: #${r.comment_id.substring(0, 8)}...`;

            return (
              <div key={r.id} className="dash-card">
                <div className="dash-card-header">
                  <div style={{ flex: 1 }}>
                    <div className="dash-card-author" style={{ color: '#ff4d4d' }}>
                      ⚠️ {displayTarget}
                    </div>
                    <div className="dash-card-content" style={{ margin: '0.3rem 0', color: '#fff' }}>
                      <strong>Motivo:</strong> {r.reason}
                    </div>
                    <div className="dash-card-time">
                      Denunciado por: <strong>{r.reporter?.name || 'Sistema'}</strong>
                    </div>
                  </div>
                  <span className={`dash-badge dash-badge-${r.status}`} style={{ textTransform: 'uppercase' }}>
                    {r.status}
                  </span>
                </div>
                
                {/* CONTROLOS DE ADMINISTRAÇÃO PARA ALTERAR ESTADO */}
                <div className="dash-row" style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
                  <select 
                    className="dash-input" 
                    style={{ margin: 0, padding: '4px 8px', height: 'auto' }}
                    value={r.status} 
                    onChange={e => handleStatusChange(r.id, e.target.value)}
                  >
                    <option value="Conteúdo considerado spam">Spam</option> {/* 23 chars - OK */}
                    <option value="Conteúdo inadequado">Conteúdo inadequado</option> {/* 19 chars - OK */}
                    <option value="Assédio ou Bullying">Assédio / Bullying</option> {/* 19 chars - OK */}
                    <option value="Outros motivos não listados">Outro</option> {/* 26 chars - OK */}
                  </select>
                  <button className="dash-icon-btn" onClick={() => remove(r.id)} title="Remover Registo">🗑️</button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

//=====================OUTROS PERFIS=======================
function UsersSection({ currentUser }) {
  const [users, setUsers] = useState([]);
  const [followingIds, setFollowingIds] = useState([]); // Guarda apenas os IDs de quem eu já sigo
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Estados para gerir a visualização detalhada de um perfil
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);

  const API_URL = 'http://localhost:3007'; 
  // 1. Carregar utilizadores e a lista de quem o utilizador logado segue
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        
        // Carrega todos os utilizadores da plataforma
        const usersResponse = await api.get('/users');
        setUsers(Array.isArray(usersResponse.data) ? usersResponse.data : []);

        // Carrega quem o utilizador já segue (FollowController.following)
        const followingResponse = await api.get('/follow/following');
        // Mapeia para guardar apenas uma lista simples de IDs de destino [2, 5, 9...]
        const ids = followingResponse.data.map(item => item.following?.id).filter(Boolean);
        setFollowingIds(ids);

      } catch (err) {
        console.error('Erro ao inicializar dados na UsersSection:', err.message);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // 2. Buscar o perfil detalhado (tabela profiles) associado ao utilizador
  const handleViewProfile = async (userId) => {
    try {
      setLoadingProfile(true);
      const response = await api.get(`/profiles/user/${userId}`);
      setSelectedProfile(response.data);
    } catch (err) {
      console.error('Erro ao buscar perfil complementar:', err.message);
      alert('Este utilizador ainda não configurou dados de perfil adicionais.');
    } finally {
      setLoadingProfile(false);
    }
  };

  // 3. Verificar se o ID está na lista de quem eu sigo
  const isFollowing = (id) => followingIds.includes(id);
  
const toggleFollow = async (id) => {
  // DEBUG: Verifica o que tens no estado quando clicas
  console.log("ID do Alvo:", id);
  console.log("User Logado Completo:", currentUser);
  console.log("ID do User Logado:", currentUser?.id);

  if (!currentUser?.id) {
    alert("Erro: O sistema não identificou o teu utilizador logado (currentUser.id está vazio).");
    return;
  }

  if (actionLoading) return;

  try {
    setActionLoading(true);

    if (isFollowing(id)) {
      console.log("Ação detetada: Deixar de seguir utilizador", id);
      // ❌ DEIXAR DE SEGUIR (Rota DELETE: FollowController.unfollow)
      await api.delete('/follow', { data: { following_id: id } });
      
      // Remove do estado local
      setFollowingIds(prev => prev.filter(favId => favId !== id));
    } else {
      console.log("Ação detetada: Seguir utilizador", id);
      // 📌 SEGUIR (Rota POST: FollowController.follow)
      await api.post('/follow', { following_id: id });
      
      // Adiciona ao estado local
      setFollowingIds(prev => [...prev, id]);
    }
  } catch (err) {
    console.error('Erro ao atualizar relação de follow:', err.message);
    alert(err.response?.data?.error || 'Erro ao processar ação de follow.');
  } finally {
    setActionLoading(false);
  }
};

  // Filtrar a lista removendo o utilizador logado e aplicando a pesquisa
  const filtered = users.filter(u => 
    u.id !== currentUser?.id && 
    u.name?.toLowerCase().includes(search.toLowerCase())
  );

  // ================= ECRÃ INTERNA: PERFIL DETALHADO DO UTILIZADOR =================
  if (selectedProfile) {
    const u = selectedProfile.user; 
    const imgName = u?.avatar || u?.profile_image;
    const avatarUrl = imgName ? `${API_URL}/images/${imgName}` : null;

    return (
      <div>
        <button className="dash-btn dash-btn-secondary" onClick={() => setSelectedProfile(null)}>
          ← Voltar para Utilizadores
        </button>

        <div className="dash-card" style={{ marginTop: '1rem', padding: '2rem', textAlign: 'center' }}>
          <div className="dash-avatar" style={{ width: '80px', height: '80px', fontSize: '2.2rem', margin: '0 auto 1rem auto' }}>
            {avatarUrl ? (
              <img src={avatarUrl} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
            ) : (
              u?.name?.charAt(0).toUpperCase()
            )}
          </div>

          <h3 style={{ color: '#fff', marginBottom: '0.25rem' }}>{u?.name}</h3>
          <p style={{ color: '#00ff88', fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '1.5rem' }}>
            ⚡ Tipo: {u?.user_type || 'padrão'}
          </p>

          <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1.5rem' }}>
            <div>
              <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem' }}>BIOGRAFIA</span>
              <p style={{ color: '#fff', margin: '0.2rem 0 0 0' }}>{u?.bio || 'Nenhuma biografia adicionada.'}</p>
            </div>

            {selectedProfile.phone && (
              <div>
                <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem' }}>TELEFONE DE CONTACTO</span>
                <p style={{ color: '#fff', margin: '0.2rem 0 0 0' }}>{selectedProfile.phone}</p>
              </div>
            )}

            {selectedProfile.address && (
              <div>
                <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem' }}>LOCALIZAÇÃO / ENDEREÇO</span>
                <p style={{ color: '#fff', margin: '0.2rem 0 0 0' }}>{selectedProfile.address}</p>
              </div>
            )}

            <div>
              <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem' }}>REPUTAÇÃO NA PLATAFORMA</span>
              <p style={{ color: '#ffb703', margin: '0.2rem 0 0 0', fontWeight: 'bold' }}>
                ⭐ {u?.reputation || 0} pontos
              </p>
            </div>
          </div>

          <div style={{ marginTop: '2rem' }}>
            <button className="dash-btn" onClick={() => toggleFollow(u?.id)} disabled={actionLoading}>
              {isFollowing(u?.id) ? 'Seguindo' : 'Seguir Utilizador'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ================= ECRÃ PRINCIPAL: LISTAGEM E DESCOBERTA =================
  return (
    <div>
      <input 
        className="dash-input" 
        placeholder="Pesquisar utilizadores..." 
        value={search} 
        onChange={e => setSearch(e.target.value)} 
        style={{ marginBottom: '1rem' }} 
      />

      <div className="dash-list">
        {loading ? (
          <div className="dash-empty">A carregar utilizadores...</div>
        ) : filtered.length === 0 ? (
          <div className="dash-empty">Nenhum utilizador encontrado.</div>
        ) : (
          filtered.map(u => {
            const imgName = u.profile_image || u.avatar;
            const userAvatarUrl = imgName ? `${API_URL}/images/${imgName}` : null;

            return (
              <div key={u.id} className="dash-card">
                <div className="dash-card-header" style={{ alignItems: 'center' }}>
                  <div className="dash-avatar" style={{ width: '40px', height: '40px', fontSize: '1rem' }}>
                    {userAvatarUrl ? (
                      <img src={userAvatarUrl} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                      u.name?.charAt(0).toUpperCase()
                    )}
                  </div>

                  <div style={{ flex: 1, marginLeft: '0.75rem' }}>
                    <div className="dash-card-author" style={{ fontSize: '1rem' }}>
                      {u.name} {u.is_verified && <span title="Verificado">✅</span>}
                    </div>
                    <div className="dash-card-time" style={{ textTransform: 'capitalize' }}>
                      {u.user_type} · ⭐ {u.reputation || 0}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="dash-btn dash-btn-secondary" onClick={() => handleViewProfile(u.id)} disabled={loadingProfile}>
                      Ver Perfil
                    </button>
                    <button className="dash-btn" onClick={() => toggleFollow(u.id)} disabled={actionLoading}>
                      {isFollowing(u.id) ? 'Seguindo' : 'Seguir'}
                    </button>
                  </div>
                </div>

                {u.bio && (
                  <p className="dash-card-content" style={{ marginTop: '0.5rem', paddingLeft: '3.2rem', color: 'rgba(255,255,255,0.7)' }}>
                    {u.bio.length > 100 ? `${u.bio.substring(0, 100)}...` : u.bio}
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}


export default Dashboard;
