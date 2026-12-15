<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Page;
use App\Models\User;
use App\Notifications\AvisoSistema;
use App\Support\Tenancy;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Show the registration page.
     */
    public function create(Request $request): Response
    {
        /* vindo do "reserve seu endereço" do site: guarda o endereço escolhido, se estiver livre */
        $endereco = strtolower((string) $request->query('endereco', ''));
        if ($endereco !== '' && Page::slugDisponivel($endereco)) {
            $request->session()->put('slug_desejado', $endereco);
        }
        $desejado = $request->session()->get('slug_desejado');

        return Inertia::render('auth/register', [
            'endereco' => $desejado ? ['slug' => $desejado, 'url' => url($desejado)] : null,
        ]);
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        /* conta + espaço pessoal (organização própria) na mesma transação */
        $user = DB::transaction(function () use ($request) {
            $slug = $request->session()->pull('slug_desejado');
            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
            ]);
            $org = app(Tenancy::class)->createPersonal($user);
            $user->forceFill(['current_organization_id' => $org->id])->save();
            Page::daOrganizacao($org->setRelation('owner', $user), $slug);

            return $user;
        });

        event(new Registered($user));
        $user->notify(new AvisoSistema('Bem-vindo à '.config('app.name').'!', 'Sua página já foi criada. Confirme seu e-mail e personalize em “Minha página”.', route('studio.page'), 'sparkles'));

        Auth::login($user);
        $request->session()->regenerate();

        return to_route('dashboard');
    }
}
