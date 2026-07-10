<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;

class UserController extends Controller
{
    public function index()
    {
        $employees = User::role('employee')->select('id', 'name', 'email')->orderBy('name')->get();

        return response()->json($employees);
    }
}
