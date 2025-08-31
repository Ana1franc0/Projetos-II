const ADMIN_CREDENTIALS = {
            email: "admin@ecoclean.com",
            password: "admin123"
        };

        // Classes de Model
        class User {
            constructor(id, name, email, password, phone = null) {
                this.id = id;
                this.name = name;
                this.email = email;
                this.password = password;
                this.phone = phone;
                this.createdAt = new Date();
                this.lastLogin = null;
                this.active = true;
                this.isAdmin = false; // Identificar admins
            }
        }

        class Service {
            constructor(id, name, description, price, estimatedDuration, category) {
                this.id = id;
                this.name = name;
                this.description = description;
                this.price = price;
                this.estimatedDuration = estimatedDuration;
                this.category = category;
                this.active = true;
            }
        }

        class Appointment {
            constructor(id, userId, serviceId, appointmentDate, status = 'pendente', observations = '', serviceAddress = '') {
                this.id = id;
                this.userId = userId;
                this.serviceId = serviceId;
                this.appointmentDate = appointmentDate;
                this.status = status;
                this.observations = observations;
                this.serviceAddress = serviceAddress;
                this.createdAt = new Date();
            }
        }

        class Contact {
            constructor(id, name, email, message, phone = null) {
                this.id = id;
                this.name = name;
                this.email = email;
                this.phone = phone;
                this.message = message;
                this.sentAt = new Date();
                this.read = false;
            }
        }

        // CONTROLLER CLASSES
        class UserController {
            constructor() {
                this.users = JSON.parse(localStorage.getItem('users')) || [];
                this.initializeDefaultUsers();
            }

            initializeDefaultUsers() {
                if (this.users.length === 0) {
                    // Usuários normais
                    this.users.push(new User(1, 'João Silva', 'joao.silva@gmail.com', '123456', '(31)99999-9999'));
                    this.users.push(new User(2, 'Maria Santos', 'maria.santos@gmail.com', '123456', '(31)97777-7777'));
                    
                    // Administrador
                    const adminUser = new User(99, 'Administrador', 'admin@ecoclean.com', 'admin123', '(31)00000-0000');
                    adminUser.isAdmin = true;
                    this.users.push(adminUser);
                    
                    this.saveUsers();
                }
            }

            saveUsers() {
                localStorage.setItem('users', JSON.stringify(this.users));
            }

            registerUser(name, email, password, phone = null) {
                if (!this.isValidEmail(email)) {
                    return {
                        success: false,
                        message: 'Por favor, insira um endereço de email válido.'
                    };
                }

                if (this.getUserByEmail(email)) {
                    return {
                        success: false,
                        message: 'Este e-mail já está cadastrado'
                    };
                }

                const id = this.users.length > 0 ? Math.max(...this.users.map(u => u.id)) + 1 : 1;
                const newUser = new User(id, name, email, password, phone);
                this.users.push(newUser);
                this.saveUsers();

                return {
                    success: true,
                    message: 'Conta criada com sucesso!',
                    user: newUser
                };
            }

            loginUser(email, password) {
                if (!this.isValidEmail(email)) {
                    return {
                        success: false,
                        message: 'Por favor, insira um endereço de email válido.'
                    };
                }

                // Verificação para admin
                if (email === "admin@ecoclean.com") {
                    if (password === "admin123") {
                        return {
                            success: true,
                            message: 'Login administrativo realizado com sucesso!',
                            user: {
                                id: 99,
                                name: "Administrador",
                                email: email,
                                phone: "(31)00000-0000"
                            },
                        isAdmin: true 
                        };
                } else {
                    return {
                        success: false,
                        message: 'Senha administrativa incorreta.'
                    };
                }
            }
    
            // Verificação para usuários normais 
            const user = this.getUserByEmail(email);

            if (!user) {
                return {
                    success: false,
                    message: 'E-mail não encontrado.'
                };
            }

            if (user.password !== password) {
                return {
                    success: false,
                    message: 'Senha incorreta.'
                };
            }

            user.lastLogin = new Date();
            this.saveUsers();

            return {
                success: true,
                message: 'Login realizado com sucesso!',
                user: user,
                isAdmin: false 
            };
            }

            getUserByEmail(email) {
                return this.users.find(user => user.email === email);
            }

            getUserById(id) {
                return this.users.find(user => user.id === id);
            }

            isValidEmail(email) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                return emailRegex.test(email);
            }
        };
    

        class ServiceController {
            constructor() {
                this.services = JSON.parse(localStorage.getItem('services')) || [];
                this.initializeDefaultServices();
            }

            initializeDefaultServices() {
                if (this.services.length === 0) {
                    this.services.push(new Service(1, 'Limpeza com produtos biodegradáveis', 'Limpeza residencial utilizando apenas produtos biodegradáveis e ecologicamente corretos.', 150.00, 120, 'Limpeza Residencial'));
                    this.services.push(new Service(2, 'Consultoria para práticas de limpeza ambientalmente responsáveis', 'Orientação profissional para implementar práticas de limpeza sustentáveis em sua casa ou empresa.', 200.00, 90, 'Consultoria'));
                    this.services.push(new Service(3, 'Dedetização ecológica', 'Serviços de dedetização para eliminar pragas de forma ecológica e não tóxica.', 180.00, 120, 'Dedetização'));
                    this.saveServices();
                }
            }

            saveServices() {
                localStorage.setItem('services', JSON.stringify(this.services));
            }

            getAllServices() {
                return this.services.filter(service => service.active);
            }

            getServiceById(id) {
                return this.services.find(service => service.id === id);
            }
        }

        class AppointmentController {
            constructor() {
                this.appointments = JSON.parse(localStorage.getItem('appointments')) || [];
            }

            saveAppointments() {
                localStorage.setItem('appointments', JSON.stringify(this.appointments));
            }

            createAppointment(userId, serviceId, appointmentDate, observations = '', serviceAddress = '') {
                const id = this.appointments.length > 0 ? Math.max(...this.appointments.map(a => a.id)) + 1 : 1;
                const newAppointment = new Appointment(id, userId, serviceId, appointmentDate, 'pendente', observations, serviceAddress);

                this.appointments.push(newAppointment);
                this.saveAppointments();

                return {
                    success: true,
                    message: 'Agendamento realizado com sucesso!',
                    appointment: newAppointment
                };
            }

            getUserAppointments(userId) {
                return this.appointments.filter(appointment => appointment.userId === userId);
            }

            getAllAppointments() {
                return this.appointments;
            }

            updateAppointmentStatus(appointmentId, newStatus) {
                const appointment = this.appointments.find(a => a.id === appointmentId);
                if (appointment) {
                    appointment.status = newStatus;
                    this.saveAppointments();
                    return true;
                }
                return false;
            }
        }

        class ContactController {
            constructor() {
                this.contacts = JSON.parse(localStorage.getItem('contacts')) || [];
            }

            saveContacts() {
                localStorage.setItem('contacts', JSON.stringify(this.contacts));
            }

            createContact(name, email, message, phone = null) {
                const userController = new UserController();
                if (!userController.isValidEmail(email)) {
                    return {
                        success: false,
                        message: 'Por favor, insira um endereço de email válido.'
                    };
                }

                const id = this.contacts.length > 0 ? Math.max(...this.contacts.map(c => c.id)) + 1 : 1;
                const newContact = new Contact(id, name, email, message, phone);

                this.contacts.push(newContact);
                this.saveContacts();

                return {
                    success: true,
                    message: 'Mensagem enviada com sucesso!',
                    contact: newContact
                };
            }

            getAllContacts() {
                return this.contacts;
            }

            markAsRead(contactId) {
                const contact = this.contacts.find(c => c.id === contactId);
                if (contact) {
                    contact.read = true;
                    this.saveContacts();
                }
            }
        }

        function checkAndShowAdminButton() {
            const isAdmin = localStorage.getItem('isAdmin') === 'true';
            const adminAccessBtn = document.getElementById('adminAccessBtn');
    
            if (adminAccessBtn) {
                adminAccessBtn.style.display = isAdmin ? 'block' : 'none';
            }
        }

        // Inicialização da aplicação
        const userController = new UserController();
        const serviceController = new ServiceController();
        const appointmentController = new AppointmentController();
        const contactController = new ContactController();

        // Elementos DOM
        const loginModal = document.getElementById('loginModal');
        const btnLogin = document.getElementById('btnLogin');
        const btnLogout = document.getElementById('btnLogout');
        const userStatus = document.getElementById('userStatus');
        const userName = document.getElementById('userName');
        const closeModal = document.querySelector('.close');
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        const agendamentoSection = document.getElementById('agendamento');
        const agendarBtn = document.getElementById('agendarBtn');
        const agendamentoForm = document.getElementById('agendamentoForm');
        const loginTab = document.getElementById('loginTab');
        const registerTab = document.getElementById('registerTab');
        const loginContent = document.getElementById('loginContent');
        const registerContent = document.getElementById('registerContent');
        const switchToRegister = document.getElementById('switchToRegister');
        const switchToLogin = document.getElementById('switchToLogin');
        const errorMessage = document.getElementById('errorMessage');
        const successMessage = document.getElementById('successMessage');
        const modalTitle = document.getElementById('modalTitle');
        const adminAccessBtn = document.getElementById('adminAccessBtn');
        const adminPanel = document.getElementById('adminPanel');
        const adminOverlay = document.getElementById('adminOverlay');

        // Variáveis globais
        let currentUser = null;
        let isAdmin = false;

        function checaLogin() {
            const userData = JSON.parse(localStorage.getItem('currentUser'));
            const adminStatus = localStorage.getItem('isAdmin') === 'true';

            if (userData) {
                currentUser = userData;
                isAdmin = adminStatus;
                
                userStatus.classList.add('visible');
                btnLogin.style.display = 'none';
                userName.textContent = currentUser.name;
                agendamentoSection.classList.add('visible');
                agendarBtn.classList.add('hidden');
                
                // Mostrar botão de acesso admin se for administrador
                if (isAdmin) {
                    adminAccessBtn.style.display = 'block';
                } else {
                    adminAccessBtn.style.display = 'none';
                }
            } else {
                currentUser = null;
                isAdmin = false;
                userStatus.classList.remove('visible');
                btnLogin.style.display = 'block';
                userName.textContent = 'Usuário';
                agendamentoSection.classList.remove('visible');
                agendarBtn.classList.remove('hidden');
                adminAccessBtn.style.display = 'none';
            }
        }

        function mostrarMensagem(element, message) {
            element.textContent = message;
            element.style.display = 'block';
            setTimeout(() => {
                element.style.display = 'none';
            }, 5000);
        }

        function mudarAba(tab) {
            if (tab === 'login') {
                loginTab.classList.add('active');
                registerTab.classList.remove('active');
                loginContent.classList.add('active');
                registerContent.classList.remove('active');
                modalTitle.textContent = 'Login';
            } else {
                loginTab.classList.remove('active');
                registerTab.classList.add('active');
                loginContent.classList.remove('active');
                registerContent.classList.add('active');
                modalTitle.textContent = 'Criar conta';
            }
        }

        // Área admin
        function loadAppointmentsAdmin() {
            const appointments = appointmentController.getAllAppointments();
            const adminAppointmentsList = document.getElementById('adminAppointmentsList');
            adminAppointmentsList.innerHTML = '';

            document.getElementById('totalAppointments').textContent = appointments.length;
            document.getElementById('pendingAppointments').textContent =
                appointments.filter(a => a.status === 'pendente').length;
            document.getElementById('completedAppointments').textContent =
                appointments.filter(a => a.status === 'concluido').length;
            document.getElementById('cancelledAppointments').textContent =
                appointments.filter(a => a.status === 'cancelado').length;

            appointments.forEach(appointment => {
                const user = userController.getUserById(appointment.userId);
                const service = serviceController.getServiceById(appointment.serviceId);

                const row = document.createElement('tr');

                // Determinar o status
                let statusClass = '';
                if (appointment.status === 'pendente') statusClass = 'status-pendente';
                else if (appointment.status === 'concluido') statusClass = 'status-concluido';
                else if (appointment.status === 'cancelado') statusClass = 'status-cancelado';

                row.innerHTML = `
                    <td>${appointment.id}</td>
                    <td>${user.name}</td>
                    <td>${service.name}</td>
                    <td>${new Date(appointment.appointmentDate).toLocaleString('pt-BR')}</td>
                    <td><span class="admin-status-badge ${statusClass}">${appointment.status}</span></td>
                    <td>
                        ${appointment.status !== 'concluido' ?
                        `<button class="btn-status btn-concluir" onclick="updateAppointmentStatus(${appointment.id}, 'concluido')">Concluir</button>` : ''}
                        ${appointment.status !== 'cancelado' ?
                        `<button class="btn-status btn-cancelar" onclick="updateAppointmentStatus(${appointment.id}, 'cancelado')">Cancelar</button>` : ''}
                        ${appointment.status !== 'pendente' ?
                        `<button class="btn-status btn-reabrir" onclick="updateAppointmentStatus(${appointment.id}, 'pendente')">Reabrir</button>` : ''}
                    </td>
                `;

                adminAppointmentsList.appendChild(row);
            });
        }

        function updateAppointmentStatus(appointmentId, newStatus) {
            if (appointmentController.updateAppointmentStatus(appointmentId, newStatus)) {
                alert(`Status do agendamento #${appointmentId} atualizado para ${newStatus}.`);
                loadAppointmentsAdmin();
            } else {
                alert('Erro ao atualizar status do agendamento.');
            }
        }

        function logoutAdmin() {
            adminPanel.style.display = 'none';
            adminOverlay.style.display = 'none';
        }

        function fecharPainelAdmin() {
            adminPanel.style.display = 'none';
            adminOverlay.style.display = 'none';
        }

        // Event Listeners
        document.addEventListener('DOMContentLoaded', function () {
            console.log('DOM carregado!');
            checaLogin();
            checkAndShowAdminButton();

            btnLogin.addEventListener('click', () => {
                loginModal.style.display = 'block';
                mudarAba('login');
                errorMessage.style.display = 'none';
                successMessage.style.display = 'none';
            });

            closeModal.addEventListener('click', () => {
                loginModal.style.display = 'none';
            });

            window.addEventListener('click', (event) => {
                if (event.target === loginModal) {
                    loginModal.style.display = 'none';
                }
            });

            // Event listener para o botão de logout
            if (btnLogout) {
                btnLogout.addEventListener('click', function (e) {
                    e.preventDefault();
                    console.log('Botão Sair clicado');

                    localStorage.removeItem('currentUser');
                    localStorage.removeItem('isAdmin');
                    checaLogin();
                    alert('Logout realizado com sucesso!');

                    setTimeout(() => {
                        window.location.reload();
                    }, 1000);
                });
            } else {
                console.error('Botão de logout não encontrado!');
            }

            loginTab.addEventListener('click', () => mudarAba('login'));
            registerTab.addEventListener('click', () => mudarAba('register'));
            switchToRegister.addEventListener('click', () => mudarAba('register'));
            switchToLogin.addEventListener('click', () => mudarAba('login'));

            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const email = document.getElementById('loginEmail').value;
                const password = document.getElementById('loginPassword').value;
                const resultado = userController.loginUser(email, password);

                if (resultado.success) {
                    localStorage.setItem('currentUser', JSON.stringify(resultado.user));
                    localStorage.setItem('isAdmin', resultado.isAdmin); 
                    loginModal.style.display = 'none';
                    checaLogin();
                    loginForm.reset();
                    mostrarMensagem(successMessage, resultado.message);
        
                    checkAndShowAdminButton(); 
        
                    if (resultado.isAdmin) {  
                    alert('Bem-vindo à área administrativa!');
                    }
                } else {
                    mostrarMensagem(errorMessage, resultado.message);
                }
            });

            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const name = document.getElementById('registerName').value;
                const email = document.getElementById('registerEmail').value;
                const password = document.getElementById('registerPassword').value;
                const phone = document.getElementById('registerPhone').value;
                const resultado = userController.registerUser(name, email, password, phone);

                if (resultado.success) {
                    mostrarMensagem(successMessage, resultado.message);
                    registerForm.reset();
                    setTimeout(() => mudarAba('login'), 2000);
                } else {
                    mostrarMensagem(errorMessage, resultado.message);
                }
            });

            agendamentoForm.addEventListener('submit', (e) => {
                e.preventDefault();

                if (!currentUser) {
                    mostrarMensagem(errorMessage, 'Você precisa estar logado para agendar um serviço.');
                    loginModal.style.display = 'block';
                    return;
                }

                const nome = document.getElementById('nome').value;
                const contato = document.getElementById('contato').value;
                const serviceId = parseInt(document.getElementById('tipodeserviço').value);
                const dataehora = document.getElementById('dataehora').value;

                const resultado = appointmentController.createAppointment(
                    currentUser.id,
                    serviceId,
                    dataehora,
                    `Contato: ${contato}`,
                    'Endereço a ser definido'
                );

                if (resultado.success) {
                    alert('Agendamento realizado com sucesso! Entraremos em contato para confirmar.');
                    agendamentoForm.reset();
                } else {
                    mostrarMensagem(errorMessage, 'Erro ao realizar agendamento. Tente novamente.');
                }
            });

            // Botão de acesso à área administrativa
            adminAccessBtn.addEventListener('click', function() {
                adminPanel.style.display = 'block';
                adminOverlay.style.display = 'block';
                loadAppointmentsAdmin();
            });
        });