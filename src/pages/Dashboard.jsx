import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  mockUsers, mockPosts, mockComments, mockReactions, mockMessages,
  mockGroups, mockGroupMembers, mockFollows, mockNotifications,
  mockRatings, mockReports, currentUser,
} from '../data/dashboardMockData';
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
  const [feedTab, setFeedTab] = useState('personal'); // personal | global | groups
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ===== STATE GLOBAL (mock em memória) =====
  const [users, setUsers] = useState(mockUsers);
  const [posts, setPosts] = useState(mockPosts);
  const [comments, setComments] = useState(mockComments);
  const [reactions, setReactions] = useState(mockReactions);
  const [messages, setMessages] = useState(mockMessages);
  const [groups, setGroups] = useState(mockGroups);
  const [groupMembers, setGroupMembers] = useState(mockGroupMembers);
  const [follows, setFollows] = useState(mockFollows);
  const [notifications, setNotifications] = useState(mockNotifications);
  const [ratings, setRatings] = useState(mockRatings);
  const [reports, setReports] = useState(mockReports);

  // Contadores para badges
  const unreadMessages = messages.filter(m => m.toId === currentUser.id && !m.read).length;
  const unreadNotifs = notifications.filter(n => n.userId === currentUser.id && !n.read).length;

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

  return (
    <div className="dash-screen">
      {/* SIDEBAR */}
      <aside className={`dash-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="dash-sidebar-header">
          <div className="dash-logo">⚡ Emperlink</div>
          <button className="dash-close-btn" onClick={() => setSidebarOpen(false)}>✕</button>
        </div>
        <div className="dash-user-card">
          <div className="dash-user-avatar">{currentUser.avatar}</div>
          <div className="dash-user-info">
            <div className="dash-user-name">{currentUser.name}</div>
            <div className="dash-user-type">{currentUser.type}</div>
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
          {activeSection === 'feed' && (
            <FeedSection
              feedTab={feedTab} setFeedTab={setFeedTab}
              posts={posts} users={users} reactions={reactions} comments={comments}
              follows={follows} groups={groups} groupMembers={groupMembers}
              setReactions={setReactions}
            />
          )}
          {activeSection === 'profile' && (
            <ProfileSection users={users} setUsers={setUsers} ratings={ratings} />
          )}
          {activeSection === 'posts' && (
            <PostsSection
              posts={posts} setPosts={setPosts} users={users}
              comments={comments} setComments={setComments}
              reactions={reactions} setReactions={setReactions}
            />
          )}
          {activeSection === 'messages' && (
            <MessagesSection messages={messages} setMessages={setMessages} users={users} />
          )}
          {activeSection === 'groups' && (
            <GroupsSection
              groups={groups} setGroups={setGroups}
              groupMembers={groupMembers} setGroupMembers={setGroupMembers}
              users={users}
            />
          )}
          {activeSection === 'follows' && (
            <FollowsSection follows={follows} setFollows={setFollows} users={users} />
          )}
          {activeSection === 'notifications' && (
            <NotificationsSection notifications={notifications} setNotifications={setNotifications} />
          )}
          {activeSection === 'ratings' && (
            <RatingsSection ratings={ratings} setRatings={setRatings} users={users} />
          )}
          {activeSection === 'reports' && (
            <ReportsSection reports={reports} setReports={setReports} users={users} />
          )}
          {activeSection === 'users' && (
            <UsersSection users={users} follows={follows} setFollows={setFollows} />
          )}
        </div>
      </main>
    </div>
  );
}

// ============== FEED ==============
function FeedSection({ feedTab, setFeedTab, posts, users, reactions, comments, follows, groups, groupMembers, setReactions }) {
  const filteredPosts = useMemo(() => {
    if (feedTab === 'personal') {
      const followingIds = follows.filter(f => f.followerId === currentUser.id).map(f => f.followingId);
      return posts.filter(p => followingIds.includes(p.userId) || p.userId === currentUser.id);
    }
    if (feedTab === 'groups') {
      const myGroupIds = groupMembers.filter(m => m.userId === currentUser.id).map(m => m.groupId);
      const memberIds = groupMembers.filter(m => myGroupIds.includes(m.groupId)).map(m => m.userId);
      return posts.filter(p => memberIds.includes(p.userId));
    }
    return posts;
  }, [feedTab, posts, follows, groupMembers]);

  const toggleReaction = (postId) => {
    const existing = reactions.find(r => r.postId === postId && r.userId === currentUser.id);
    if (existing) {
      setReactions(reactions.filter(r => r !== existing));
    } else {
      setReactions([...reactions, { id: Date.now(), postId, userId: currentUser.id, type: 'like' }]);
    }
  };

  return (
    <div>
      <div className="dash-tabs">
        <button className={`dash-tab ${feedTab === 'personal' ? 'active' : ''}`} onClick={() => setFeedTab('personal')}>Personalizado</button>
        <button className={`dash-tab ${feedTab === 'global' ? 'active' : ''}`} onClick={() => setFeedTab('global')}>Global</button>
        <button className={`dash-tab ${feedTab === 'groups' ? 'active' : ''}`} onClick={() => setFeedTab('groups')}>Grupos</button>
      </div>

      <div className="dash-list">
        {filteredPosts.length === 0 && <div className="dash-empty">Nenhum post para mostrar.</div>}
        {filteredPosts.map(post => {
          const author = getUser(users, post.userId);
          const postReactions = reactions.filter(r => r.postId === post.id);
          const postComments = comments.filter(c => c.postId === post.id);
          const userReacted = postReactions.some(r => r.userId === currentUser.id);
          return (
            <article key={post.id} className="dash-card">
              <header className="dash-card-header">
                <div className="dash-avatar">{author.avatar}</div>
                <div>
                  <div className="dash-card-author">{author.name}</div>
                  <div className="dash-card-time">{formatDate(post.createdAt)}</div>
                </div>
              </header>
              <p className="dash-card-content">{post.content}</p>
              {post.hashtags.length > 0 && (
                <div className="dash-tags">
                  {post.hashtags.map(t => <span key={t} className="dash-tag">#{t}</span>)}
                </div>
              )}
              <footer className="dash-card-actions">
                <button className={`dash-action ${userReacted ? 'active' : ''}`} onClick={() => toggleReaction(post.id)}>
                  ❤ {postReactions.length}
                </button>
                <button className="dash-action">💬 {postComments.length}</button>
                <button className="dash-action">🚩</button>
              </footer>
            </article>
          );
        })}
      </div>
    </div>
  );
}

// ============== PROFILE ==============
function ProfileSection({ users, setUsers, ratings }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(currentUser.name);
  const [bio, setBio] = useState(currentUser.bio);
  const myRatings = ratings.filter(r => r.ratedId === currentUser.id);
  const avgRating = myRatings.length ? (myRatings.reduce((a, r) => a + r.score, 0) / myRatings.length).toFixed(1) : '—';

  const save = () => {
    setUsers(users.map(u => u.id === currentUser.id ? { ...u, name, bio } : u));
    currentUser.name = name; currentUser.bio = bio;
    setEditing(false);
  };

  return (
    <div className="dash-profile">
      <div className="dash-profile-card">
        <div className="dash-profile-avatar">{currentUser.avatar}</div>
        {!editing ? (
          <>
            <h2>{name}</h2>
            <p className="dash-profile-type">{currentUser.type}</p>
            <p className="dash-profile-bio">{bio || 'Sem biografia.'}</p>
            <p>⭐ {avgRating} ({myRatings.length} avaliações)</p>
            <button className="dash-btn" onClick={() => setEditing(true)}>Editar perfil</button>
          </>
        ) : (
          <>
            <input className="dash-input" value={name} onChange={e => setName(e.target.value)} placeholder="Nome" />
            <textarea className="dash-input" value={bio} onChange={e => setBio(e.target.value)} placeholder="Biografia" rows={3} />
            <div className="dash-row">
              <button className="dash-btn dash-btn-secondary" onClick={() => setEditing(false)}>Cancelar</button>
              <button className="dash-btn" onClick={save}>Guardar</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ============== POSTS ==============
function PostsSection({ posts, setPosts, users, comments, setComments, reactions, setReactions }) {
  const [newContent, setNewContent] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | mine
  const [openComments, setOpenComments] = useState(null);
  const [newComment, setNewComment] = useState('');

  const create = () => {
    if (!newContent.trim()) return;
    const hashtags = (newContent.match(/#(\w+)/g) || []).map(h => h.slice(1));
    setPosts([{ id: Date.now(), userId: currentUser.id, content: newContent, hashtags, createdAt: new Date().toISOString(), image: null }, ...posts]);
    setNewContent('');
  };
  const remove = (id) => setPosts(posts.filter(p => p.id !== id));
  const update = (id) => {
    const newText = prompt('Editar post:', posts.find(p => p.id === id)?.content);
    if (newText) setPosts(posts.map(p => p.id === id ? { ...p, content: newText } : p));
  };
  const addComment = (postId) => {
    if (!newComment.trim()) return;
    setComments([...comments, { id: Date.now(), postId, userId: currentUser.id, content: newComment, createdAt: new Date().toISOString() }]);
    setNewComment('');
  };

  const filtered = posts
    .filter(p => filter === 'all' || p.userId === currentUser.id)
    .filter(p => p.content.toLowerCase().includes(search.toLowerCase()) || p.hashtags.some(h => h.includes(search.toLowerCase())));

  return (
    <div>
      <div className="dash-card">
        <textarea className="dash-input" placeholder="O que se passa? Usa #hashtags" value={newContent} onChange={e => setNewContent(e.target.value)} rows={3} />
        <button className="dash-btn" onClick={create}>Publicar</button>
      </div>

      <div className="dash-row" style={{ margin: '1rem 0' }}>
        <input className="dash-input" placeholder="Pesquisar posts ou #hashtag" value={search} onChange={e => setSearch(e.target.value)} />
        <select className="dash-input" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">Todos</option>
          <option value="mine">Meus posts</option>
        </select>
      </div>

      <div className="dash-list">
        {filtered.map(post => {
          const author = getUser(users, post.userId);
          const postComments = comments.filter(c => c.postId === post.id);
          return (
            <article key={post.id} className="dash-card">
              <header className="dash-card-header">
                <div className="dash-avatar">{author.avatar}</div>
                <div style={{ flex: 1 }}>
                  <div className="dash-card-author">{author.name}</div>
                  <div className="dash-card-time">{formatDate(post.createdAt)}</div>
                </div>
                {post.userId === currentUser.id && (
                  <div className="dash-row">
                    <button className="dash-icon-btn" onClick={() => update(post.id)}>✏</button>
                    <button className="dash-icon-btn" onClick={() => remove(post.id)}>🗑</button>
                  </div>
                )}
              </header>
              <p className="dash-card-content">{post.content}</p>
              {post.hashtags.length > 0 && (
                <div className="dash-tags">{post.hashtags.map(t => <span key={t} className="dash-tag">#{t}</span>)}</div>
              )}
              <footer className="dash-card-actions">
                <button className="dash-action">❤ {reactions.filter(r => r.postId === post.id).length}</button>
                <button className="dash-action" onClick={() => setOpenComments(openComments === post.id ? null : post.id)}>
                  💬 {postComments.length}
                </button>
              </footer>

              {openComments === post.id && (
                <div className="dash-comments">
                  {postComments.map(c => (
                    <div key={c.id} className="dash-comment">
                      <strong>{getUser(users, c.userId).name}:</strong> {c.content}
                    </div>
                  ))}
                  <div className="dash-row">
                    <input className="dash-input" placeholder="Escrever comentário..." value={newComment} onChange={e => setNewComment(e.target.value)} />
                    <button className="dash-btn" onClick={() => addComment(post.id)}>Enviar</button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

// ============== MESSAGES ==============
function MessagesSection({ messages, setMessages, users }) {
  const [activeChat, setActiveChat] = useState(null);
  const [newMsg, setNewMsg] = useState('');

  // Inbox = lista única de utilizadores com quem conversei
  const inbox = useMemo(() => {
    const partnerIds = new Set();
    messages.forEach(m => {
      if (m.fromId === currentUser.id) partnerIds.add(m.toId);
      if (m.toId === currentUser.id) partnerIds.add(m.fromId);
    });
    return [...partnerIds].map(id => {
      const last = [...messages].reverse().find(m =>
        (m.fromId === id && m.toId === currentUser.id) || (m.fromId === currentUser.id && m.toId === id)
      );
      const unread = messages.filter(m => m.fromId === id && m.toId === currentUser.id && !m.read).length;
      return { user: getUser(users, id), last, unread };
    });
  }, [messages, users]);

  const conversation = activeChat
    ? messages.filter(m =>
        (m.fromId === currentUser.id && m.toId === activeChat) ||
        (m.fromId === activeChat && m.toId === currentUser.id)
      )
    : [];

  const openChat = (id) => {
    setActiveChat(id);
    setMessages(messages.map(m => m.fromId === id && m.toId === currentUser.id ? { ...m, read: true } : m));
  };
  const send = () => {
    if (!newMsg.trim()) return;
    setMessages([...messages, { id: Date.now(), fromId: currentUser.id, toId: activeChat, content: newMsg, read: false, createdAt: new Date().toISOString() }]);
    setNewMsg('');
  };
  const removeMsg = (id) => setMessages(messages.filter(m => m.id !== id));

  if (activeChat) {
    return (
      <div>
        <button className="dash-btn dash-btn-secondary" onClick={() => setActiveChat(null)}>← Inbox</button>
        <h3 style={{ color: '#fff', margin: '1rem 0' }}>{getUser(users, activeChat).name}</h3>
        <div className="dash-chat">
          {conversation.map(m => (
            <div key={m.id} className={`dash-msg ${m.fromId === currentUser.id ? 'mine' : ''}`}>
              <p>{m.content}</p>
              <small>{formatDate(m.createdAt)}</small>
              {m.fromId === currentUser.id && <button className="dash-icon-btn" onClick={() => removeMsg(m.id)}>🗑</button>}
            </div>
          ))}
        </div>
        <div className="dash-row">
          <input className="dash-input" placeholder="Escrever mensagem..." value={newMsg} onChange={e => setNewMsg(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} />
          <button className="dash-btn" onClick={send}>Enviar</button>
        </div>
      </div>
    );
  }

  return (
    <div className="dash-list">
      {inbox.length === 0 && <div className="dash-empty">Sem conversas.</div>}
      {inbox.map(({ user, last, unread }) => (
        <button key={user.id} className="dash-card dash-card-clickable" onClick={() => openChat(user.id)}>
          <div className="dash-card-header">
            <div className="dash-avatar">{user.avatar}</div>
            <div style={{ flex: 1 }}>
              <div className="dash-card-author">{user.name}</div>
              <div className="dash-card-time">{last?.content.slice(0, 40)}</div>
            </div>
            {unread > 0 && <span className="dash-nav-badge">{unread}</span>}
          </div>
        </button>
      ))}
    </div>
  );
}

// ============== GROUPS ==============
function GroupsSection({ groups, setGroups, groupMembers, setGroupMembers, users }) {
  const [tab, setTab] = useState('all'); // all | mine
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [openGroup, setOpenGroup] = useState(null);

  const create = () => {
    if (!newName.trim()) return;
    const g = { id: Date.now(), name: newName, description: newDesc, creatorId: currentUser.id, createdAt: new Date().toISOString() };
    setGroups([g, ...groups]);
    setGroupMembers([...groupMembers, { groupId: g.id, userId: currentUser.id, role: 'admin' }]);
    setNewName(''); setNewDesc('');
  };
  const remove = (id) => { setGroups(groups.filter(g => g.id !== id)); setGroupMembers(groupMembers.filter(m => m.groupId !== id)); };
  const join = (id) => setGroupMembers([...groupMembers, { groupId: id, userId: currentUser.id, role: 'member' }]);
  const leave = (id) => setGroupMembers(groupMembers.filter(m => !(m.groupId === id && m.userId === currentUser.id)));
  const promote = (groupId, userId) => setGroupMembers(groupMembers.map(m => m.groupId === groupId && m.userId === userId ? { ...m, role: 'admin' } : m));

  const visible = tab === 'mine' ? groups.filter(g => g.creatorId === currentUser.id) : groups;

  if (openGroup) {
    const g = groups.find(x => x.id === openGroup);
    const members = groupMembers.filter(m => m.groupId === openGroup);
    const isAdmin = members.find(m => m.userId === currentUser.id)?.role === 'admin';
    return (
      <div>
        <button className="dash-btn dash-btn-secondary" onClick={() => setOpenGroup(null)}>← Grupos</button>
        <div className="dash-card">
          <h3 style={{ color: '#fff' }}>{g.name}</h3>
          <p style={{ color: 'rgba(255,255,255,0.7)' }}>{g.description}</p>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem' }}>Criador: {getUser(users, g.creatorId).name}</p>
        </div>
        <h4 style={{ color: '#fff', margin: '1rem 0' }}>Membros ({members.length})</h4>
        <div className="dash-list">
          {members.map(m => {
            const u = getUser(users, m.userId);
            return (
              <div key={m.userId} className="dash-card">
                <div className="dash-card-header">
                  <div className="dash-avatar">{u.avatar}</div>
                  <div style={{ flex: 1 }}>
                    <div className="dash-card-author">{u.name}</div>
                    <div className="dash-card-time">{m.role}</div>
                  </div>
                  {isAdmin && m.role !== 'admin' && (
                    <button className="dash-btn" onClick={() => promote(openGroup, m.userId)}>Promover</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="dash-card">
        <input className="dash-input" placeholder="Nome do grupo" value={newName} onChange={e => setNewName(e.target.value)} />
        <textarea className="dash-input" placeholder="Descrição" value={newDesc} onChange={e => setNewDesc(e.target.value)} rows={2} />
        <button className="dash-btn" onClick={create}>Criar grupo</button>
      </div>
      <div className="dash-tabs">
        <button className={`dash-tab ${tab === 'all' ? 'active' : ''}`} onClick={() => setTab('all')}>Todos</button>
        <button className={`dash-tab ${tab === 'mine' ? 'active' : ''}`} onClick={() => setTab('mine')}>Meus</button>
      </div>
      <div className="dash-list">
        {visible.map(g => {
          const members = groupMembers.filter(m => m.groupId === g.id);
          const isMember = members.some(m => m.userId === currentUser.id);
          return (
            <div key={g.id} className="dash-card">
              <div className="dash-card-header">
                <div style={{ flex: 1 }}>
                  <div className="dash-card-author">{g.name}</div>
                  <div className="dash-card-time">{members.length} membros</div>
                </div>
              </div>
              <p className="dash-card-content">{g.description}</p>
              <div className="dash-row">
                <button className="dash-btn dash-btn-secondary" onClick={() => setOpenGroup(g.id)}>Ver</button>
                {isMember
                  ? <button className="dash-btn" onClick={() => leave(g.id)}>Sair</button>
                  : <button className="dash-btn" onClick={() => join(g.id)}>Entrar</button>}
                {g.creatorId === currentUser.id && <button className="dash-icon-btn" onClick={() => remove(g.id)}>🗑</button>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============== FOLLOWS ==============
function FollowsSection({ follows, setFollows, users }) {
  const [tab, setTab] = useState('followers'); // followers | following

  const followers = follows.filter(f => f.followingId === currentUser.id).map(f => getUser(users, f.followerId));
  const following = follows.filter(f => f.followerId === currentUser.id).map(f => getUser(users, f.followingId));
  const list = tab === 'followers' ? followers : following;

  const isFollowing = (id) => follows.some(f => f.followerId === currentUser.id && f.followingId === id);
  const toggleFollow = (id) => {
    if (isFollowing(id)) setFollows(follows.filter(f => !(f.followerId === currentUser.id && f.followingId === id)));
    else setFollows([...follows, { followerId: currentUser.id, followingId: id }]);
  };

  return (
    <div>
      <div className="dash-tabs">
        <button className={`dash-tab ${tab === 'followers' ? 'active' : ''}`} onClick={() => setTab('followers')}>Seguidores ({followers.length})</button>
        <button className={`dash-tab ${tab === 'following' ? 'active' : ''}`} onClick={() => setTab('following')}>A seguir ({following.length})</button>
      </div>
      <div className="dash-list">
        {list.length === 0 && <div className="dash-empty">Vazio.</div>}
        {list.map(u => (
          <div key={u.id} className="dash-card">
            <div className="dash-card-header">
              <div className="dash-avatar">{u.avatar}</div>
              <div style={{ flex: 1 }}>
                <div className="dash-card-author">{u.name}</div>
                <div className="dash-card-time">{u.type}</div>
              </div>
              <button className="dash-btn" onClick={() => toggleFollow(u.id)}>
                {isFollowing(u.id) ? 'Deixar de seguir' : 'Seguir'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============== NOTIFICATIONS ==============
function NotificationsSection({ notifications, setNotifications }) {
  const mine = notifications.filter(n => n.userId === currentUser.id);
  const markRead = (id) => setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  const markAll = () => setNotifications(notifications.map(n => n.userId === currentUser.id ? { ...n, read: true } : n));

  return (
    <div>
      <div className="dash-row" style={{ marginBottom: '1rem' }}>
        <button className="dash-btn" onClick={markAll}>Marcar todas como lidas</button>
      </div>
      <div className="dash-list">
        {mine.length === 0 && <div className="dash-empty">Sem notificações.</div>}
        {mine.map(n => (
          <button key={n.id} className={`dash-card dash-card-clickable ${!n.read ? 'unread' : ''}`} onClick={() => markRead(n.id)}>
            <div className="dash-card-header">
              <div className="dash-avatar">{n.type === 'follow' ? '🔗' : n.type === 'comment' ? '💬' : n.type === 'reaction' ? '❤' : '✉'}</div>
              <div style={{ flex: 1, textAlign: 'left' }}>
                <div className="dash-card-author">{n.message}</div>
                <div className="dash-card-time">{formatDate(n.createdAt)}</div>
              </div>
              {!n.read && <span className="dash-dot" />}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ============== RATINGS ==============
function RatingsSection({ ratings, setRatings, users }) {
  const [targetId, setTargetId] = useState('');
  const [score, setScore] = useState(5);
  const [comment, setComment] = useState('');

  const create = () => {
    if (!targetId) return;
    setRatings([...ratings, { id: Date.now(), raterId: currentUser.id, ratedId: Number(targetId), score, comment, createdAt: new Date().toISOString() }]);
    setTargetId(''); setComment(''); setScore(5);
  };
  const remove = (id) => setRatings(ratings.filter(r => r.id !== id));
  const update = (id) => {
    const newScore = Number(prompt('Nova nota (1-5):', '5'));
    if (newScore >= 1 && newScore <= 5) setRatings(ratings.map(r => r.id === id ? { ...r, score: newScore } : r));
  };

  const myGiven = ratings.filter(r => r.raterId === currentUser.id);

  return (
    <div>
      <div className="dash-card">
        <h4 style={{ color: '#fff' }}>Avaliar utilizador</h4>
        <select className="dash-input" value={targetId} onChange={e => setTargetId(e.target.value)}>
          <option value="">Escolher utilizador...</option>
          {users.filter(u => u.id !== currentUser.id).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
        <select className="dash-input" value={score} onChange={e => setScore(Number(e.target.value))}>
          {[1,2,3,4,5].map(n => <option key={n} value={n}>{'⭐'.repeat(n)}</option>)}
        </select>
        <textarea className="dash-input" placeholder="Comentário (opcional)" value={comment} onChange={e => setComment(e.target.value)} rows={2} />
        <button className="dash-btn" onClick={create}>Enviar avaliação</button>
      </div>

      <h4 style={{ color: '#fff', margin: '1rem 0' }}>Avaliações que dei</h4>
      <div className="dash-list">
        {myGiven.map(r => {
          const u = getUser(users, r.ratedId);
          return (
            <div key={r.id} className="dash-card">
              <div className="dash-card-header">
                <div className="dash-avatar">{u.avatar}</div>
                <div style={{ flex: 1 }}>
                  <div className="dash-card-author">{u.name}</div>
                  <div className="dash-card-time">{'⭐'.repeat(r.score)}</div>
                </div>
                <button className="dash-icon-btn" onClick={() => update(r.id)}>✏</button>
                <button className="dash-icon-btn" onClick={() => remove(r.id)}>🗑</button>
              </div>
              {r.comment && <p className="dash-card-content">{r.comment}</p>}
            </div>
          );
        })}
      </div>

      <h4 style={{ color: '#fff', margin: '1rem 0' }}>Médias por utilizador</h4>
      <div className="dash-list">
        {users.map(u => {
          const rs = ratings.filter(r => r.ratedId === u.id);
          if (rs.length === 0) return null;
          const avg = (rs.reduce((a, r) => a + r.score, 0) / rs.length).toFixed(1);
          return (
            <div key={u.id} className="dash-card">
              <div className="dash-card-header">
                <div className="dash-avatar">{u.avatar}</div>
                <div style={{ flex: 1 }}>
                  <div className="dash-card-author">{u.name}</div>
                  <div className="dash-card-time">⭐ {avg} ({rs.length} avaliações)</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============== REPORTS ==============
function ReportsSection({ reports, setReports, users }) {
  const [search, setSearch] = useState('');
  const [reason, setReason] = useState('spam');
  const [targetType, setTargetType] = useState('post');
  const [targetId, setTargetId] = useState('');

  const create = () => {
    if (!targetId) return;
    setReports([...reports, { id: Date.now(), reporterId: currentUser.id, targetType, targetId: Number(targetId), reason, status: 'pending', createdAt: new Date().toISOString() }]);
    setTargetId('');
  };
  const remove = (id) => setReports(reports.filter(r => r.id !== id));
  const updateStatus = (id, status) => setReports(reports.map(r => r.id === id ? { ...r, status } : r));

  const filtered = reports.filter(r => r.reason.includes(search.toLowerCase()) || r.targetType.includes(search.toLowerCase()));

  return (
    <div>
      <div className="dash-card">
        <h4 style={{ color: '#fff' }}>Nova denúncia</h4>
        <select className="dash-input" value={targetType} onChange={e => setTargetType(e.target.value)}>
          <option value="post">Post</option>
          <option value="user">Utilizador</option>
          <option value="comment">Comentário</option>
        </select>
        <input className="dash-input" type="number" placeholder="ID do alvo" value={targetId} onChange={e => setTargetId(e.target.value)} />
        <select className="dash-input" value={reason} onChange={e => setReason(e.target.value)}>
          <option value="spam">Spam</option>
          <option value="inappropriate">Conteúdo inadequado</option>
          <option value="harassment">Assédio</option>
          <option value="other">Outro</option>
        </select>
        <button className="dash-btn" onClick={create}>Submeter</button>
      </div>

      <input className="dash-input" placeholder="Pesquisar denúncias..." value={search} onChange={e => setSearch(e.target.value)} style={{ margin: '1rem 0' }} />

      <div className="dash-list">
        {filtered.map(r => (
          <div key={r.id} className="dash-card">
            <div className="dash-card-header">
              <div style={{ flex: 1 }}>
                <div className="dash-card-author">{r.targetType} #{r.targetId} — {r.reason}</div>
                <div className="dash-card-time">por {getUser(users, r.reporterId).name} · {formatDate(r.createdAt)}</div>
              </div>
              <span className={`dash-badge dash-badge-${r.status}`}>{r.status}</span>
            </div>
            <div className="dash-row">
              <select className="dash-input" value={r.status} onChange={e => updateStatus(r.id, e.target.value)}>
                <option value="pending">Pendente</option>
                <option value="reviewed">Revista</option>
                <option value="resolved">Resolvida</option>
              </select>
              <button className="dash-icon-btn" onClick={() => remove(r.id)}>🗑</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============== USERS (ver outros perfis) ==============
function UsersSection({ users, follows, setFollows }) {
  const [search, setSearch] = useState('');
  const isFollowing = (id) => follows.some(f => f.followerId === currentUser.id && f.followingId === id);
  const toggleFollow = (id) => {
    if (isFollowing(id)) setFollows(follows.filter(f => !(f.followerId === currentUser.id && f.followingId === id)));
    else setFollows([...follows, { followerId: currentUser.id, followingId: id }]);
  };
  const filtered = users.filter(u => u.id !== currentUser.id && u.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <input className="dash-input" placeholder="Pesquisar utilizadores..." value={search} onChange={e => setSearch(e.target.value)} style={{ marginBottom: '1rem' }} />
      <div className="dash-list">
        {filtered.map(u => (
          <div key={u.id} className="dash-card">
            <div className="dash-card-header">
              <div className="dash-avatar">{u.avatar}</div>
              <div style={{ flex: 1 }}>
                <div className="dash-card-author">{u.name}</div>
                <div className="dash-card-time">{u.type} · ⭐ {u.rating}</div>
              </div>
              <button className="dash-btn" onClick={() => toggleFollow(u.id)}>
                {isFollowing(u.id) ? 'Seguindo' : 'Seguir'}
              </button>
            </div>
            {u.bio && <p className="dash-card-content">{u.bio}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
