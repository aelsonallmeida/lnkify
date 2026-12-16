<?php

use App\Http\Controllers\Settings\PasswordController;
use App\Http\Controllers\Settings\ProfileController;
use App\Http\Controllers\Settings\SessionController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::middleware('auth')->prefix('conta')->group(function () {
    Route::redirect('/', '/conta/perfil');

    Route::get('perfil', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('perfil', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('perfil', [ProfileController::class, 'destroy'])->middleware('nao_impersonando')->name('profile.destroy');

    Route::get('senha', [PasswordController::class, 'edit'])->name('password.edit');
    Route::put('senha', [PasswordController::class, 'update'])->middleware(['throttle:6,1', 'nao_impersonando'])->name('password.update');

    Route::get('sessoes', [SessionController::class, 'index'])->name('sessions.index');
    Route::delete('sessoes/outras', [SessionController::class, 'destroyOthers'])->middleware(['throttle:6,1', 'nao_impersonando'])->name('sessions.destroyOthers');
    Route::delete('sessoes/{hash}', [SessionController::class, 'destroy'])->middleware('nao_impersonando')->name('sessions.destroy');

    Route::get('aparencia', fn () => Inertia::render('settings/appearance'))->name('appearance');
});
