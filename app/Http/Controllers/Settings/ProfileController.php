<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\ProfileUpdateRequest;
use App\Models\Organization;
use App\Support\Audit;
use App\Support\Tenancy;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Show the user's profile settings page.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('settings/profile', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => $request->session()->get('status'),
        ]);
    }

    /**
     * Update the user's profile settings.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $request->user()->fill($request->validated());

        if ($request->user()->isDirty('email')) {
            $request->user()->email_verified_at = null;
        }

        $mudouEmail = $request->user()->isDirty('email');
        $request->user()->save();
        Audit::log('account.profile_updated', $request->user(), $mudouEmail ? ['email_alterado' => true] : []);
        if ($mudouEmail) {
            $request->user()->sendEmailVerificationNotification();
        }

        return to_route('profile.edit')->with('sucesso', $mudouEmail ? 'Perfil salvo. Enviamos um link para confirmar o novo e-mail.' : 'Perfil salvo.');
    }

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        /* organizações próprias com outros membros precisam ser resolvidas antes (não apagamos dados de equipes) */
        $comEquipe = $user->organizations()->where('owner_id', $user->id)->withCount('members')->get()->filter(fn ($o) => $o->members_count > 1);
        if ($comEquipe->isNotEmpty()) {
            return back()->with('erro', 'Você é proprietário de organizações com outros membros ('.$comEquipe->pluck('name')->join(', ').'). Remova os membros antes de excluir a conta.');
        }

        Auth::logout();
        app(Tenancy::class)->set(null);
        DB::transaction(function () use ($user) {
            Audit::log('account.deleted', null, ['email' => $user->email], null, null);
            $user->forceFill(['current_organization_id' => null])->save();
            Organization::withTrashed()->where('owner_id', $user->id)->get()->each->forceDelete();
            $user->delete();
        });

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
