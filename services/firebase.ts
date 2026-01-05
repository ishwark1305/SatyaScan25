
import { User } from "../types";

/**
 * Validates email format using regex
 */
const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validates password strength:
 * - At least 8 characters
 * - Contains at least one uppercase letter
 * - Contains at least one number
 * - Contains at least one special character
 */
const isStrongPassword = (password: string): { isValid: boolean; message?: string } => {
  if (password.length < 8) return { isValid: false, message: "Password must be at least 8 characters long." };
  if (!/[A-Z]/.test(password)) return { isValid: false, message: "Password must contain at least one uppercase letter." };
  if (!/[0-9]/.test(password)) return { isValid: false, message: "Password must contain at least one number." };
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) return { isValid: false, message: "Password must contain at least one special character." };
  return { isValid: true };
};

// Mock implementation of Firebase Auth for the hackathon demo with validation
export const auth = {
  signInWithGoogle: async (): Promise<User> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          uid: 'google-user-123',
          email: 'demo.user@gmail.com',
          displayName: 'Demo Judge'
        });
      }, 1200);
    });
  },
  
  signInWithEmail: async (email: string, pass: string): Promise<User> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (!isValidEmail(email)) {
          reject(new Error("Please enter a valid email address."));
          return;
        }
        if (email && pass) {
          resolve({
            uid: 'email-user-456',
            email: email,
            displayName: email.split('@')[0]
          });
        } else {
          reject(new Error("Invalid credentials"));
        }
      }, 1000);
    });
  },

  signUpWithEmail: async (email: string, pass: string, name?: string): Promise<User> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (!email || !pass) {
          reject(new Error("Missing required fields"));
          return;
        }

        if (!isValidEmail(email)) {
          reject(new Error("The email address is badly formatted."));
          return;
        }

        const passwordCheck = isStrongPassword(pass);
        if (!passwordCheck.isValid) {
          reject(new Error(passwordCheck.message));
          return;
        }

        resolve({
          uid: 'new-user-789',
          email: email,
          displayName: name || 'New Citizen'
        });
      }, 1500);
    });
  }
};
