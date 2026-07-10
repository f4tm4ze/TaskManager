<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use App\Models\User;

class DashboardController extends Controller
{
    public function summary()
    {
        return response()->json([
            'total_tasks' => Task::count(),
            'pending' => Task::where('status', 'pending')->count(),
            'in_progress' => Task::where('status', 'in_progress')->count(),
            'completed' => Task::where('status', 'completed')->count(),
            'total_employees' => User::role('employee')->count(),
        ]);
    }

    public function employeeProgress()
    {
        $employees = User::role('employee')
            ->select('id', 'name', 'email')
            ->withCount([
                'tasks as total_tasks',
                'tasks as pending_tasks' => fn ($q) => $q->where('status', 'pending'),
                'tasks as in_progress_tasks' => fn ($q) => $q->where('status', 'in_progress'),
                'tasks as completed_tasks' => fn ($q) => $q->where('status', 'completed'),
            ])
            ->orderBy('name')
            ->get();

        return response()->json($employees);
    }
}