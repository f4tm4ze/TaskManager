<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function index(Request $request)
    {
        $query = Task::with('users');

        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($priority = $request->query('priority')) {
            $query->where('priority', $priority);
        }

        if ($employeeId = $request->query('employee_id')) {
            $query->whereHas('users', fn ($q) => $q->where('users.id', $employeeId));
        }

        $sortBy = in_array($request->query('sort_by'), ['title', 'status', 'priority', 'due_date', 'created_at'])
            ? $request->query('sort_by')
            : 'created_at';
        $sortDir = $request->query('sort_dir') === 'asc' ? 'asc' : 'desc';

        $tasks = $query->orderBy($sortBy, $sortDir)->get();

        return response()->json($tasks);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'priority' => 'nullable|in:low,medium,high',
            'due_date' => 'nullable|date',
            'user_ids' => 'required|array|min:1',
            'user_ids.*' => 'exists:users,id',
        ]);

        $task = Task::create([
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'priority' => $data['priority'] ?? 'medium',
            'due_date' => $data['due_date'] ?? null,
            'status' => 'pending',
        ]);

        $task->users()->sync($data['user_ids']);

        return response()->json($task->load('users'), 201);
    }

    public function show(Task $task)
    {
        return response()->json($task->load('users'));
    }

    public function update(Request $request, Task $task)
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'priority' => 'nullable|in:low,medium,high',
            'due_date' => 'nullable|date',
            'status' => 'nullable|in:pending,in_progress,completed',
            'user_ids' => 'required|array|min:1',
            'user_ids.*' => 'exists:users,id',
        ]);

        $task->update([
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'priority' => $data['priority'] ?? $task->priority,
            'due_date' => $data['due_date'] ?? null,
            'status' => $data['status'] ?? $task->status,
        ]);

        $task->users()->sync($data['user_ids']);

        return response()->json($task->load('users'));
    }

    public function destroy(Task $task)
    {
        $task->delete();

        return response()->json(['message' => 'Task deleted successfully.']);
    }

    public function myTasks(Request $request)
    {
        $userId = $request->user()->id;

        $query = Task::whereHas('users', fn ($q) => $q->where('users.id', $userId))->with('users');

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($search = $request->query('search')) {
            $query->where('title', 'like', "%{$search}%");
        }

        return response()->json($query->latest()->get());
    }

    public function updateStatus(Request $request, Task $task)
    {
        $user = $request->user();

        if (! $task->users()->where('users.id', $user->id)->exists()) {
            return response()->json(['message' => 'You are not assigned to this task.'], 403);
        }

        $data = $request->validate([
            'status' => 'required|in:pending,in_progress,completed',
        ]);

        $task->update(['status' => $data['status']]);

        return response()->json($task->load('users'));
    }
}
