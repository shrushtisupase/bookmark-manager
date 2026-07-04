import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

interface Bookmark {
  id: number;
  user_id: number;
  folder_id: number | null;
  url: string;
  title: string;
  favicon: string | null;
  description: string | null;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
  tags: Array<{ id: number; name: string }>;
}

interface Folder {
  id: number;
  user_id: number;
  parent_folder_id: number | null;
  name: string;
  created_at: string;
  level: number;
}

interface Tag {
  id: number;
  name: string;
  created_at: string;
  bookmark_count: number;
}

const baseQuery = fetchBaseQuery({
  baseUrl: API_URL,
  prepareHeaders: (headers) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithReauth = async (args: any, api: any, extraOptions: any) => {
  let result = await baseQuery(args, api, extraOptions);
  
  if (result.error && result.error.status === 403) {
    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
      const refreshResult = await baseQuery(
        { url: '/auth/refresh', method: 'POST', body: { refreshToken } },
        api,
        extraOptions
      );
      
      if (refreshResult.data) {
        const { accessToken } = refreshResult.data as { accessToken: string };
        localStorage.setItem('accessToken', accessToken);
        result = await baseQuery(args, api, extraOptions);
      } else {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
      }
    }
  }
  
  return result;
};

export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Bookmarks', 'Folders', 'Tags'],
  endpoints: (builder) => ({
    // Auth
    register: builder.mutation<AuthResponse, { name: string; email: string; password: string }>({
      query: (credentials) => ({
        url: '/auth/register',
        method: 'POST',
        body: credentials,
      }),
    }),
    login: builder.mutation<AuthResponse, { email: string; password: string }>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    logout: builder.mutation<void, { refreshToken: string }>({
      query: (body) => ({
        url: '/auth/logout',
        method: 'POST',
        body,
      }),
    }),

    // Bookmarks
    getBookmarks: builder.query<Bookmark[], { folderId?: number }>({
      query: ({ folderId }) => ({
        url: '/bookmarks',
        params: folderId ? { folderId } : {},
      }),
      providesTags: ['Bookmarks'],
    }),
    createBookmark: builder.mutation<Bookmark, Partial<Bookmark> & { tags?: string[] }>({
      query: (bookmark) => ({
        url: '/bookmarks',
        method: 'POST',
        body: bookmark,
      }),
      invalidatesTags: ['Bookmarks'],
    }),
    updateBookmark: builder.mutation<Bookmark, { id: number; data: Partial<Bookmark> & { tags?: string[] } }>({
      query: ({ id, data }) => ({
        url: `/bookmarks/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Bookmarks'],
    }),
    deleteBookmark: builder.mutation<void, number>({
      query: (id) => ({
        url: `/bookmarks/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Bookmarks'],
    }),
    batchDeleteBookmarks: builder.mutation<{ deleted: number }, number[]>({
      query: (ids) => ({
        url: '/bookmarks/batch/delete',
        method: 'POST',
        body: { ids },
      }),
      invalidatesTags: ['Bookmarks'],
    }),
    batchMoveBookmarks: builder.mutation<{ moved: number }, { ids: number[]; folderId: number | null }>({
      query: (body) => ({
        url: '/bookmarks/batch/move',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Bookmarks'],
    }),

    // Folders
    getFolders: builder.query<Folder[], void>({
      query: () => '/folders',
      providesTags: ['Folders'],
    }),
    createFolder: builder.mutation<Folder, { name: string; parentFolderId?: number }>({
      query: (folder) => ({
        url: '/folders',
        method: 'POST',
        body: folder,
      }),
      invalidatesTags: ['Folders'],
    }),
    updateFolder: builder.mutation<Folder, { id: number; data: { name?: string; parentFolderId?: number } }>({
      query: ({ id, data }) => ({
        url: `/folders/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Folders'],
    }),
    deleteFolder: builder.mutation<void, number>({
      query: (id) => ({
        url: `/folders/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Folders', 'Bookmarks'],
    }),

    // Tags
    getTags: builder.query<Tag[], void>({
      query: () => '/tags',
      providesTags: ['Tags'],
    }),
    createTag: builder.mutation<Tag, { name: string }>({
      query: (tag) => ({
        url: '/tags',
        method: 'POST',
        body: tag,
      }),
      invalidatesTags: ['Tags'],
    }),
    deleteTag: builder.mutation<void, number>({
      query: (id) => ({
        url: `/tags/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Tags', 'Bookmarks'],
    }),

    // Search
    searchBookmarks: builder.query<Bookmark[], { q?: string; tags?: string; folderId?: number }>({
      query: (params) => ({
        url: '/search',
        params,
      }),
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useLogoutMutation,
  useGetBookmarksQuery,
  useCreateBookmarkMutation,
  useUpdateBookmarkMutation,
  useDeleteBookmarkMutation,
  useBatchDeleteBookmarksMutation,
  useBatchMoveBookmarksMutation,
  useGetFoldersQuery,
  useCreateFolderMutation,
  useUpdateFolderMutation,
  useDeleteFolderMutation,
  useGetTagsQuery,
  useCreateTagMutation,
  useDeleteTagMutation,
  useSearchBookmarksQuery,
  useLazySearchBookmarksQuery,
} = api;
