<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Role extends Model
{
    public $timestamps = false;

    protected $fillable = ['slug', 'name', 'description', 'level'];

    public function permissions(): BelongsToMany
    {
        return $this->belongsToMany(Permission::class);
    }

    public static function porSlug(string $slug): self
    {
        return static::where('slug', $slug)->firstOrFail();
    }

    /** Papéis que podem ser atribuídos por convite ou alteração (o de proprietário não). */
    public static function atribuiveis()
    {
        return static::where('slug', '!=', 'owner')->orderByDesc('level')->get();
    }
}
