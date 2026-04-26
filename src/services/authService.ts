const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

interface LoginResponse {
  access_token: string;
}

interface RegisterResponse {
  access_token: string;
}

export interface AuthResult {
  success: boolean;
  token?: string;
  message?: string;
}

export async function loginUser(email: string, password: string): Promise<AuthResult> {
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      if (response.status === 401) {
        return {
          success: false,
          message: 'Email ou mot de passe incorrect',
        };
      }
      return {
        success: false,
        message: 'Une erreur est survenue lors de la connexion',
      };
    }

    const data: LoginResponse = await response.json();
    
    return {
      success: true,
      token: data.access_token,
    };
  } catch (error) {
    console.error('Login error:', error);
    return {
      success: false,
      message: 'Impossible de se connecter au serveur',
    };
  }
}

export async function registerUser(email: string, name: string, password: string): Promise<AuthResult> {
  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, name, password }),
    });

    if (!response.ok) {
      // Log the error for debugging
      const errorData = await response.json().catch(() => ({}));
      console.error('Register failed:', response.status, errorData);
      
      if (response.status === 409) {
        return {
          success: false,
          message: 'Cet email est déjà utilisé',
        };
      }
      return {
        success: false,
        message: `Une erreur est survenue lors de la création du compte (${response.status})`,
      };
    }

    const data: RegisterResponse = await response.json();
    
    return {
      success: true,
      token: data.access_token,
    };
  } catch (error) {
    console.error('Register error:', error);
    return {
      success: false,
      message: 'Impossible de se connecter au serveur',
    };
  }
}
