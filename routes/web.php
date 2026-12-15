<?php

use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\Organizacao\AuditController;
use App\Http\Controllers\Organizacao\InvitationController;
use App\Http\Controllers\Organizacao\MemberController;
use App\Http\Controllers\Organizacao\OrganizationController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn () => auth()->check() ? redirect()->route('dashboard') : Inertia::render('welcome'))->name('home');

/* convite: a página abre sem login; aceitar exige estar logado com o e-mail convidado */
Route::get('convite/{token}', [InvitationController::class, 'show'])->name('invitations.show');
Route::post('convite/{token}', [InvitationController::class, 'accept'])->middleware('auth')->name('invitations.accept');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('painel', DashboardController::class)->name('dashboard');

    Route::get('organizacoes/nova', [OrganizationController::class, 'create'])->name('organizations.create');
    Route::post('organizacoes', [OrganizationController::class, 'store'])->name('organizations.store');
    Route::post('organizacoes/{organization}/entrar', [OrganizationController::class, 'switch'])->name('organizations.switch');

    Route::get('organizacao', [OrganizationController::class, 'edit'])->name('organization.edit');
    Route::patch('organizacao', [OrganizationController::class, 'update'])->name('organization.update');
    Route::post('organizacao/sair', [MemberController::class, 'leave'])->name('organization.leave');

    Route::get('equipe', [MemberController::class, 'index'])->middleware('permissao:members.view')->name('members.index');
    Route::patch('equipe/{membership}', [MemberController::class, 'updateRole'])->middleware('permissao:members.update')->name('members.update');
    Route::delete('equipe/{membership}', [MemberController::class, 'destroy'])->middleware('permissao:members.remove')->name('members.destroy');
    Route::post('equipe/convites', [InvitationController::class, 'store'])->middleware(['permissao:members.invite', 'throttle:convites'])->name('invitations.store');
    Route::delete('equipe/convites/{invitation}', [InvitationController::class, 'destroy'])->middleware('permissao:members.invite')->name('invitations.destroy');

    Route::get('auditoria', [AuditController::class, 'index'])->middleware('permissao:audit.view')->name('audit.index');

    Route::get('notificacoes', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('notificacoes/{id}/lida', [NotificationController::class, 'read'])->name('notifications.read');
    Route::post('notificacoes/todas-lidas', [NotificationController::class, 'readAll'])->name('notifications.readAll');

    Route::prefix('admin')->name('admin.')->middleware('superadmin')->group(function () {
        Route::get('/', [AdminController::class, 'dashboard'])->name('dashboard');
        Route::get('usuarios', [AdminController::class, 'users'])->name('users');
        Route::post('usuarios/{user}/suspender', [AdminController::class, 'suspend'])->name('users.suspend');
        Route::post('usuarios/{user}/reativar', [AdminController::class, 'reactivate'])->name('users.reactivate');
        Route::get('auditoria', [AdminController::class, 'audit'])->name('audit');
    });
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
