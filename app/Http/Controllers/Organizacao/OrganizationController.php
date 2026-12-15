<?php

namespace App\Http\Controllers\Organizacao;

use App\Http\Controllers\Controller;
use App\Models\Organization;
use App\Models\Role;
use App\Models\SystemSetting;
use App\Support\Audit;
use App\Support\Tenancy;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrganizationController extends Controller
{
    public function edit(Request $request, Tenancy $tenancy): Response
    {
        $org = $tenancy->current();

        return Inertia::render('organizacao/configuracoes', [
            'organizacao' => $org->only('id', 'name', 'slug', 'personal', 'plan', 'created_at'),
            'podeEditar' => $request->user()->hasPermissionIn($org, 'organization.update'),
        ]);
    }

    public function update(Request $request, Tenancy $tenancy): RedirectResponse
    {
        $org = $tenancy->current();
        abort_unless($request->user()->hasPermissionIn($org, 'organization.update'), 403);
        $dados = $request->validate(['name' => ['required', 'string', 'min:2', 'max:120']], [], ['name' => 'nome']);
        $antes = $org->name;
        $org->update(['name' => $dados['name']]);
        Audit::log('organization.updated', $org, ['nome' => [$antes, $org->name]]);

        return back()->with('sucesso', 'Organização atualizada.');
    }

    public function create(): Response
    {
        return Inertia::render('organizacao/criar');
    }

    public function store(Request $request, Tenancy $tenancy): RedirectResponse
    {
        $user = $request->user();
        $limite = (int) SystemSetting::get('max_organizations_per_user', 3);
        if ($user->organizations()->wherePivot('role_id', Role::porSlug('owner')->id)->count() >= $limite && ! $user->is_super_admin) {
            return back()->with('erro', "Você atingiu o limite de {$limite} organizações próprias.");
        }
        $dados = $request->validate(['name' => ['required', 'string', 'min:2', 'max:120']], [], ['name' => 'nome']);
        $org = $tenancy->create($user, $dados['name']);
        $user->switchOrganization($org);
        $tenancy->set($org);
        Audit::log('organization.created', $org, [], $org->id);

        return to_route('dashboard')->with('sucesso', "Organização “{$org->name}” criada. Você já está nela.");
    }

    public function switch(Request $request, Organization $organization, Tenancy $tenancy): RedirectResponse
    {
        abort_unless($request->user()->switchOrganization($organization), 403, 'Você não faz parte desta organização.');
        $tenancy->set($organization);
        Audit::log('organization.switched', $organization, [], $organization->id);

        return to_route('dashboard')->with('sucesso', "Você está em “{$organization->name}”.");
    }
}
