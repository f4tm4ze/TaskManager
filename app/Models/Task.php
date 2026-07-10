<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Task extends Model
{
    use HasFactory;

    protected $fillable = ['title', 'description', 'status', 'priority', 'due_date'];

    protected function casts(): array
    {
        return ['due_date' => 'date'];
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'task_user')->select('users.id', 'users.name', 'users.email');
    }
}
