// Dados mockados em memória — substitui por chamadas à API depois
export const mockUsers = [
  { id: 1, name: 'Ana Silva', email: 'ana@mail.com', type: 'client', avatar: '👩', bio: 'Adoro descobrir coisas novas', rating: 4.5 },
  { id: 2, name: 'João Costa', email: 'joao@mail.com', type: 'entrepreneur', avatar: '👨‍💼', bio: 'Designer freelancer', rating: 4.8 },
  { id: 3, name: 'TechCorp', email: 'tech@mail.com', type: 'company', avatar: '🏢', bio: 'Soluções tecnológicas', rating: 4.2 },
  { id: 4, name: 'Maria Santos', email: 'maria@mail.com', type: 'client', avatar: '👩‍🦰', bio: '', rating: 4.0 },
];

export const mockPosts = [
  { id: 1, userId: 2, content: 'Acabei de lançar um novo projeto! 🚀 #design #freelance', hashtags: ['design', 'freelance'], createdAt: '2025-01-15T10:30:00Z', image: null },
  { id: 2, userId: 3, content: 'Estamos a contratar developers! #tech #jobs', hashtags: ['tech', 'jobs'], createdAt: '2025-01-15T09:00:00Z', image: null },
  { id: 3, userId: 1, content: 'Recomendo muito o trabalho do João Costa! ⭐', hashtags: [], createdAt: '2025-01-14T18:20:00Z', image: null },
];

export const mockComments = [
  { id: 1, postId: 1, userId: 1, content: 'Parabéns! Ficou incrível 🎉', createdAt: '2025-01-15T11:00:00Z' },
  { id: 2, postId: 1, userId: 4, content: 'Onde posso ver mais?', createdAt: '2025-01-15T11:30:00Z' },
  { id: 3, postId: 2, userId: 2, content: 'Tenho interesse!', createdAt: '2025-01-15T09:30:00Z' },
];

export const mockReactions = [
  { id: 1, postId: 1, userId: 1, type: 'like' },
  { id: 2, postId: 1, userId: 3, type: 'like' },
  { id: 3, postId: 1, userId: 4, type: 'love' },
  { id: 4, postId: 2, userId: 1, type: 'like' },
];

export const mockMessages = [
  { id: 1, fromId: 2, toId: 1, content: 'Olá Ana, tudo bem?', read: true, createdAt: '2025-01-15T08:00:00Z' },
  { id: 2, fromId: 1, toId: 2, content: 'Olá João! Tudo ótimo, e contigo?', read: true, createdAt: '2025-01-15T08:05:00Z' },
  { id: 3, fromId: 2, toId: 1, content: 'Tens disponibilidade para um projeto?', read: false, createdAt: '2025-01-15T08:10:00Z' },
  { id: 4, fromId: 3, toId: 1, content: 'Boa tarde, gostávamos de falar consigo', read: false, createdAt: '2025-01-14T15:00:00Z' },
];

export const mockGroups = [
  { id: 1, name: 'Designers PT', description: 'Comunidade de designers portugueses', creatorId: 2, createdAt: '2024-12-01T00:00:00Z' },
  { id: 2, name: 'Empreendedores Lisboa', description: 'Networking em Lisboa', creatorId: 3, createdAt: '2024-11-15T00:00:00Z' },
  { id: 3, name: 'Freelancers Tech', description: 'Tech freelancers unite', creatorId: 2, createdAt: '2025-01-01T00:00:00Z' },
];

export const mockGroupMembers = [
  { groupId: 1, userId: 2, role: 'admin' },
  { groupId: 1, userId: 1, role: 'member' },
  { groupId: 1, userId: 4, role: 'member' },
  { groupId: 2, userId: 3, role: 'admin' },
  { groupId: 2, userId: 1, role: 'member' },
  { groupId: 3, userId: 2, role: 'admin' },
];

export const mockFollows = [
  { followerId: 1, followingId: 2 },
  { followerId: 1, followingId: 3 },
  { followerId: 4, followingId: 2 },
  { followerId: 2, followingId: 3 },
];

export const mockNotifications = [
  { id: 1, userId: 1, type: 'follow', message: 'João Costa começou a seguir-te', read: false, createdAt: '2025-01-15T10:00:00Z' },
  { id: 2, userId: 1, type: 'comment', message: 'Maria Santos comentou no teu post', read: false, createdAt: '2025-01-15T09:30:00Z' },
  { id: 3, userId: 1, type: 'reaction', message: 'TechCorp reagiu ao teu post', read: true, createdAt: '2025-01-14T20:00:00Z' },
  { id: 4, userId: 1, type: 'message', message: 'Tens uma nova mensagem de João', read: false, createdAt: '2025-01-15T08:10:00Z' },
];

export const mockRatings = [
  { id: 1, raterId: 1, ratedId: 2, score: 5, comment: 'Excelente profissional!', createdAt: '2025-01-10T00:00:00Z' },
  { id: 2, raterId: 4, ratedId: 2, score: 4, comment: 'Muito bom trabalho', createdAt: '2025-01-08T00:00:00Z' },
  { id: 3, raterId: 1, ratedId: 3, score: 4, comment: '', createdAt: '2025-01-05T00:00:00Z' },
];

export const mockReports = [
  { id: 1, reporterId: 1, targetType: 'post', targetId: 2, reason: 'spam', status: 'pending', createdAt: '2025-01-14T00:00:00Z' },
  { id: 2, reporterId: 4, targetType: 'user', targetId: 3, reason: 'inappropriate', status: 'reviewed', createdAt: '2025-01-12T00:00:00Z' },
];

// Utilizador "logado" para fins de mock
export const currentUser = mockUsers[0]; // Ana Silva
