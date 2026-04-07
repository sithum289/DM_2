import { LoginRequest, RegisterRequest, AuthResponse, User } from '../types/auth';

const API_BASE_URL = 'http://localhost:8080/api';
const CUSTOMER_STORAGE_KEY = 'vehicle-service-customers';

const MOCK_USERS = [
  {
    id: 1,
    email: 'admin@vehicleservice.com',
    password: 'admin123',
    name: 'System Administrator',
    role: 'ADMIN' as const,
    phone: '123-456-7890',
    address: 'Admin Office'
  },
  {
    id: 2,
    email: 'tech@vehicleservice.com',
    password: 'tech123',
    name: 'John Technician',
    role: 'TECHNICIAN' as const,
    phone: '123-456-7891',
    address: 'Technician Office'
  }
];

interface MockUser extends User {
  password: string;
}

interface BackendCustomer {
  customerId: number;
  fullName: string;
  email: string;
  phone: string;
  address?: string;
}

const loadCustomers = (): MockUser[] => {
  const saved = localStorage.getItem(CUSTOMER_STORAGE_KEY);
  if (!saved) {
    return [];
  }

  try {
    return JSON.parse(saved) as MockUser[];
  } catch {
    localStorage.removeItem(CUSTOMER_STORAGE_KEY);
    return [];
  }
};

const saveCustomers = (customers: MockUser[]) => {
  localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(customers));
};

const toAppUser = (user: MockUser): User => {
  const { password, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

const fetchBackendCustomers = async (): Promise<BackendCustomer[]> => {
  const response = await fetch(`${API_BASE_URL}/customers`);
  if (!response.ok) {
    throw new Error('Unable to connect to customer database');
  }
  return response.json();
};

const syncStoredCustomers = async (): Promise<MockUser[]> => {
  const stored = loadCustomers();
  if (stored.length === 0) {
    return stored;
  }

  try {
    const backendCustomers = await fetchBackendCustomers();
    const synced = stored.map((user) => {
      const match = backendCustomers.find((customer) => customer.email.toLowerCase() === user.email.toLowerCase());
      if (!match) {
        return user;
      }

      return {
        ...user,
        name: match.fullName,
        phone: match.phone,
        address: match.address,
        customerId: match.customerId,
      };
    });

    saveCustomers(synced);
    return synced;
  } catch {
    return stored;
  }
};

const createBackendCustomer = async (userData: RegisterRequest): Promise<BackendCustomer> => {
  const formData = new FormData();
  const payload = {
    fullName: userData.name,
    email: userData.email,
    phone: userData.phone,
    address: userData.address,
  };

  formData.append('customer', new Blob([JSON.stringify(payload)], { type: 'application/json' }));

  const response = await fetch(`${API_BASE_URL}/customers`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'Failed to create customer record');
  }

  return response.json();
};

const findUserByToken = async (token: string): Promise<MockUser | undefined> => {
  const userId = parseInt(token.split('-').pop() || '0', 10);
  const customers = await syncStoredCustomers();
  return [...MOCK_USERS, ...customers].find(user => user.id === userId);
};

export const authService = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    await new Promise(resolve => setTimeout(resolve, 250));

    const customers = await syncStoredCustomers();
    const allUsers = [...MOCK_USERS, ...customers];
    const user = allUsers.find(
      item => item.email === credentials.email && item.password === credentials.password
    );

    if (!user) {
      throw new Error('Invalid email or password');
    }

    const tokenPrefix = user.role === 'CUSTOMER' ? 'mock-token-customer' : 'mock-token';

    return {
      user: toAppUser(user),
      token: `${tokenPrefix}-${user.id}`,
      expiresIn: 3600
    };
  },

  register: async (userData: RegisterRequest): Promise<AuthResponse> => {
    await new Promise(resolve => setTimeout(resolve, 250));

    const customers = await syncStoredCustomers();
    const existingUser = [...MOCK_USERS, ...customers].find(user => user.email === userData.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    const backendCustomer = await createBackendCustomer(userData);

    const newCustomer: MockUser = {
      id: backendCustomer.customerId,
      email: backendCustomer.email,
      name: backendCustomer.fullName,
      role: 'CUSTOMER',
      phone: backendCustomer.phone,
      address: backendCustomer.address,
      customerId: backendCustomer.customerId,
      password: userData.password
    };

    const nextCustomers = [...customers.filter(customer => customer.email !== newCustomer.email), newCustomer];
    saveCustomers(nextCustomers);

    return {
      user: toAppUser(newCustomer),
      token: `mock-token-customer-${newCustomer.id}`,
      expiresIn: 3600
    };
  },

  logout: async (): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 150));
  },

  getCurrentUser: async (token: string): Promise<User> => {
    await new Promise(resolve => setTimeout(resolve, 150));

    const user = await findUserByToken(token);
    if (!user) {
      throw new Error('User not found');
    }

    return toAppUser(user);
  },

  getAllCustomers: async (): Promise<User[]> => {
    await new Promise(resolve => setTimeout(resolve, 150));
    const customers = await syncStoredCustomers();
    return customers.map(toAppUser);
  }
};
