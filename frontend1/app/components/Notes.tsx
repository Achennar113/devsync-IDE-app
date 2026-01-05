'use client';

import React, { useState } from 'react';
import { Plus, Trash2, Edit2, FileText } from 'lucide-react';
import { notesAPI } from '../lib/api';
import { socketService } from '../lib/socket';
import { Note } from '../types';

interface NotesProps {
  workspaceId: string;
  notes: Note[];
  onNotesChange: (notes: Note[]) => void;
}

export default function Notes({ workspaceId, notes, onNotesChange }: NotesProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');

  // CREATE
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const response = await notesAPI.create(workspaceId, newTitle, newContent);
      onNotesChange([response.data, ...notes]);

      setNewTitle('');
      setNewContent('');
      setIsCreating(false);
    } catch (err) {
      console.error('Failed to create note', err);
    }
  };

  // UPDATE
  const handleUpdate = async (noteId: string) => {
    try {
      await notesAPI.update(noteId, editTitle, editContent);

      onNotesChange(
        notes.map((note) =>
          note._id === noteId
            ? { ...note, title: editTitle, content: editContent }
            : note
        )
      );

      socketService.emit('note-change', {
        workspaceId,
        noteId,
        content: editContent,
      });

      setEditingId(null);
    } catch (err) {
      console.error('Failed to update note', err);
    }
  };

  // DELETE
  const handleDelete = async (noteId: string) => {
    if (!confirm('Are you sure you want to delete this note?')) return;

    try {
      await notesAPI.delete(noteId);
      onNotesChange(notes.filter((note) => note._id !== noteId));
    } catch (err) {
      console.error('Failed to delete note', err);
    }
  };

  return (
    <div className="h-full p-6 overflow-auto">
      <div className="max-w-4xl mx-auto">

        {/* HEADER */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Notes</h2>
          <button
            onClick={() => setIsCreating(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center gap-2 transition"
          >
            <Plus className="w-4 h-4" />
            New Note
          </button>
        </div>

        {/* CREATE NOTE */}
        {isCreating && (
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 mb-6">
            <form onSubmit={handleCreate}>
              <input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Note title..."
                className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg mb-3 focus:outline-none focus:border-blue-500"
                autoFocus
              />

              <textarea
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="Note content..."
                className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg mb-3 h-32 resize-none focus:outline-none focus:border-blue-500"
              />

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition"
                >
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsCreating(false);
                    setNewTitle('');
                    setNewContent('');
                  }}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* NOTES LIST */}
        <div className="space-y-4">
          {notes.map((note) => (
            <div key={note._id} className="bg-gray-800 border border-gray-700 rounded-lg p-6">

              {editingId === note._id ? (
                <>
                  <input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg mb-3"
                  />

                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg mb-3 h-32 resize-none"
                  />

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleUpdate(note._id)}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-semibold">{note.title}</h3>
                      <p className="text-sm text-gray-400">
                        By {note.author.username} •{' '}
                        {new Date(note.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingId(note._id);
                          setEditTitle(note.title);
                          setEditContent(note.content);
                        }}
                        className="p-2 hover:bg-gray-700 rounded"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDelete(note._id)}
                        className="p-2 hover:bg-gray-700 rounded text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <p className="text-gray-300 whitespace-pre-wrap">
                    {note.content}
                  </p>
                </>
              )}
            </div>
          ))}
        </div>

        {/* EMPTY STATE */}
        {notes.length === 0 && !isCreating && (
          <div className="text-center py-12 text-gray-400">
            <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p>No notes yet. Create one to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
}
