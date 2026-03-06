import { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import type { DropResult } from '@hello-pangea/dnd';
import { Plus, X, ChevronLeft, ChevronRight, Zap, Target } from 'lucide-react';
import type { Task, ColumnId, Priority } from './types';
import { COLUMNS, SEED_TASKS } from './data';

const PRIORITY_CONFIG: Record<Priority, { label: string; className: string }> = {
  high: { label: 'High', className: 'bg-red-500/20 text-red-400 border border-red-500/30' },
  medium: { label: 'Medium', className: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' },
  low: { label: 'Low', className: 'bg-green-500/20 text-green-400 border border-green-500/30' },
};

const COLUMN_CONFIG: Record<ColumnId, { accent: string; headerBg: string; dot: string }> = {
  'backlog': {
    accent: 'border-slate-600',
    headerBg: 'bg-slate-800/60',
    dot: 'bg-slate-400',
  },
  'in-progress': {
    accent: 'border-blue-500/50',
    headerBg: 'bg-blue-900/30',
    dot: 'bg-blue-400',
  },
  'review': {
    accent: 'border-purple-500/50',
    headerBg: 'bg-purple-900/30',
    dot: 'bg-purple-400',
  },
  'completed': {
    accent: 'border-emerald-500/50',
    headerBg: 'bg-emerald-900/30',
    dot: 'bg-emerald-400',
  },
};

const COLUMN_ORDER: ColumnId[] = ['backlog', 'in-progress', 'review', 'completed'];

function generateId(): string {
  return 'task-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
}

interface AddTaskModalProps {
  onClose: () => void;
  onAdd: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  defaultColumnId?: ColumnId;
}

function AddTaskModal({ onClose, onAdd, defaultColumnId = 'backlog' }: AddTaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignee, setAssignee] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [columnId, setColumnId] = useState<ColumnId>(defaultColumnId);
  const [tagsInput, setTagsInput] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    onAdd({ title: title.trim(), description: description.trim(), assignee: assignee.trim(), priority, columnId, tags });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div
        className="relative w-full max-w-lg bg-gray-900 border border-gray-700 rounded-xl shadow-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Plus size={18} className="text-blue-400" />
            New Task
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => { setTitle(e.target.value); setError(''); }}
              placeholder="What needs to be done?"
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 text-sm"
              autoFocus
            />
            {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add more context..."
              rows={3}
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 text-sm resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">Assignee</label>
              <input
                type="text"
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                placeholder="Who owns this?"
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 text-sm"
              >
                <option value="high">🔴 High</option>
                <option value="medium">🟡 Medium</option>
                <option value="low">🟢 Low</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">Column</label>
              <select
                value={columnId}
                onChange={(e) => setColumnId(e.target.value as ColumnId)}
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 text-sm"
              >
                {COLUMNS.map((col) => (
                  <option key={col.id} value={col.id}>{col.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">Tags (comma-separated)</label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="ui, agent, deploy"
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 text-sm"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-4 rounded-lg border border-gray-600 text-gray-300 hover:bg-gray-800 hover:text-white transition-colors text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-colors text-sm font-semibold"
            >
              Add Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface TaskCardProps {
  task: Task;
  index: number;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  canMoveLeft: boolean;
  canMoveRight: boolean;
  onDelete: () => void;
}

function TaskCard({ task, index, onMoveLeft, onMoveRight, canMoveLeft, canMoveRight, onDelete }: TaskCardProps) {
  const priorityConf = PRIORITY_CONFIG[task.priority];
  const [showDelete, setShowDelete] = useState(false);

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`group relative bg-gray-800 border rounded-lg p-3.5 cursor-grab active:cursor-grabbing transition-all duration-150 ${
            snapshot.isDragging
              ? 'border-blue-500 shadow-lg shadow-blue-500/20 rotate-1 scale-[1.02]'
              : 'border-gray-700 hover:border-gray-500'
          }`}
          onMouseEnter={() => setShowDelete(true)}
          onMouseLeave={() => setShowDelete(false)}
        >
          {/* Delete button */}
          {showDelete && (
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(); }}
              className="absolute top-2 right-2 text-gray-600 hover:text-red-400 transition-colors z-10"
              title="Delete task"
            >
              <X size={13} />
            </button>
          )}

          {/* Priority + assignee row */}
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${priorityConf.className}`}>
              {priorityConf.label}
            </span>
            {task.assignee && (
              <div className="flex items-center gap-1">
                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-[9px] font-bold text-white">
                  {task.assignee[0].toUpperCase()}
                </div>
                <span className="text-xs text-gray-400">{task.assignee}</span>
              </div>
            )}
          </div>

          {/* Title */}
          <p className="text-sm font-medium text-gray-100 leading-snug mb-1.5">{task.title}</p>

          {/* Description */}
          {task.description && (
            <p className="text-xs text-gray-400 leading-relaxed mb-2.5 line-clamp-2">{task.description}</p>
          )}

          {/* Tags */}
          {task.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2.5">
              {task.tags.map((tag) => (
                <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-gray-700 text-gray-400 border border-gray-600">
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Move buttons */}
          <div className="flex items-center gap-1 pt-1 border-t border-gray-700/60">
            <button
              onClick={onMoveLeft}
              disabled={!canMoveLeft}
              className={`flex items-center gap-0.5 text-[11px] px-2 py-1 rounded transition-colors ${
                canMoveLeft
                  ? 'text-gray-400 hover:text-white hover:bg-gray-700'
                  : 'text-gray-700 cursor-not-allowed'
              }`}
              title="Move left"
            >
              <ChevronLeft size={12} /> Prev
            </button>
            <button
              onClick={onMoveRight}
              disabled={!canMoveRight}
              className={`flex items-center gap-0.5 text-[11px] px-2 py-1 rounded transition-colors ml-auto ${
                canMoveRight
                  ? 'text-gray-400 hover:text-white hover:bg-gray-700'
                  : 'text-gray-700 cursor-not-allowed'
              }`}
              title="Move right"
            >
              Next <ChevronRight size={12} />
            </button>
          </div>
        </div>
      )}
    </Draggable>
  );
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(SEED_TASKS);
  const [showModal, setShowModal] = useState(false);
  const [defaultColumnForModal, setDefaultColumnForModal] = useState<ColumnId>('backlog');

  function handleDragEnd(result: DropResult) {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    setTasks((prev) => {
      const updated = [...prev];
      const taskIndex = updated.findIndex((t) => t.id === draggableId);
      if (taskIndex === -1) return prev;

      // Remove from source, add to destination in right order
      const [moved] = updated.splice(taskIndex, 1);
      moved.columnId = destination.droppableId as ColumnId;

      // Insert at correct position
      const destTasks = updated.filter((t) => t.columnId === destination.droppableId);
      const globalInsertIndex = destination.index;

      // Find the insertion point in the full array
      let count = 0;
      let insertAt = updated.length;
      for (let i = 0; i < updated.length; i++) {
        if (updated[i].columnId === destination.droppableId) {
          if (count === globalInsertIndex) {
            insertAt = i;
            break;
          }
          count++;
        }
      }
      // Suppress unused variable warning
      void destTasks;
      updated.splice(insertAt, 0, moved);
      return updated;
    });
  }

  function handleAddTask(taskData: Omit<Task, 'id' | 'createdAt'>) {
    const newTask: Task = {
      ...taskData,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [...prev, newTask]);
  }

  function handleMoveTask(taskId: string, direction: 'left' | 'right') {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const currentIndex = COLUMN_ORDER.indexOf(t.columnId);
        const newIndex = direction === 'left' ? currentIndex - 1 : currentIndex + 1;
        if (newIndex < 0 || newIndex >= COLUMN_ORDER.length) return t;
        return { ...t, columnId: COLUMN_ORDER[newIndex] };
      })
    );
  }

  function handleDeleteTask(taskId: string) {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  }

  function openModalForColumn(colId: ColumnId) {
    setDefaultColumnForModal(colId);
    setShowModal(true);
  }

  const totalTasks = tasks.length;
  const completedCount = tasks.filter((t) => t.columnId === 'completed').length;
  const highPriority = tasks.filter((t) => t.priority === 'high' && t.columnId !== 'completed').length;

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-[1600px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Target size={16} className="text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white tracking-tight">Mission Control</h1>
              <p className="text-[11px] text-gray-500">CraftingChaos.co — Agent Command Board</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            {/* Stats */}
            <div className="hidden md:flex items-center gap-4 text-sm">
              <div className="text-center">
                <div className="text-lg font-bold text-white">{totalTasks}</div>
                <div className="text-[11px] text-gray-500">Total</div>
              </div>
              <div className="w-px h-8 bg-gray-700" />
              <div className="text-center">
                <div className="text-lg font-bold text-emerald-400">{completedCount}</div>
                <div className="text-[11px] text-gray-500">Done</div>
              </div>
              <div className="w-px h-8 bg-gray-700" />
              <div className="text-center">
                <div className="text-lg font-bold text-red-400">{highPriority}</div>
                <div className="text-[11px] text-gray-500">🔥 Active</div>
              </div>
            </div>

            <button
              onClick={() => openModalForColumn('backlog')}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
            >
              <Plus size={15} />
              Add Task
            </button>
          </div>
        </div>
      </header>

      {/* Board */}
      <main className="max-w-[1600px] mx-auto px-6 py-6">
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {COLUMNS.map((col) => {
              const colTasks = tasks.filter((t) => t.columnId === col.id);
              const colConfig = COLUMN_CONFIG[col.id];
              const colIndex = COLUMN_ORDER.indexOf(col.id);

              return (
                <div
                  key={col.id}
                  className={`flex flex-col rounded-xl border ${colConfig.accent} bg-gray-900/50 min-h-[600px]`}
                >
                  {/* Column Header */}
                  <div className={`${colConfig.headerBg} rounded-t-xl px-4 py-3 border-b ${colConfig.accent}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${colConfig.dot}`} />
                        <span className="font-semibold text-sm text-gray-100">{col.title}</span>
                        <span className="bg-gray-700 text-gray-400 text-xs font-medium px-1.5 py-0.5 rounded-full">
                          {colTasks.length}
                        </span>
                      </div>
                      <button
                        onClick={() => openModalForColumn(col.id)}
                        className="text-gray-500 hover:text-gray-300 transition-colors"
                        title={`Add task to ${col.title}`}
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Drop zone */}
                  <Droppable droppableId={col.id}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`flex-1 p-3 space-y-2.5 transition-colors duration-150 rounded-b-xl ${
                          snapshot.isDraggingOver ? 'bg-blue-950/30' : ''
                        }`}
                      >
                        {colTasks.length === 0 && !snapshot.isDraggingOver && (
                          <div className="flex flex-col items-center justify-center h-32 text-center">
                            <Zap size={20} className="text-gray-700 mb-2" />
                            <p className="text-xs text-gray-600">No tasks here</p>
                            <p className="text-xs text-gray-700">Drop cards or click +</p>
                          </div>
                        )}
                        {colTasks.map((task, index) => (
                          <TaskCard
                            key={task.id}
                            task={task}
                            index={index}
                            canMoveLeft={colIndex > 0}
                            canMoveRight={colIndex < COLUMN_ORDER.length - 1}
                            onMoveLeft={() => handleMoveTask(task.id, 'left')}
                            onMoveRight={() => handleMoveTask(task.id, 'right')}
                            onDelete={() => handleDeleteTask(task.id)}
                          />
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </DragDropContext>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-8 py-4 text-center">
        <p className="text-xs text-gray-600">
          Mission Control · Built by{' '}
          <span className="text-gray-500 font-medium">Nenu</span>{' '}
          for CraftingChaos.co
        </p>
      </footer>

      {/* Modal */}
      {showModal && (
        <AddTaskModal
          onClose={() => setShowModal(false)}
          onAdd={handleAddTask}
          defaultColumnId={defaultColumnForModal}
        />
      )}
    </div>
  );
}
