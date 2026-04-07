import axios from 'axios';
import { BlogPost } from '@/types';

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_BASE_URL || 'https://first-blog-backend-bckh.onrender.com';
// const BASE_URL = 'http://localhost:5000';

const apiClient = axios.create({
  baseURL: BASE_URL,
});

const parsePost = (post: any): BlogPost => {
  if (post.tags && typeof post.tags === 'string') {
    try {
      post.tags = JSON.parse(post.tags);
    } catch (e) {
      console.error("Failed to parse tags:", e);
      post.tags = [];
    }
  }
  return post;
};

export const api = {
  posts: {
    getAll: async (): Promise<BlogPost[]> => {
      const response = await apiClient.get('/api/posts');
      const posts = response.data.data || response.data;
      return Array.isArray(posts) ? posts.map(parsePost) : [];
    },
    getById: async (id: string): Promise<BlogPost> => {
      const response = await apiClient.get(`/api/posts/${id}`);
      const post = response.data.data || response.data;
      return parsePost(post);
    },
    create: async (data: FormData): Promise<BlogPost> => {
      const userStr = localStorage.getItem("admin_user");
      const user = userStr ? JSON.parse(userStr) : null;
      if (user?.role !== "badmin") {
        throw new Error("Unauthorized");
      }
      const response = await apiClient.post('/api/posts', data);
      const post = response.data.data || response.data;
      return parsePost(post);
    },
    update: async (id: string, data: FormData): Promise<BlogPost> => {
      const userStr = localStorage.getItem("admin_user");
      const user = userStr ? JSON.parse(userStr) : null;
      if (user?.role !== "badmin") {
        throw new Error("Unauthorized");
      }
      const response = await apiClient.patch(`/api/posts/${id}`, data);
      const post = response.data.data || response.data;
      return parsePost(post);
    },
    delete: async (id: string): Promise<void> => {
      const userStr = localStorage.getItem("admin_user");
      const user = userStr ? JSON.parse(userStr) : null;
      if (user?.role !== "badmin") {
        throw new Error("Unauthorized");
      }
      await apiClient.delete(`/api/posts/${id}`);
    },
  },
  admin: {
    login: async (credentials: { email: string; password?: string }): Promise<any> => {
      const response = await apiClient.post('/api/admin/login', credentials);
      return response.data;
    },
    changePassword: async (data: { email: string; old_password: string; new_password: string }): Promise<any> => {
      const userStr = localStorage.getItem("admin_user");
      const user = userStr ? JSON.parse(userStr) : null;
      if (user?.role !== "badmin") {
        throw new Error("Unauthorized");
      }
      const response = await apiClient.patch('/api/admin/change-password', data);
      return response.data;
    },
  },
};
