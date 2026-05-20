const App = {
  init() {
    this.seedData();
  },

  seedData() {
    if (!localStorage.getItem('app_initialized')) {
      const students = [
        { id: 1, name: 'Ananya Sharma', batch: 'Batch A', confirmed: true, progress: { theory: {1: 2}, steps: {1: 1, 2: 3}, songs: {} } },
        { id: 2, name: 'Priya Patel', batch: 'Batch A', confirmed: false, progress: { theory: {}, steps: {}, songs: {} } },
        { id: 3, name: 'Lakshmi Devi', batch: 'Batch B', confirmed: true, progress: { theory: {1: 1, 2: 2, 3: 1}, steps: {1: 3, 2: 2, 3: 1}, songs: {1: 1} } }
      ];

      const links = {
        theory: [
          { id: 1, title: 'Kuchipudi History & Origin', url: 'https://www.youtube.com/watch?v=5KpF7Vq6PQM' },
          { id: 2, title: 'Kuchipudi Mudras (Hand Gestures)', url: 'https://www.youtube.com/watch?v=8J6mKc5gB1o' },
          { id: 3, title: 'Kuchipudi Costume & Makeup', url: 'https://www.youtube.com/watch?v=3nY5kJKqQ0E' }
        ],
        steps: [
          { id: 1, title: 'Basic Footwork - Adavus', url: 'https://www.youtube.com/watch?v=Uj8sY1fG4vM' },
          { id: 2, title: 'Mandala Bhedas (Standing Positions)', url: 'https://www.youtube.com/watch?v=KcTqV7mPkL0' },
          { id: 3, title: 'Chari (Basic Movements)', url: 'https://www.youtube.com/watch?v=R5p2nGkMqJw' }
        ],
        songs: [
          { id: 1, title: 'Bhamakalapam - Full Performance', url: 'https://www.youtube.com/watch?v=8KcN7qHfGxk' },
          { id: 2, title: 'Taranga Nrutyam', url: 'https://www.youtube.com/watch?v=2mTqL4cVgZQ' },
          { id: 3, title: 'Krishna Shabdam', url: 'https://www.youtube.com/watch?v=wJfKp7qL3dA' }
        ]
      };

      localStorage.setItem('students', JSON.stringify(students));
      localStorage.setItem('links', JSON.stringify(links));
      localStorage.setItem('admin', JSON.stringify({ username: 'admin', password: 'admin123' }));
      localStorage.setItem('app_initialized', 'true');
    }
  },

  getStudents() {
    return JSON.parse(localStorage.getItem('students') || '[]');
  },

  saveStudents(students) {
    localStorage.setItem('students', JSON.stringify(students));
  },

  getLinks() {
    let data = localStorage.getItem('links');
    console.log('getLinks called, raw data:', data);
    
    // If no data, return empty structure
    if (!data) {
      console.log('No links in storage, returning empty');
      return { theory: [], steps: [], songs: [] };
    }
    
    try {
      const parsed = JSON.parse(data);
      // Ensure structure is correct
      if (!parsed.theory) parsed.theory = [];
      if (!parsed.steps) parsed.steps = [];
      if (!parsed.songs) parsed.songs = [];
      return parsed;
    } catch (e) {
      console.log('Error parsing links:', e);
      return { theory: [], steps: [], songs: [] };
    }
  },

  saveLinks(links) {
    console.log('saveLinks called, data:', JSON.stringify(links));
    localStorage.setItem('links', JSON.stringify(links));
    // Verify it was saved
    const verify = localStorage.getItem('links');
    console.log('Verification - saved data:', verify);
  },

  getAdmin() {
    return JSON.parse(localStorage.getItem('admin') || '{"username":"admin","password":"admin123"}');
  },

  getNextId(items) {
    return items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1;
  },

  // Student login
  studentLogin(name, batch) {
    let students = this.getStudents();
    let student = students.find(s => s.name.toLowerCase() === name.toLowerCase());
    if (!student) {
      student = { id: this.getNextId(students), name, batch, confirmed: false, progress: { theory: {}, steps: {}, songs: {} } };
      students.push(student);
      this.saveStudents(students);
    }
    sessionStorage.setItem('currentStudent', JSON.stringify({ name: student.name, batch: student.batch }));
    return true;
  },

  // Admin login
  adminLogin(username, password) {
    const admin = this.getAdmin();
    if (username === admin.username && password === admin.password) {
      sessionStorage.setItem('currentAdmin', 'true');
      return true;
    }
    return false;
  },

  getCurrentStudent() {
    const data = sessionStorage.getItem('currentStudent');
    return data ? JSON.parse(data) : null;
  },

  getStudentData(name) {
    const students = this.getStudents();
    return students.find(s => s.name.toLowerCase() === name.toLowerCase());
  },

  // Toggle student confirmation
  toggleConfirmation(studentId) {
    let students = this.getStudents();
    const student = students.find(s => s.id === studentId);
    if (student) {
      student.confirmed = !student.confirmed;
      this.saveStudents(students);
    }
  },

  // Add link
  addLink(category, title, url) {
    let links = this.getLinks();
    const newLink = { id: this.getNextId(links[category]), title, url };
    links[category].push(newLink);
    this.saveLinks(links);
  },

  // Delete link
  deleteLink(category, linkId) {
    let links = this.getLinks();
    links[category] = links[category].filter(l => l.id !== linkId);
    this.saveLinks(links);
    // Also remove from all students' progress
    let students = this.getStudents();
    students.forEach(s => {
      if (s.progress[category] && s.progress[category][linkId]) {
        delete s.progress[category][linkId];
      }
    });
    this.saveStudents(students);
  },

  // Record a view when student clicks a link
  recordView(studentName, category, linkId) {
    let students = this.getStudents();
    const student = students.find(s => s.name.toLowerCase() === studentName.toLowerCase());
    if (!student) return;
    if (!student.progress[category]) {
      student.progress[category] = {};
    }
    if (!student.progress[category][linkId]) {
      student.progress[category][linkId] = 0;
    }
    student.progress[category][linkId]++;
    this.saveStudents(students);
  },

  // Get view count for a specific link
  getViewCount(studentName, category, linkId) {
    const student = this.getStudents().find(s => s.name.toLowerCase() === studentName.toLowerCase());
    if (!student || !student.progress[category]) return 0;
    return student.progress[category][linkId] || 0;
  },

  // Get total views for a category
  getTotalViews(studentName, category) {
    const student = this.getStudents().find(s => s.name.toLowerCase() === studentName.toLowerCase());
    if (!student || !student.progress[category]) return 0;
    return Object.values(student.progress[category]).reduce((sum, count) => sum + count, 0);
  },

  getProgress(studentName) {
    const student = this.getStudents().find(s => s.name.toLowerCase() === studentName.toLowerCase());
    if (!student) return { theory: '0', steps: '0', songs: '0' };
    const theoryViews = Object.values(student.progress.theory || {}).reduce((sum, count) => sum + count, 0);
    const stepsViews = Object.values(student.progress.steps || {}).reduce((sum, count) => sum + count, 0);
    const songsViews = Object.values(student.progress.songs || {}).reduce((sum, count) => sum + count, 0);
    return {
      theory: theoryViews,
      steps: stepsViews,
      songs: songsViews
    };
  },

  logout() {
    sessionStorage.clear();
    window.location.href = 'index.html';
  }
};

App.init();
